import { useApp } from '../context'
import { isPromo, discount } from '../lib/categories'

/** Compact product card for horizontal lists (opens a detail sheet on tap). */
export default function MiniCard({ p, onOpen }) {
  const { t } = useApp()
  const promo = isPromo(p)
  const priced = Number(p.price_pi) > 0
  return (
    <button className="mini" onClick={() => onOpen(p)}>
      <div className="mini-img" style={{ backgroundImage: `url("${p.image_url}")` }}>
        {promo && <span className="off">-{discount(p)}%</span>}
        {!p.available && <span className="off sold">{t('sold_out')}</span>}
      </div>
      <div className="mini-body">
        <div className="mini-cat">{p.category}</div>
        <div className="mini-name">{p.name}</div>
        {priced ? (
          <div className="mini-price">
            <b>{Number(p.price_pi).toLocaleString()}</b> <span className="gold">Pi</span>
            {promo && <s>{Number(p.old_price_pi).toLocaleString()} Pi</s>}
          </div>
        ) : (
          <div className="mini-price small muted">{t('on_quote')}</div>
        )}
      </div>
    </button>
  )
}

/** Bottom sheet with the full product and the buy / request button. */
export function ProductSheet({ p, onClose, onBuy }) {
  const { t, loc } = useApp()
  if (!p) return null
  const promo = isPromo(p)
  const priced = Number(p.price_pi) > 0
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div className="sheet-img" style={{ backgroundImage: `url("${p.image_url}")` }}>
          {promo && <span className="off big">-{discount(p)}%</span>}
        </div>
        <div className="sheet-body">
          <div className="kicker">{p.category}</div>
          <h3>{p.name}</h3>
          <p className="muted">{loc(p, 'description')}</p>
          {promo && p.promo_until && <div className="tiny muted">{t('ends')}: {new Date(p.promo_until).toLocaleDateString()}</div>}
          <div className="sheet-foot">
            <div>
              <div className="tiny muted">{t('price')}</div>
              {priced ? (
                <div className="price">
                  {Number(p.price_pi).toLocaleString()} <span className="gold">Pi</span>
                  {promo && <s className="old">{Number(p.old_price_pi).toLocaleString()} Pi</s>}
                </div>
              ) : (
                <div className="price sm">{t('on_quote')}</div>
              )}
            </div>
            <button className="btn btn-dark" disabled={!p.available} onClick={() => { onClose(); onBuy(p) }}>
              {p.kind === 'product' && priced ? t('buy_pi') : t('request')} →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
