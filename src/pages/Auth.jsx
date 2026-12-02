import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import { useStore } from '../store'
import { Field, Tabs, DemoNote } from '../components/ui'

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export default function Auth() {
  const { state, api, toast } = useStore()
  const nav = useNavigate()
  const from = useLocation().state?.from || '/dashboard'
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState({})
  const [sent, setSent] = useState(false)
  if (state.user) return <Navigate to={from} replace />

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (mode === 'signup' && !f.name.trim()) er.name = 'Tell us your name.'
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.'
    if (mode !== 'forgot' && f.password.length < 8) er.password = 'Use at least 8 characters.'
    setErr(er)
    if (Object.keys(er).length) return
    if (mode === 'forgot') return setSent(true)
    api.login({ name: f.name.trim() || f.email.split('@')[0], email: f.email })
    toast(mode === 'signup' ? 'Welcome to PETSAFE (demo account)' : 'Signed in (demo)'); nav(from)
  }

  return (
    <div className="section grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-7 sm:p-9">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-forest text-white"><PawPrint /></span>
        <h1 className="mt-4 text-center text-3xl font-semibold">{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset password'}</h1>
        <div className="mt-5 flex justify-center">{mode !== 'forgot' && <Tabs value={mode} onChange={(m) => { setMode(m); setErr({}) }} tabs={[['login', 'Log in'], ['signup', 'Sign up']]} />}</div>
        <div className="mt-5"><DemoNote>Demo only: nothing is sent to a server and no real account is created. Real sign-in needs a backend and authentication provider.</DemoNote></div>
        {sent ? (
          <div className="mt-5 rounded-2xl bg-mint p-4 text-sm"><strong>Check your inbox (simulated).</strong> In a real build, a reset link would be emailed to {f.email}.<button className="btn btn-primary mt-3 w-full" onClick={() => { setMode('login'); setSent(false) }}>Back to log in</button></div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            {mode === 'signup' && <Field label="Full name" error={err.name}><input className="input" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>}
            <Field label="Email" error={err.email}><input type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
            {mode !== 'forgot' && <Field label="Password" error={err.password}><input type="password" className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>}
            <button className="btn btn-primary w-full">{mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</button>
            {mode === 'login' && <button type="button" onClick={() => setMode('forgot')} className="block w-full text-center text-sm font-semibold text-forest underline">Forgot password?</button>}
            {mode === 'forgot' && <button type="button" onClick={() => setMode('login')} className="block w-full text-center text-sm font-semibold text-forest underline">Back to log in</button>}
          </form>
        )}
        {!sent && <button className="btn btn-outline mt-4 w-full" onClick={() => { api.login({ name: 'Alex Morgan', email: 'alex@demo.petsafe' }); nav(from) }}>Continue with demo account (Alex)</button>}
      </div>
    </div>
  )
}
