import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from './context'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Team from './pages/Team'
import Products from './pages/Products'
import Contact from './pages/Contact'
import { Login, StaffLogin } from './pages/Auth'
import Account from './pages/Account'
import Admin from './admin/Admin'
import MyOrders from './pages/MyOrders'
import { AppHeader, BottomNav } from './components/MobileChrome'
import { IS_TESTNET } from './lib/network'

function TestnetBanner() {
  const { t } = useApp()
  return IS_TESTNET ? <div className="testnet-banner">🧪 {t('testnet_banner')}</div> : null
}

function ScrollTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])
  return null
}

function Shell({ children, bare }) {
  return (
    <>
      <TestnetBanner />
      <Header bare={bare} />
      {!bare && <AppHeader />}
      <main className={bare ? '' : 'with-bottom-nav'}>{children}</main>
      {!bare && <Footer />}
      <BottomNav />
    </>
  )
}

export default function App() {
  const { user, isAdmin, ready } = useApp()
  if (!ready) return <div className="boot"><div className="spinner" /></div>
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Shell><Home /></Shell>} />
        <Route path="/about" element={<Shell><About /></Shell>} />
        <Route path="/team" element={<Shell><Team /></Shell>} />
        <Route path="/products" element={<Shell><Products /></Shell>} />
        <Route path="/contact" element={<Shell><Contact /></Shell>} />
        <Route path="/login" element={<Shell bare><Login /></Shell>} />
        <Route path="/register" element={<Navigate to="/login" />} />
        <Route path="/staff" element={<Shell bare><StaffLogin /></Shell>} />
        <Route path="/orders" element={user ? <Shell><MyOrders /></Shell> : <Navigate to="/login?next=/orders" />} />
        <Route path="/account" element={user ? <Shell><Account /></Shell> : <Navigate to="/login" />} />
        <Route path="/admin/*" element={isAdmin ? <Admin /> : <Navigate to={user ? '/account' : '/staff'} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}
