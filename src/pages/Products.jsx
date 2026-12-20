import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../context'
import { api } from '../lib/api'
import { parseCategories } from '../lib/categories'
import ProductCard, { useBuy } from '../components/ProductCard'
import { PageHead } from './About'

const SANDBOX = String(import.meta.env.VITE_PI_SANDBOX ?? 'true') === 'true'

export default function Products() {
  const { t, settings, loc } = useApp()
  const [items, setItems] = useState([])
  const [params, setParams] = useSearchParams()
  const { buy, modal } = useBuy()
  const tab = params.get('kind') || 'all'
  const cat = params.get('cat') || ''
  const q = (params.get('q') || '').trim()

  useEffect(() => {
    api.list('products').then(setItems)
  }, [])

  const set = (patch) => {
    const n = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)))
    setParams(n)
  }

  const cats = parseCategories(settings.categories)
  const needle = q.toLowerCase()
  const shown = items.filter(
    (p) =>
      (tab === 'all' || p.kind === tab) &&
      (!cat || p.category === cat) &&
      (!needle || [p.name, p.category, loc(p, 'description')].join(' ').toLowerCase().includes(needle)),
  )

  return (
    <>
      <PageHead eyebrow="OUR INVENTORY" title={tab === 'service' ? t('our_services') : t('products')} lead={t('products_lead')} />
      <section className="section">
        <div className="wrap">
          {SANDBOX && <div className="notice">{t('testnet')}</div>}
          <div className="tabs">
            {[['all', t('all')], ['product', t('product')], ['service', t('service')]].map(([k, l]) => (
              <button key={k} className={tab === k ? 'tab on' : 'tab'} onClick={() => set({ kind: k === 'all' ? '' : k, cat: '' })}>{l}</button>
            ))}
          </div>
          {cats.length > 0 && (
            <div className="chips">
              {cats.map((c) => (
                <button key={c.name} className={cat === c.name ? 'chip-f on' : 'chip-f'} onClick={() => set({ cat: cat === c.name ? '' : c.name })}>
                  {c.icon} {c.name}
                </button>
              ))}
            </div>
          )}
          {q && (
            <div className="results-for">
              {t('results_for')} “<b>{q}</b>” · <button className="linkbtn gold-link" onClick={() => set({ q: '' })}>{t('clear')}</button>
            </div>
          )}
          <div className="grid g3">
            {shown.map((p) => <ProductCard key={p.id} p={p} onBuy={buy} />)}
          </div>
          {!shown.length && (
            <p className="muted center mt">
              {t('no_results')} <Link className="gold-link" to="/products">{t('see_all')}</Link>
            </p>
          )}
        </div>
      </section>
      {modal}
    </>
  )
}
