import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { api } from '../lib/api'
import { useBuy } from '../components/ProductCard'
import { StatusBadge } from './Account'
import { IReceipt } from '../components/Icons'

/** Order history shown like a wallet's transaction list. */
export default function MyOrders() {
  const { t, user, lang } = useApp()
  const [orders, setOrders] = useState(null)
  const { payOrder, modal } = useBuy()
  const load = useCallback(() => api.list('orders', { eq: { user_id: user.id } }).then(setOrders), [user.id])
  useEffect(() => {
    load()
  }, [load])

  const paid = (orders || []).filter((o) => o.network !== 'testnet' && ['paid', 'processing', 'delivered'].includes(o.status))
  const total = paid.reduce((a, o) => a + Number(o.amount_pi || 0), 0)
  const fmt = (d) => new Date(d).toLocaleString(lang === 'rw' ? 'fr-RW' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <section className="section app-page">
      <div className="wrap narrow">
        <div className="summary-card">
          <div className="tiny">{t('nav_orders').toUpperCase()}</div>
          <div className="summary-big">{total.toLocaleString()} <span className="gold">Pi</span></div>
          <div className="summary-row">
            <div><b>{(orders || []).length}</b><span>{t('my_orders')}</span></div>
            <div><b>{paid.length}</b><span>{t('st_paid')}</span></div>
          </div>
        </div>

        <h3 className="mt-s">{t('orders_t')}</h3>
        {orders === null ? (
          <div className="spinner" />
        ) : orders.length === 0 ? (
          <div className="card pad-lg center empty">
            <IReceipt size={40} />
            <p className="muted">{t('no_orders')}</p>
            <Link to="/products" className="btn btn-dark">{t('see_products')} →</Link>
          </div>
        ) : (
          <div className="card hist">
            {orders.map((o) => (
              <div className="hist-row" key={o.id}>
                <div className="hist-ic"><IReceipt size={20} /></div>
                <div className="hist-main">
                  <b>{o.network === 'testnet' && '🧪 '}{o.product_name}</b>
                  <span className="tiny muted">{fmt(o.created_at)}</span>
                  {o.admin_note && <span className="tiny">{t('note')}: {o.admin_note}</span>}
                </div>
                <div className="hist-side">
                  <b>{o.amount_pi > 0 ? `${o.amount_pi} π` : '—'}</b>
                  <StatusBadge s={o.status} />
                  {o.status === 'pending' && (
                    <button className="btn btn-dark sm" onClick={() => payOrder(o, o.product_name).then(load)}>{t('pay_now')}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {modal}
    </section>
  )
}
