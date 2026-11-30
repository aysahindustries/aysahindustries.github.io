// "Sign in with Pi": verifies the Pi access token with Pi's servers, then signs the
// Pioneer into their AYSAH account (created automatically on first sign-in).
// No email or phone is collected. Supabase setting: "Verify JWT" must be OFF for this function.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })

const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

// Per-user secret derived from the Pi user id and the server key (never stored, never guessable).
async function derivePassword(uid: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SERVICE_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('aysah-pi-login:' + uid))
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { accessToken } = await req.json()
    if (!accessToken) return json({ error: 'Missing Pi access token' }, 400)

    // 1. Ask Pi who this token belongs to (fails if the token is fake or expired).
    const r = await fetch('https://api.minepi.com/v2/me', { headers: { Authorization: `Bearer ${accessToken}` } })
    if (!r.ok) return json({ error: 'Pi sign-in could not be verified. Please try again.' }, 401)
    const me = await r.json()
    const uid: string = me.uid
    const username: string = me.username || 'pioneer'

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, SERVICE_KEY)
    const email = `pi-${uid}@pi-users.aysah.app` // internal login id only, never shown or emailed
    const password = await derivePassword(uid)
    const meta = { full_name: username, pi_uid: uid, pi_username: username }

    // 2. Find or create the account.
    const { data: existing } = await admin.from('profiles').select('id').or(`pi_uid.eq.${uid},email.eq.${email}`).maybeSingle()
    let userId = existing?.id as string | undefined
    if (userId) {
      await admin.auth.admin.updateUserById(userId, { password, user_metadata: meta })
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: meta })
      if (error) return json({ error: error.message }, 500)
      userId = data.user.id
    }

    // 3. Keep the Pi identity on the profile (name defaults to the Pi username).
    const { data: prof } = await admin.from('profiles').select('full_name').eq('id', userId).maybeSingle()
    await admin.from('profiles').update({
      pi_uid: uid,
      pi_username: username,
      ...(prof?.full_name ? {} : { full_name: username }),
    }).eq('id', userId)

    return json({ email, password, username })
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
