import { useState } from 'react'
import { Calendar, Check, FileText, Paperclip, Pill, Plus, Syringe, Trash2, Stethoscope, Undo2 } from 'lucide-react'
import { useStore, reminderState } from '../store'
import { Empty, Field, Modal, PageHead, StatusChip, Tabs } from '../components/ui'

const TYPES = { vaccine: ['Vaccination', Syringe], medicine: ['Medicine', Pill], appointment: ['Vet appointment', Stethoscope] }
const today = () => new Date().toISOString().slice(0, 10)

function ReminderForm({ pets, onClose, defaultPet }) {
  const { api, toast } = useStore()
  const [f, setF] = useState({ petId: defaultPet || pets[0]?.id || '', type: 'vaccine', title: '', date: today(), time: '09:00', notes: '' })
  const [err, setErr] = useState({})
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.title.trim()) er.title = 'Add a short title.'
    if (!f.date) er.date = 'Pick a date.'
    setErr(er)
    if (Object.keys(er).length) return
    api.addReminder(f); toast('Reminder added'); onClose()
  }
  return (
    <Modal title="New reminder" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Pet"><select className="input" value={f.petId} onChange={(e) => setF({ ...f, petId: e.target.value })}>{pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Type"><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{Object.entries(TYPES).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></Field>
        <div className="sm:col-span-2"><Field label="Title" error={err.title}><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Rabies booster" /></Field></div>
        <Field label="Date" error={err.date}><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Time"><input type="time" className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label={f.type === 'medicine' ? 'Dosage notes' : 'Notes'}><textarea rows={2} className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary">Add reminder</button></div>
      </form>
    </Modal>
  )
}

function RecordForm({ pets, onClose, defaultPet }) {
  const { api, toast } = useStore()
  const [f, setF] = useState({ petId: defaultPet || pets[0]?.id || '', date: today(), title: '', note: '', doc: '' })
  const [err, setErr] = useState({})
  const submit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return setErr({ title: 'Add a title for this record.' })
    api.addRecord(f); toast('Record saved'); onClose()
  }
  return (
    <Modal title="Add medical record" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Pet"><select className="input" value={f.petId} onChange={(e) => setF({ ...f, petId: e.target.value })}>{pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Title" error={err.title}><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Date"><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Vet notes"><textarea rows={3} className="input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
        <Field label="Attach document" hint="Demo: only the file name is stored in your browser."><input type="file" className="input" onChange={(e) => setF({ ...f, doc: e.target.files?.[0]?.name || '' })} /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary">Save record</button></div>
      </form>
    </Modal>
  )
}

