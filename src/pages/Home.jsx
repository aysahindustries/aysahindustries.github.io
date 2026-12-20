import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context'
import { api } from '../lib/api'
import { parseCategories, isPromo } from '../lib/categories'
import Carousel from '../components/Carousel'
import { useBuy } from '../components/ProductCard'
import MiniCard, { ProductSheet } from '../components/MiniCard'
import { IShield, IBolt, IHelp } from '../components/Icons'

function Row({ title, badge, to, children }) {
  const { t } = useApp()
  return (
    <section className="hrow">
      <div className="wrap hrow-head">
        <h2>{title} {badge && <span className="limited">{badge}</span>}</h2>
        {to && <Link to={to} className="see-all">{t('see_all')} ›</Link>}
      </div>
      <div className="hscroll">{children}</div>
    </section>
  )
}

export default function Home() {
  const { t, loc, settings } = useApp()
  const [slides, setSlides] = useState([])
  const [products, setProducts] = useState([])
  const [open, setOpen] = useState(null)
  const { buy, modal } = useBuy()

  useEffect(() => {
    api.list('slides', { orderBy: 'sort', asc: true }).then((r) => setSlides(r.filter((s) => s.active)))
    api.list('products').then(setProducts)
  }, [])

  const cats = parseCategories(settings.categories)
  const promos = products.filter(isPromo)
  const featured = products.filter((p) => p.featured && p.kind === 'product')
  const vehicles = products.filter((p) => p.kind === 'product')
  const services = products.filter((p) => p.kind === 'service')

  return (
    <>
      <Carousel slides={slides} />

      <div className="pi-strip">
        <div className="wrap pi-strip-in"><span className="live" /> {t('pi_strip')} <b className="gold">π</b></div>
      </div>

      {cats.length > 0 && (
        <section className="cats-sec">
          <div className="wrap">
            <div className="cats">
              {cats.map((c) => (
                <Link key={c.name} to={`/products?cat=${encodeURIComponent(c.name)}`} className="cat">
                  <span className="cat-ic">{c.icon}</span>
                  <span className="cat-name">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {promos.length > 0 && (
        <Row title={`🔥 ${t('promos')}`} badge={t('limited')} to="/products?kind=product">
          {promos.map((p) => <MiniCard key={p.id} p={p} onOpen={setOpen} />)}
        </Row>
      )}

      <section className="trust">
        <div className="wrap trust-in">
          <div><IShield /><b>{t('tr1')}</b><span>{t('tr1t')}</span></div>
          <div><IBolt /><b>{t('tr2')}</b><span>{t('tr2t')}</span></div>
          <div><IHelp /><b>{t('tr3')}</b><span>{t('tr3t')}</span></div>
        </div>
      </section>

      <Row title={`⭐ ${t('featured')}`} to="/products?kind=product">
        {(featured.length ? featured : vehicles).map((p) => <MiniCard key={p.id} p={p} onOpen={setOpen} />)}
      </Row>

      {services.length > 0 && (
        <Row title={`🔧 ${t('our_services')}`} to="/products?kind=service">
          {services.map((p) => <MiniCard key={p.id} p={p} onOpen={setOpen} />)}
        </Row>
      )}

      <section className="section alt home-about">
        <div className="wrap split">
          <div>
            <div className="eyebrow dark">BUILT FOR THE ROAD</div>
            <h2>{t('why_title')}</h2>
            <p className="muted">{loc(settings, 'about_text')}</p>
            <Link to="/about" className="btn btn-dark">{t('learn_more')} →</Link>
          </div>
          <div className="about-img" style={{ backgroundImage: `url("${settings.about_image}")` }} />
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-in">
          <div>
            <div className="eyebrow">NEED A HAND?</div>
            <h2>{t('contact_lead')}</h2>
          </div>
          <div className="hero-btns">
            <Link to="/contact" className="btn btn-gold">{t('contact_us')} →</Link>
          </div>
        </div>
      </section>

      <ProductSheet p={open} onClose={() => setOpen(null)} onBuy={buy} />
      {modal}
    </>
  )
}
