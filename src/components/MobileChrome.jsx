import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context'
import { MODE } from '../lib/api'
import { IHome, ICar, ITool, IReceipt, IUser, ISearch } from './Icons'

/** Phone-only top bar: logo, Pi user chip, language, search. */
export function AppHeader() {
  const { settings, user, t, lang, setLang } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const name = user?.profile?.pi_username || (user?.profile?.full_name || '').split(' ')[0]
  const submit = (e) => {
    e.preventDefault()
    nav('/products' + (q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''))
  }
  return (
    <div className="app-head">
      <div className="app-head-row">
        <Link to="/" className="app-logo"><img src={settings.logo_url} alt={settings.company_name} /></Link>
        <div className="app-head-right">
          {MODE === 'demo' && <span className="demo-pill">DEMO</span>}
          {user ? (
            <Link to="/account" className="pi-chip"><span className="dot" />@{name}</Link>
          ) : (
            <Link to="/login" className="pi-chip out">π {t('pi_login')}</Link>
          )}
          <button className="lang light" onClick={() => setLang(lang === 'rw' ? 'en' : 'rw')}>{lang === 'rw' ? 'EN' : 'RW'}</button>
        </div>
      </div>
      <form className="app-search" onSubmit={submit}>
        <ISearch size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_ph')} aria-label={t('search_ph')} />
      </form>
    </div>
  )
}

/** Phone-only bottom navigation, like a native app. */
export function BottomNav() {
  const { t, user } = useApp()
  const { pathname, search } = useLocation()
  const kind = new URLSearchParams(search).get('kind')
  const items = [
    { to: '/', label: t('nav_home'), Icon: IHome, on: pathname === '/' },
    { to: '/products?kind=product', label: t('nav_cars'), Icon: ICar, on: pathname === '/products' && kind !== 'service' },
    { to: '/products?kind=service', label: t('nav_services'), Icon: ITool, on: pathname === '/products' && kind === 'service' },
    { to: user ? '/orders' : '/login?next=/orders', label: t('nav_orders'), Icon: IReceipt, on: pathname === '/orders' },
    { to: user ? '/account' : '/login', label: t('nav_account'), Icon: IUser, on: ['/account', '/login', '/about', '/team', '/contact'].includes(pathname) },
  ]
  return (
    <nav className="bottom-nav" aria-label="Menu">
      {items.map(({ to, label, Icon, on }) => (
        <Link key={label} to={to} className={on ? 'bn on' : 'bn'}>
          <Icon size={23} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}
