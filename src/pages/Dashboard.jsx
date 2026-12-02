import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, Bell, CalendarClock, Clock, MapPin, Pencil, Plus, RotateCcw, ShieldCheck, Siren, Stethoscope } from 'lucide-react'
import { useStore, useNow, timeAgo, trackingStatus, reminderState } from '../store'
import { PetAvatar, StatusChip, DemoNote, Empty } from '../components/ui'
import PetForm from '../components/PetForm'
import SOSModal from '../components/SOSModal'
import { SPECIES } from '../data'

export default function Dashboard() {
  const { state, api, toast } = useStore()
  const now = useNow()
  const [form, setForm] = useState(null)
  const [sos, setSos] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const pets = state.pets.filter((p) => !p.archived)
  const archived = state.pets.filter((p) => p.archived)
  const upcoming = state.reminders.filter((r) => !r.done && pets.some((p) => p.id === r.petId)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5)
  const zoneAlerts = state.alerts.filter((a) => a.type === 'zone').slice(0, 4)
  const lostNotes = state.alerts.filter((a) => a.type === 'lost').slice(0, 3)
  const activity = state.alerts.slice(0, 6)
  const petName = (id) => state.pets.find((p) => p.id === id)?.name
  const activeZones = state.zones.filter((z) => z.active).length
  const pausedZones = state.zones.length - activeZones

  return (
    <div className="section py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold sm:text-5xl">{greet}, {state.user.name.split(' ')[0]} 👋</h1>
          <p className="mt-2 text-lg text-navy/70">Your pets at a glance · {pets.length} pet{pets.length !== 1 && 's'} · {state.user.email}</p>
        </div>
        <button onClick={() => setSos(true)} className="btn btn-sos !px-7 !py-3.5 text-base"><Siren size={20} />EMERGENCY SOS</button>
      </div>
      <div className="mt-5"><DemoNote>Locations, alerts and notifications on this dashboard are simulated sample data.</DemoNote></div>

      <div className="mt-8 flex items-center justify-between"><h2 className="text-2xl font-semibold">My pets</h2><button onClick={() => setForm({})} className="btn btn-primary"><Plus size={16} />Add pet</button></div>
      {pets.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {pets.map((p) => {
            const pos = state.positions[p.id]; const st = trackingStatus(p, pos, now)
            const next = state.reminders.filter((r) => r.petId === p.id && !r.done).sort((a, b) => a.date.localeCompare(b.date))[0]
            return (
              <article key={p.id} className="card flex flex-col p-5">
                <div className="flex items-center gap-3"><PetAvatar pet={p} size={60} /><div className="min-w-0"><h3 className="truncate text-xl font-semibold">{p.name}</h3><p className="text-xs font-bold uppercase tracking-wide text-forest">{SPECIES[p.species]?.label} · {p.age}</p></div></div>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-forest" /><div><dt className="sr-only">Location</dt><StatusChip status={st} /><p className="mt-1 text-xs text-navy/65">{pos && p.hasTracker ? `Sample location · Updated ${timeAgo(pos.ts, now)}` : 'No GPS tracker paired'}</p></div></div>
                  <div className="flex items-start gap-2"><Stethoscope size={15} className="mt-0.5 shrink-0 text-forest" /><dd className="text-xs text-navy/75">{next ? `${next.title} · ${next.date}` : 'No upcoming reminders'}</dd></div>
                </dl>
                <div className="mt-auto flex gap-2 pt-4">
                  <Link to="/tracking" className="btn btn-outline !min-h-[40px] flex-1 !px-3 text-xs">Locate</Link>
                  <button onClick={() => setForm(p)} className="btn btn-outline !min-h-[40px] !px-3" aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
                  <button onClick={() => { if (confirm(`Archive ${p.name}? You can restore later.`)) { api.updatePet({ id: p.id, archived: true }); toast(`${p.name} archived`) } }} className="btn btn-outline !min-h-[40px] !px-3" aria-label={`Archive ${p.name}`}><Archive size={15} /></button>
                </div>
              </article>
            )
          })}
        </div>
      ) : <div className="mt-4"><Empty icon={Plus} title="No pets yet" text="Add your first pet to start tracking and care reminders." action={<button className="btn btn-primary" onClick={() => setForm({})}>Add a pet</button>} /></div>}
      {archived.length > 0 && (
        <div className="mt-4"><button onClick={() => setShowArchived(!showArchived)} className="text-sm font-semibold text-forest underline">{showArchived ? 'Hide' : 'Show'} archived ({archived.length})</button>
          {showArchived && <ul className="mt-2 flex flex-wrap gap-2">{archived.map((p) => <li key={p.id} className="flex items-center gap-2 rounded-full bg-white py-1.5 pl-2 pr-3 text-sm shadow-card"><PetAvatar pet={p} size={28} />{p.name}<button onClick={() => api.updatePet({ id: p.id, archived: false })} aria-label={`Restore ${p.name}`}><RotateCcw size={14} /></button></li>)}</ul>}</div>
      )}

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck size={20} className="text-forest" />Safe zones</h2>
          <p className="mt-1 text-sm text-navy/65">{activeZones} active · {pausedZones} paused</p>
          <ul className="mt-3 space-y-2 text-sm">{zoneAlerts.map((a) => <li key={a.id} className="flex justify-between gap-2 rounded-xl bg-cream px-3 py-2"><span>{a.text}</span><span className="shrink-0 text-xs text-navy/55">{timeAgo(a.ts, now)}</span></li>)}{!zoneAlerts.length && <li className="text-navy/60">No recent zone alerts.</li>}</ul>
          <Link to="/tracking?tab=zones" className="mt-4 inline-block text-sm font-semibold text-forest underline">Manage zones</Link>
        </section>
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><CalendarClock size={20} className="text-forest" />Upcoming care</h2>
          <ul className="mt-3 space-y-2 text-sm">{upcoming.map((r) => { const s = reminderState(r); return <li key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-cream px-3 py-2"><span><strong>{petName(r.petId)}</strong> · {r.title}<br /><span className="text-xs text-navy/60">{r.date} {r.time}</span></span><StatusChip status={s} /></li> })}{!upcoming.length && <li className="text-navy/60">All caught up 🎉</li>}</ul>
          <Link to="/health" className="mt-4 inline-block text-sm font-semibold text-forest underline">Open Health Centre</Link>
        </section>
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Bell size={20} className="text-forest" />Lost-pet notifications</h2>
          <ul className="mt-3 space-y-2 text-sm">{lostNotes.map((a) => <li key={a.id} className="rounded-xl bg-cream px-3 py-2">{a.text}<br /><span className="text-xs text-navy/55">{timeAgo(a.ts, now)}</span></li>)}{!lostNotes.length && <li className="text-navy/60">Nothing near you right now.</li>}</ul>
          <Link to="/lost-found" className="mt-4 inline-block text-sm font-semibold text-forest underline">Browse Lost & Found</Link>
        </section>
      </div>

      <section className="card mt-5 p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold"><Clock size={20} className="text-forest" />Recent activity</h2>
        <ul className="mt-3 divide-y divide-navy/10 text-sm">{activity.map((a) => <li key={a.id} className="flex justify-between gap-3 py-2.5"><span>{a.text}</span><span className="shrink-0 text-xs text-navy/55">{timeAgo(a.ts, now)}</span></li>)}</ul>
      </section>

      {form && <PetForm pet={form.id ? form : null} onClose={() => setForm(null)} />}
      {sos && <SOSModal onClose={() => setSos(false)} />}
    </div>
  )
}
