import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { makeSeed } from './data'

const KEY = 'petsafe-demo-v1'
const Ctx = createContext(null)
export const uid = () => Math.random().toString(36).slice(2, 9)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const s = JSON.parse(raw); if (s.version === 1) return s }
  } catch { /* storage unavailable */ }
  return makeSeed()
}

const inside = (pos, z) => Math.hypot(pos.x - z.x, pos.y - z.y) <= z.r

function reducer(s, a) {
  switch (a.type) {
    case 'reset': return makeSeed()
    case 'login': return { ...s, user: a.user }
    case 'logout': return { ...s, user: null }
    case 'addPet': return { ...s, pets: [...s.pets, a.pet] }
    case 'updatePet': return { ...s, pets: s.pets.map((p) => (p.id === a.pet.id ? { ...p, ...a.pet } : p)) }
    case 'addZone': return { ...s, zones: [...s.zones, a.zone] }
    case 'updateZone': return { ...s, zones: s.zones.map((z) => (z.id === a.zone.id ? { ...z, ...a.zone } : z)) }
    case 'deleteZone': return { ...s, zones: s.zones.filter((z) => z.id !== a.id) }
    case 'addReminder': return { ...s, reminders: [...s.reminders, a.reminder] }
    case 'updateReminder': return { ...s, reminders: s.reminders.map((r) => (r.id === a.id ? { ...r, ...a.patch } : r)) }
    case 'deleteReminder': return { ...s, reminders: s.reminders.filter((r) => r.id !== a.id) }
    case 'addRecord': return { ...s, records: [a.record, ...s.records] }
    case 'deleteRecord': return { ...s, records: s.records.filter((r) => r.id !== a.id) }
    case 'addLost': return { ...s, lost: [a.report, ...s.lost] }
    case 'updateLost': return { ...s, lost: s.lost.map((l) => (l.id === a.id ? { ...l, ...a.patch } : l)) }
    case 'addAlert': return { ...s, alerts: [a.alert, ...s.alerts].slice(0, 60) }
    case 'readAlerts': return { ...s, alerts: s.alerts.map((x) => ({ ...x, read: true })) }
    case 'toggleContact': return { ...s, contacts: s.contacts.map((c) => (c.id === a.id ? { ...c, selected: !c.selected } : c)) }
    case 'addContact': return { ...s, contacts: [...s.contacts, a.contact] }
    case 'setPosition': return { ...s, positions: { ...s.positions, [a.id]: a.pos } }
    default: return s
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const [toasts, setToasts] = useState([])
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore quota / private mode */ }
  }, [state])

  const toast = useCallback((msg, tone = 'ok') => {
    const id = uid()
    setToasts((t) => [...t, { id, msg, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const api = useMemo(() => {
    const alert = (text, type = 'system', petId = null) =>
      dispatch({ type: 'addAlert', alert: { id: uid(), ts: Date.now(), type, petId, text, read: false } })

    return {
      alert,
      login: (user) => dispatch({ type: 'login', user }),
      logout: () => dispatch({ type: 'logout' }),
      reset: () => dispatch({ type: 'reset' }),
      addPet: (pet) => {
        const id = uid()
        dispatch({ type: 'addPet', pet: { id, archived: false, ...pet } })
        if (pet.hasTracker) dispatch({ type: 'setPosition', id, pos: { x: 50, y: 34, ts: Date.now(), hist: [{ x: 50, y: 34, ts: Date.now(), label: 'Sample start point' }] } })
      },
      updatePet: (pet) => {
        dispatch({ type: 'updatePet', pet })
        if (pet.hasTracker && !stateRef.current.positions[pet.id]) dispatch({ type: 'setPosition', id: pet.id, pos: { x: 50, y: 34, ts: Date.now(), hist: [{ x: 50, y: 34, ts: Date.now(), label: 'Sample start point' }] } })
      },
      addZone: (z) => dispatch({ type: 'addZone', zone: { id: uid(), active: true, ...z } }),
      updateZone: (zone) => dispatch({ type: 'updateZone', zone }),
      deleteZone: (id) => dispatch({ type: 'deleteZone', id }),
      addReminder: (r) => dispatch({ type: 'addReminder', reminder: { id: uid(), done: false, ...r } }),
      updateReminder: (id, patch) => dispatch({ type: 'updateReminder', id, patch }),
      deleteReminder: (id) => dispatch({ type: 'deleteReminder', id }),
      addRecord: (r) => dispatch({ type: 'addRecord', record: { id: uid(), ...r } }),
      deleteRecord: (id) => dispatch({ type: 'deleteRecord', id }),
      addLost: (r) => dispatch({ type: 'addLost', report: { id: uid(), status: 'open', mine: true, seenAt: Date.now(), ...r } }),
      updateLost: (id, patch) => dispatch({ type: 'updateLost', id, patch }),
      readAlerts: () => dispatch({ type: 'readAlerts' }),
      toggleContact: (id) => dispatch({ type: 'toggleContact', id }),
      addContact: (c) => dispatch({ type: 'addContact', contact: { id: uid(), selected: true, ...c } }),
      /** Simulated movement: nudges a tracked pet and raises zone enter/exit alerts. DEMO ONLY. */
      simulateMove(petId) {
        const s = stateRef.current
        const pet = s.pets.find((p) => p.id === petId)
        const prev = s.positions[petId]
        if (!pet || !pet.hasTracker || !prev) return
        const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
        const next = { x: clamp(prev.x + (Math.random() - 0.5) * 22, 6, 94), y: clamp(prev.y + (Math.random() - 0.5) * 16, 6, 56), ts: Date.now() }
        next.hist = [...prev.hist, { x: next.x, y: next.y, ts: next.ts, label: 'Simulated step' }].slice(-12)
        dispatch({ type: 'setPosition', id: petId, pos: next })
        s.zones.filter((z) => z.petId === petId && z.active).forEach((z) => {
          const was = inside(prev, z), now = inside(next, z)
          if (was !== now) alert(`${pet.name} ${now ? 'entered' : 'left'} “${z.name}”`, 'zone', petId)
        })
      },
    }
  }, [])

  return <Ctx.Provider value={{ state, api, toast, toasts }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return now
}

export function timeAgo(ts, now = Date.now()) {
  const m = Math.max(0, Math.round((now - ts) / 60000))
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d > 1 ? 's' : ''} ago`
}

/** live < 10 min, stale otherwise, unavailable when no tracker paired */
export function trackingStatus(pet, pos, now = Date.now()) {
  if (!pet.hasTracker || !pos) return 'unavailable'
  return now - pos.ts < 10 * 60000 ? 'live' : 'stale'
}

export function reminderState(r, today = new Date().toISOString().slice(0, 10)) {
  if (r.done) return 'completed'
  if (r.date < today) return 'overdue'
  if (r.date === today) return 'today'
  return 'upcoming'
}
