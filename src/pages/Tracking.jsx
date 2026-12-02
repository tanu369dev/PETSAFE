import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { BatteryMedium, Clock, Footprints, MapPin, Pause, Pencil, Play, Plus, Trash2, Satellite } from 'lucide-react'
import { useStore, useNow, timeAgo, trackingStatus } from '../store'
import MapView from '../components/MapView'
import { Modal, Field, PageHead, PetAvatar, StatusChip, Tabs, DemoNote, Empty } from '../components/ui'

function ZoneForm({ zone, pets, onClose }) {
  const { api, toast } = useStore()
  const [f, setF] = useState(zone || { name: '', petId: pets[0]?.id, x: 50, y: 30, r: 8 })
  const [err, setErr] = useState({})
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.name.trim()) er.name = 'Name this zone, e.g. “Garden”.'
    if (!f.petId) er.petId = 'Choose a tracked pet.'
    setErr(er)
    if (Object.keys(er).length) return
    const z = { ...f, x: +f.x, y: +f.y, r: +f.r }
    zone ? api.updateZone(z) : api.addZone(z)
    toast(zone ? 'Zone updated' : 'Safe zone created')
    onClose()
  }
  return (
    <Modal title={zone ? 'Edit safe zone' : 'New safe zone'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Zone name" error={err.name}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Pet" error={err.petId}><select className="input" value={f.petId} onChange={(e) => setF({ ...f, petId: e.target.value })}>{pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label={`Radius: ${f.r} map units`}><input type="range" min="4" max="20" value={f.r} onChange={(e) => setF({ ...f, r: e.target.value })} className="w-full accent-[#1E5A3C]" /></Field>
        <Field label={`Centre — across: ${f.x}`}><input type="range" min="5" max="95" value={f.x} onChange={(e) => setF({ ...f, x: e.target.value })} className="w-full accent-[#1E5A3C]" /></Field>
        <Field label={`Centre — down: ${f.y}`}><input type="range" min="5" max="57" value={f.y} onChange={(e) => setF({ ...f, y: e.target.value })} className="w-full accent-[#1E5A3C]" /></Field>
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="btn btn-outline">Cancel</button><button className="btn btn-primary">Save zone</button></div>
      </form>
    </Modal>
  )
}

export default function Tracking() {
  const { state, api, toast } = useStore()
  const now = useNow()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'map'
  const pets = state.pets.filter((p) => !p.archived)
  const [sel, setSel] = useState(pets[0]?.id)
  const [zoneForm, setZoneForm] = useState(null)
  const pet = pets.find((p) => p.id === sel) || pets[0]
  const pos = pet && state.positions[pet.id]
  const status = pet ? trackingStatus(pet, pos, now) : 'unavailable'
  const zones = state.zones.filter((z) => pet && z.petId === pet.id)
  const tracked = pets.filter((p) => p.hasTracker)
  const zoneAlerts = state.alerts.filter((a) => a.type === 'zone' && (!pet || a.petId === pet.id))

  if (!pets.length) return <><PageHead title="Live Tracking" /><div className="section"><Empty icon={MapPin} title="No pets yet" text="Add a pet to see tracking." action={<Link to="/login" className="btn btn-primary">Open demo</Link>} /></div></>

  return (
    <>
      <PageHead eyebrow="Live tracking" title="Where are they right now?" text="Map view, location history and safe zones — all running on clearly labelled sample data." />
      <div className="section space-y-5">
        <DemoNote>Positions on this map are <strong>simulated sample locations</strong>. Real-time tracking requires compatible GPS hardware, connectivity, backend services and permissions.</DemoNote>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs value={tab} onChange={(t) => setSp({ tab: t })} tabs={[['map', 'Map'], ['history', 'History'], ['zones', 'Safe zones']]} />
          <div className="flex flex-wrap gap-2">{pets.map((p) => (
            <button key={p.id} onClick={() => setSel(p.id)} aria-pressed={p.id === pet.id} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${p.id === pet.id ? 'border-forest bg-mint' : 'border-navy/15 bg-white'}`}><PetAvatar pet={p} size={26} />{p.name}</button>))}</div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <MapView pets={pets} positions={state.positions} zones={state.zones.filter((z) => pets.some((p) => p.id === z.petId) && z.petId === pet.id)} selectedId={pet.id} onSelect={setSel} trail={tab === 'history' && pos ? pos.hist : null} />
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-primary" disabled={!pet.hasTracker} onClick={() => { api.simulateMove(pet.id); toast(`Simulated: ${pet.name} moved`) }}><Footprints size={16} />Simulate movement</button>
              {tab === 'zones' && <button className="btn btn-outline" disabled={!tracked.length} onClick={() => setZoneForm({})}><Plus size={16} />New safe zone</button>}
            </div>
          </div>

          <aside className="card space-y-4 p-6">
            <div className="flex items-center gap-3"><PetAvatar pet={pet} size={52} /><div><h2 className="text-xl font-semibold">{pet.name}</h2><p className="text-sm text-navy/65">{pet.breed}</p></div><span className="ml-auto"><StatusChip status={status} /></span></div>
            {status === 'unavailable' ? (
              <div className="rounded-2xl bg-cream p-4 text-sm"><Satellite size={18} className="mb-1 text-forest" /><p className="font-semibold">No GPS tracker paired</p><p className="mt-1 text-navy/70">Live tracking needs compatible GPS hardware. Pair one from the pet’s profile in your <Link className="underline" to="/dashboard">dashboard</Link>.</p></div>
            ) : (
              <>
                <p className="flex items-center gap-2 text-sm"><Clock size={16} className="text-forest" /><span><strong>Last update:</strong> {timeAgo(pos.ts, now)}</span></p>
                {status === 'stale' && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">This position is older than 10 minutes — the pet may have moved.</p>}
                <p className="flex items-center gap-2 text-sm"><BatteryMedium size={16} className="text-forest" /><span><strong>Tracker battery:</strong> {pet.battery}% (sample)</span></p>
                <p className="flex items-center gap-2 text-sm"><MapPin size={16} className="text-forest" /><span><strong>Zone:</strong> {zones.find((z) => z.active && Math.hypot(pos.x - z.x, pos.y - z.y) <= z.r)?.name || 'Outside all safe zones'}</span></p>
              </>
            )}
          </aside>
        </div>

        {tab === 'history' && (
          <section className="card p-6"><h2 className="mb-3 text-xl font-semibold">Location history · {pet.name}</h2>
            {pos?.hist?.length ? <ol className="divide-y divide-navy/10">{[...pos.hist].reverse().map((h, i) => <li key={i} className="flex items-center justify-between py-2.5 text-sm"><span className="font-semibold">{h.label}</span><span className="text-navy/60">{new Date(h.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {timeAgo(h.ts, now)}</span></li>)}</ol>
              : <Empty icon={MapPin} title="No history" text="History appears once a tracker reports positions." />}
          </section>
        )}

        {tab === 'zones' && (
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="card p-6"><h2 className="mb-3 text-xl font-semibold">Safe zones · {pet.name}</h2>
              {zones.length ? <ul className="space-y-2">{zones.map((z) => (
                <li key={z.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream p-3">
                  <div className="mr-auto"><p className="font-semibold">{z.name}</p><p className="text-xs text-navy/60">{z.active ? 'Active — alerts on' : 'Paused'} · radius {z.r}</p></div>
                  <button className="btn btn-outline !min-h-[40px] !px-3" onClick={() => api.updateZone({ id: z.id, active: !z.active })} aria-label={z.active ? 'Pause zone' : 'Resume zone'}>{z.active ? <Pause size={15} /> : <Play size={15} />}</button>
                  <button className="btn btn-outline !min-h-[40px] !px-3" onClick={() => setZoneForm(z)} aria-label="Edit zone"><Pencil size={15} /></button>
                  <button className="btn btn-outline !min-h-[40px] !px-3 text-alert" onClick={() => { if (confirm(`Delete “${z.name}”?`)) { api.deleteZone(z.id); toast('Zone deleted') } }} aria-label="Delete zone"><Trash2 size={15} /></button>
                </li>))}</ul>
                : <Empty icon={MapPin} title="No safe zones" text={pet.hasTracker ? 'Create a zone around home or the garden to get enter/exit alerts.' : 'Pair a tracker first — zones need location data.'} action={pet.hasTracker && <button onClick={() => setZoneForm({})} className="btn btn-primary">New safe zone</button>} />}
            </div>
            <div className="card p-6"><h2 className="mb-3 text-xl font-semibold">Zone alert history <span className="chip bg-amber-100 text-amber-900">simulated</span></h2>
              {zoneAlerts.length ? <ul className="divide-y divide-navy/10">{zoneAlerts.slice(0, 8).map((a) => <li key={a.id} className="flex justify-between gap-3 py-2.5 text-sm"><span>{a.text}</span><span className="shrink-0 text-navy/55">{timeAgo(a.ts, now)}</span></li>)}</ul>
                : <p className="text-sm text-navy/65">No alerts yet. Try “Simulate movement”.</p>}
            </div>
          </section>
        )}
      </div>
      {zoneForm && <ZoneForm zone={zoneForm.id ? zoneForm : null} pets={tracked} onClose={() => setZoneForm(null)} />}
    </>
  )
}
