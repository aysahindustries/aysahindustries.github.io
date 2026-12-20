// Step 2 of a Pi payment: the client signed the transaction -> complete it and mark the order paid.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })

// Mainnet app key = PI_API_KEY, Testnet app key = PI_API_KEY_TESTNET (Supabase -> Edge Functions -> Secrets)
function piKey(network: string) {
  const k = network === 'testnet' ? Deno.env.get('PI_API_KEY_TESTNET') : Deno.env.get('PI_API_KEY')
  if (!k) throw new Error(network === 'testnet' ? 'PI_API_KEY_TESTNET is not set in Supabase secrets' : 'PI_API_KEY is not set in Supabase secrets')
  return k
}

async function pi(network: string, path: string, method = 'GET', body?: unknown) {
  const r = await fetch('https://api.minepi.com/v2' + path, {
    method,
    headers: { Authorization: `Key ${piKey(network)}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`Pi API ${r.status}: ${JSON.stringify(d)}`)
  return d
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { paymentId, txid, orderId, network = 'mainnet' } = await req.json()
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '')
    const { data: { user } } = await admin.auth.getUser(token)
    if (!user) return json({ error: 'Not signed in' }, 401)

    // Find the order (by id, or by payment id when finishing an interrupted payment).
    let q = admin.from('orders').select('*')
    q = orderId ? q.eq('id', orderId) : q.eq('payment_id', paymentId)
    const { data: order } = await q.maybeSingle()
    if (!order || order.user_id !== user.id) return json({ error: 'Order not found' }, 404)
    if ((order.network || 'mainnet') !== network) return json({ error: 'Order belongs to the other Pi network' }, 400)

    const payment = await pi(network, `/payments/${paymentId}`)
    if (Number(payment.amount) !== Number(order.amount_pi)) return json({ error: 'Amount does not match the order' }, 400)
    if (!payment.status?.developer_completed) await pi(network, `/payments/${paymentId}/complete`, 'POST', { txid })

    await admin.from('orders')
      .update({ payment_id: paymentId, txid, status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', order.id)
    return json({ ok: true })
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