export default function Health() {
  const { state, api, toast } = useStore()
  const pets = state.pets.filter((p) => !p.archived)
  const [tab, setTab] = useState('reminders')
  const [petF, setPetF] = useState('all')
  const [typeF, setTypeF] = useState('all')
  const [statusF, setStatusF] = useState('all')
  const [modal, setModal] = useState(null)
  const name = (id) => state.pets.find((p) => p.id === id)?.name || '—'

  const list = state.reminders
    .filter((r) => (petF === 'all' || r.petId === petF) && (typeF === 'all' || r.type === typeF))
    .map((r) => ({ ...r, st: reminderState(r) }))
    .filter((r) => statusF === 'all' || r.st === statusF || (statusF === 'today' && r.st === 'overdue'))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const records = state.records.filter((r) => petF === 'all' || r.petId === petF)
  const meds = state.reminders.filter((r) => r.type === 'medicine' && (petF === 'all' || r.petId === petF))
  const appts = state.reminders.filter((r) => r.type === 'appointment' && !r.done && (petF === 'all' || r.petId === petF)).sort((a, b) => a.date.localeCompare(b.date))

  return (
    <>
      <PageHead eyebrow="Health centre" title="Records, vaccines & reminders" text="Keep every pet’s health history and upcoming care in one calm place.">
        <div className="flex gap-2"><button className="btn btn-outline" onClick={() => setModal('record')}><FileText size={16} />Add record</button><button className="btn btn-primary" onClick={() => setModal('reminder')}><Plus size={16} />New reminder</button></div>
      </PageHead>
      <div className="section space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs value={tab} onChange={setTab} tabs={[['reminders', 'Reminders'], ['medicine', 'Medicines'], ['appointments', 'Appointments'], ['records', 'Medical history']]} />
          <select aria-label="Filter by pet" className="input !w-auto" value={petF} onChange={(e) => setPetF(e.target.value)}><option value="all">All pets</option>{pets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>

        {tab === 'reminders' && (
          <>
            <div className="flex flex-wrap gap-2">
              {[['all', 'All'], ['upcoming', 'Upcoming'], ['today', 'Due today'], ['completed', 'Completed']].map(([k, l]) => <button key={k} onClick={() => setStatusF(k)} aria-pressed={statusF === k} className={`chip !px-4 !py-2 ${statusF === k ? 'bg-forest text-white' : 'bg-white text-navy shadow-card'}`}>{l}</button>)}
              <span className="mx-1 w-px bg-navy/15" />
              {[['all', 'Any type'], ...Object.entries(TYPES).map(([k, [l]]) => [k, l])].map(([k, l]) => <button key={k} onClick={() => setTypeF(k)} aria-pressed={typeF === k} className={`chip !px-4 !py-2 ${typeF === k ? 'bg-navy text-white' : 'bg-white text-navy shadow-card'}`}>{l}</button>)}
            </div>
            {list.length ? (
              <ul className="space-y-3">{list.map((r) => { const Icon = TYPES[r.type][1]; return (
                <li key={r.id} className={`card flex flex-wrap items-center gap-4 p-4 ${r.done ? 'opacity-65' : ''}`}>
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint text-forest"><Icon size={20} /></span>
                  <div className="mr-auto min-w-[180px]"><p className={`font-semibold ${r.done ? 'line-through' : ''}`}>{r.title}</p><p className="text-sm text-navy/65">{name(r.petId)} · {r.date} at {r.time}{r.notes && ` · ${r.notes}`}</p></div>
                  <StatusChip status={r.st} />
                  <button className="btn btn-outline !min-h-[40px] !px-3" onClick={() => { api.updateReminder(r.id, { done: !r.done }); toast(r.done ? 'Marked as not done' : 'Marked complete') }} aria-label={r.done ? 'Undo complete' : 'Mark complete'}>{r.done ? <Undo2 size={16} /> : <Check size={16} />}</button>
                  <button className="btn btn-outline !min-h-[40px] !px-3 text-alert" onClick={() => { api.deleteReminder(r.id); toast('Reminder deleted') }} aria-label="Delete reminder"><Trash2 size={16} /></button>
                </li>) })}</ul>
            ) : <Empty icon={Calendar} title="No reminders match" text="Try a different filter, or add a new reminder." action={<button className="btn btn-primary" onClick={() => setModal('reminder')}>New reminder</button>} />}
          </>
        )}

        {tab === 'medicine' && (meds.length ? <div className="grid gap-4 sm:grid-cols-2">{meds.map((m) => <div key={m.id} className="card p-5"><Pill className="text-forest" /><h3 className="mt-2 text-lg font-semibold">{m.title}</h3><p className="text-sm text-navy/65">{name(m.petId)} · next {m.date} {m.time}</p><p className="mt-2 rounded-xl bg-cream p-3 text-sm">Dosage notes: {m.notes || 'None'}</p></div>)}</div> : <Empty icon={Pill} title="No medicines scheduled" text="Add a medicine reminder with dosage notes." />)}

        {tab === 'appointments' && (appts.length ? <ol className="grid gap-4 sm:grid-cols-2">{appts.map((a) => { const d = new Date(a.date + 'T00:00'); return <li key={a.id} className="card flex gap-4 p-5"><div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-forest text-center text-white"><div><p className="text-xs uppercase">{d.toLocaleString([], { month: 'short' })}</p><p className="text-2xl font-bold leading-none">{d.getDate()}</p></div></div><div><h3 className="font-semibold">{a.title}</h3><p className="text-sm text-navy/65">{name(a.petId)} · {a.time}</p><p className="text-sm text-navy/65">{a.notes}</p></div></li> })}</ol> : <Empty icon={Calendar} title="No upcoming appointments" text="Add a vet appointment reminder." />)}

        {tab === 'records' && (records.length ? <ul className="space-y-3">{records.map((r) => <li key={r.id} className="card flex flex-wrap items-start gap-4 p-5"><div className="mr-auto"><p className="text-xs font-bold uppercase tracking-wide text-forest">{name(r.petId)} · {r.date}</p><h3 className="text-lg font-semibold">{r.title}</h3><p className="mt-1 text-sm text-navy/75">{r.note || 'No notes.'}</p>{r.doc && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold"><Paperclip size={13} />{r.doc}</p>}</div><button className="btn btn-outline !min-h-[40px] !px-3 text-alert" aria-label="Delete record" onClick={() => api.deleteRecord(r.id)}><Trash2 size={16} /></button></li>)}</ul> : <Empty icon={FileText} title="No records yet" text="Add vet notes and documents to build a medical history." action={<button className="btn btn-primary" onClick={() => setModal('record')}>Add record</button>} />)}
      </div>
      {modal === 'reminder' && <ReminderForm pets={pets} defaultPet={petF !== 'all' ? petF : undefined} onClose={() => setModal(null)} />}
      {modal === 'record' && <RecordForm pets={pets} defaultPet={petF !== 'all' ? petF : undefined} onClose={() => setModal(null)} />}
    </>
  )
}
