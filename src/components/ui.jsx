import { useEffect, useRef } from 'react'
import { X, Info } from 'lucide-react'
import { SPECIES } from '../data'

export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-navy/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={`rise max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7 ${wide ? 'max-w-2xl' : 'max-w-lg'}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="btn btn-ghost !min-h-0 !p-2"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-navy/60">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-semibold text-alert">{error}</span>}
    </label>
  )
}

export function PetAvatar({ pet, size = 56 }) {
  const sp = SPECIES[pet.species] || SPECIES.other
  return pet.photo ? (
    <img src={pet.photo} alt={pet.name} style={{ width: size, height: size }} className="rounded-full object-cover" />
  ) : (
    <span aria-hidden style={{ width: size, height: size, background: sp.bg, fontSize: size * 0.52 }} className="inline-flex shrink-0 items-center justify-center rounded-full">{sp.emoji}</span>
  )
}

const TONES = {
  live: 'bg-forest text-white', stale: 'bg-amber-100 text-amber-900', unavailable: 'bg-navy/10 text-navy/70',
  upcoming: 'bg-mint text-forest-dark', today: 'bg-amber-100 text-amber-900', overdue: 'bg-red-100 text-red-800', completed: 'bg-navy/10 text-navy/70',
  open: 'bg-amber-100 text-amber-900', reunited: 'bg-forest text-white', closed: 'bg-navy/10 text-navy/70',
}
const LABELS = { live: 'Live', stale: 'Stale', unavailable: 'Unavailable', today: 'Due today', overdue: 'Overdue', upcoming: 'Upcoming', completed: 'Completed', open: 'Open', reunited: 'Reunited', closed: 'Closed' }
export const StatusChip = ({ status }) => <span className={`chip ${TONES[status]}`}>{status === 'live' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}{LABELS[status]}</span>

export function DemoNote({ children }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 ring-1 ring-amber-200">
      <Info size={15} className="mt-0.5 shrink-0" /><span>{children}</span>
    </p>
  )
}

export const Empty = ({ icon: Icon, title, text, action }) => (
  <div className="rounded-3xl border-2 border-dashed border-navy/15 bg-white/60 px-6 py-10 text-center">
    {Icon && <Icon className="mx-auto mb-3 text-forest" size={32} />}
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="mx-auto mt-1 max-w-sm text-sm text-navy/70">{text}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export function Tabs({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-card">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => onChange(id)}
          className={`min-h-[40px] whitespace-nowrap rounded-full px-4 text-sm font-semibold transition ${value === id ? 'bg-forest text-white' : 'text-navy/70 hover:bg-mint'}`}>{label}</button>
      ))}
    </div>
  )
}

export const PageHead = ({ eyebrow, title, text, children }) => (
  <header className="section pb-6 pt-10 sm:pt-14">
    {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-forest">{eyebrow}</p>}
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{title}</h1>
        {text && <p className="mt-3 text-lg text-navy/70">{text}</p>}
      </div>
      {children}
    </div>
  </header>
)
