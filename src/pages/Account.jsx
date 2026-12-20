import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context'
import { api } from '../lib/api'
import { IReceipt, IUser, IGlobe, IHelp, IInfo, ITeam, ILogout, IChevron, IAdmin } from '../components/Icons'

export function StatusBadge({ s }) {
  const { t } = useApp()
  return <span className={'badge st-' + s}>{t('st_' + s)}</span>
}

function MenuItem({ to, onClick, Icon, tone, title, sub, right }) {
  const inner = (
    <>
      <span className={'mi-ic ' + (tone || '')}><Icon size={21} /></span>
      <span className="mi-txt"><b>{title}</b>{sub && <span>{sub}</span>}</span>
      {right ?? <IChevron size={18} />}
    </>
  )
  return to ? <Link to={to} className="mi">{inner}</Link> : <button type="button" className="mi" onClick={onClick}>{inner}</button>
}

/** Account page laid out like a mobile app profile screen. */
export default function Account() {
  const { t, user, lang, setLang, isAdmin } = useApp()
  const nav = useNavigate()
  const [p, setP] = useState({ full_name: user.profile?.full_name || '', phone: user.profile?.phone || '' })
  const [edit, setEdit] = useState(false)
  const [saved, setSaved] = useState(false)
  const handle = user.profile?.pi_username ? '@' + user.profile.pi_username : user.email
  const initial = (p.full_name || user.profile?.pi_username || 'A').trim()[0].toUpperCase()

  const save = async (e) => {
    e.preventDefault()
    await api.auth.updateProfile(user.id, p)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }
  const logout = async () => {
    await api.auth.signOut()
    nav('/')
  }

  return (
    <section className="section app-page">
      <div className="wrap narrow">
        <div className="profile-card">
          <div className="avatar">{initial}</div>
          <div>
            <h2>{p.full_name || user.profile?.pi_username}</h2>
            <span className="pi-chip static"><span className="dot" />{handle}</span>
          </div>
        </div>

        <div className="info-rows card">
          <div className="ir"><span className="muted">{t('phone')}</span><b>{p.phone || '—'}</b><button className="linkbtn gold-link" onClick={() => setEdit(true)}>{t('edit')}</button></div>
        </div>

        {edit && (
          <form className="card pad-lg form mt-s" onSubmit={save}>
            <h3>{t('profile')}</h3>
            <label>{t('name')}<input className="input" value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} /></label>
            <label>{t('phone')} <span className="tiny muted">({t('optional')})</span><input className="input" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /><span className="tiny muted">{t('phone_why')}</span></label>
            {saved && <div className="ok">{t('saved')}</div>}
            <div className="row-btns">
              <button type="button" className="btn btn-ghost-dark" onClick={() => setEdit(false)}>{t('close')}</button>
              <button className="btn btn-dark">{t('save')}</button>
            </div>
          </form>
        )}

        <div className="menu-list card mt-s">
          <MenuItem to="/orders" Icon={IReceipt} tone="t-gold" title={t('my_orders')} sub={t('orders_t')} />
          <MenuItem onClick={() => setEdit(!edit)} Icon={IUser} tone="t-red" title={t('profile')} sub={t('profile_t')} />
          <MenuItem onClick={() => setLang(lang === 'rw' ? 'en' : 'rw')} Icon={IGlobe} tone="t-blue" title={t('language')} sub={lang === 'rw' ? 'Kinyarwanda' : 'English'} />
          <MenuItem to="/about" Icon={IInfo} tone="t-green" title={t('about')} sub={t('about_t')} />
          <MenuItem to="/team" Icon={ITeam} tone="t-green" title={t('team')} sub={t('team_t')} />
          <MenuItem to="/contact" Icon={IHelp} tone="t-grey" title={t('help')} sub={t('help_t')} />
          {isAdmin && <MenuItem to="/admin" Icon={IAdmin} tone="t-dark" title={t('admin')} sub={t('admin_t')} />}
        </div>

        <button className="btn logout-btn" onClick={logout}><ILogout size={20} /> {t('logout')}</button>
        <p className="tiny muted center">AYSAH INDUSTRIES LTD · Powered by Pi Network</p>
      </div>
    </section>
  )
}
