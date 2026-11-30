import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context'
import { api, MODE } from '../lib/api'
import { piSignIn } from '../lib/pi'

function AuthCard({ children }) {
  return (
    <section className="auth-wrap">
      <div className="card auth">{children}</div>
    </section>
  )
}

/** Client sign-in: Pi Network only (required for the Pi Ecosystem listing). */
export function Login() {
  const { t } = useApp()
  const nav = useNavigate()
  const [q] = useSearchParams()
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const go = async () => {
    setErr('')
    setBusy(true)
    try {
      const auth = await piSignIn()
      await api.auth.signInWithPi(auth)
      const u = await api.auth.current()
      nav(q.get('next') || (u?.profile?.role === 'admin' ? '/admin' : '/account'))
    } catch (e) {
      setErr(e.message === 'NOT_PI_BROWSER' ? t('not_pi_login') : e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard>
      <Link to="/" className="back">{t('back_shop')}</Link>
      <h1>{t('welcome_back')}</h1>
      <p className="muted">{t('pi_login_lead')}</p>
      {q.get('next') && <div className="notice">{t('login_to_buy')}</div>}
      <button className="btn btn-pi block" onClick={go} disabled={busy}>
        <span className="pi-mark">π</span> {busy ? '…' : t('pi_login')}
      </button>
      {err && <div className="err mt-s">{err}</div>}
      <p className="tiny muted center mt-s">{t('pi_login_note')}</p>
      {MODE === 'demo' && <p className="tiny muted center">{t('demo_note')}</p>}
    </AuthCard>
  )
}

/** Staff sign-in (owner/admin) with email + password. Not linked from the public menu. */
export function StaffLogin() {
  const { t } = useApp()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await api.auth.signIn(f)
      const u = await api.auth.current()
      nav(u?.profile?.role === 'admin' ? '/admin' : '/account')
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthCard>
      <Link to="/" className="back">{t('back_shop')}</Link>
      <h1>{t('staff_login')}</h1>
      <p className="muted">{t('staff_lead')}</p>
      <form className="form" onSubmit={submit}>
        <label>{t('email')}<input className="input" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>{t('password')}<input className="input" type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <div className="err">{err}</div>}
        <button className="btn btn-dark block" disabled={busy}>{busy ? '…' : t('login')}</button>
      </form>
      {MODE === 'demo' && <p className="tiny muted center mt-s">{t('demo_note')} Admin: aysah22n@gmail.com / Aysah@2026</p>}
    </AuthCard>
  )
}
