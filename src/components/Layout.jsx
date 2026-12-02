import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, CheckCircle2, Menu, PawPrint, Siren, X, AlertTriangle } from 'lucide-react'
import { useStore, timeAgo } from '../store'
import SOSModal from './SOSModal'

const NAV = [['/', 'Home'], ['/about', 'About'], ['/features', 'Features'], ['/tracking', 'Live Tracking'], ['/dashboard', 'Dashboard'], ['/health', 'Health Centre'], ['/lost-found', 'Lost & Found']]

export default function Layout() {
  const { state, api, toasts } = useStore()
  const [open, setOpen] = useState(false)
  const [bell, setBell] = useState(false)
  const [sos, setSos] = useState(false)
  const { pathname } = useLocation()
  const nav = useNavigate()
  const unread = state.alerts.filter((a) => !a.read).length

  useEffect(() => { setOpen(false); setBell(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-navy px-4 py-1.5 text-center text-xs text-white/90">
        <strong className="font-semibold text-mint">Demo build</strong> — sample pets, simulated GPS and simulated alerts. No real tracking or emergency messages are sent.
      </div>
      <header className="sticky top-0 z-40 border-b border-navy/10 bg-cream/90 backdrop-blur">
        <div className="section flex h-16 items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-forest-dark">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-forest text-white"><PawPrint size={18} className="paw-appear" /></span>PETSAFE
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            {NAV.map(([to, l]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-mint text-forest-dark' : 'text-navy/75 hover:bg-mint/60'}`}>{l}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {state.user && (
              <>
                <button onClick={() => setSos(true)} className="btn btn-sos !px-4"><Siren size={16} /><span className="hidden sm:inline">SOS</span></button>
                <div className="relative">
                  <button onClick={() => { setBell(!bell); api.readAlerts() }} aria-label={`Notifications, ${unread} unread`} className="btn btn-outline !min-h-[44px] !px-3 relative">
                    <Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-alert px-1 text-[11px] text-white">{unread}</span>}
                  </button>
                  {bell && (
                    <div className="absolute right-0 mt-2 w-80 max-w-[85vw] rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-navy/10">
                      <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-navy/60">Demo notifications (simulated)</p>
                      <ul className="max-h-72 space-y-1 overflow-auto">
                        {state.alerts.slice(0, 12).map((a) => (
                          <li key={a.id} className="rounded-xl px-2 py-2 text-sm hover:bg-cream"><p>{a.text}</p><p className="text-xs text-navy/55">{timeAgo(a.ts)}</p></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <button onClick={() => { api.logout(); nav('/') }} className="btn btn-ghost hidden sm:inline-flex">Log out</button>
              </>
            )}
            {!state.user && <Link to="/login" className="btn btn-primary">Log in / Sign up</Link>}
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="btn btn-outline !px-3 lg:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile" className="section grid gap-1 pb-4 lg:hidden">
            {NAV.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-xl px-3 py-3 font-semibold ${isActive ? 'bg-mint text-forest-dark' : ''}`}>{l}</NavLink>)}
            {state.user ? <button onClick={() => { api.logout(); nav('/') }} className="rounded-xl px-3 py-3 text-left font-semibold">Log out</button> : <NavLink to="/login" className="rounded-xl px-3 py-3 font-semibold">Log in / Sign up</NavLink>}
          </nav>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="mt-20 bg-navy text-white/80">
        <div className="section grid gap-8 py-12 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-bold text-white">PETSAFE</p>
            <p className="mt-2 text-sm">Their Safety. Your Peace of Mind.</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">Explore</p>
            <ul className="grid grid-cols-2 gap-1">{NAV.map(([to, l]) => <li key={to}><Link className="hover:text-mint" to={to}>{l}</Link></li>)}</ul>
          </div>
          <div className="text-sm">
            <p className="mb-2 flex items-center gap-1.5 font-semibold text-white"><AlertTriangle size={15} /> Honest by design</p>
            <p>Real-time tracking needs compatible GPS hardware, connectivity and backend services. SOS and notifications need configured providers. Nothing here is a live emergency service. Your pets’ exact locations are never shown publicly.</p>
            <button onClick={() => { api.reset(); } } className="mt-3 inline-flex items-center gap-1 text-xs underline"><CheckCircle2 size={13} />Reset demo data</button>
          </div>
        </div>
      </footer>

      <div aria-live="polite" className="fixed bottom-4 left-1/2 z-[70] flex -translate-x-1/2 flex-col gap-2">
        {toasts.map((t) => <div key={t.id} className={`rise rounded-full px-5 py-3 text-sm font-semibold shadow-xl ${t.tone === 'err' ? 'bg-alert text-white' : 'bg-navy text-white'}`}>{t.msg}</div>)}
      </div>
      {sos && <SOSModal onClose={() => setSos(false)} />}
    </div>
  )
}
