import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, MapPin, Megaphone, Search, Send } from 'lucide-react'
import { useStore, timeAgo } from '../store'
import { SPECIES } from '../data'
import { Empty, Field, Modal, PageHead, PetAvatar, StatusChip, Tabs, DemoNote } from '../components/ui'

function ReportForm({ kind, onClose }) {
  const { state, api, toast } = useStore()
  const mine = state.pets.filter((p) => !p.archived)
  const [f, setF] = useState({ kind, name: '', species: 'dog', breed: '', colour: '', desc: '', area: '', when: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16), photo: '' })
  const [err, setErr] = useState({})
  const fillFrom = (id) => { const p = mine.find((x) => x.id === id); if (p) setF({ ...f, name: p.name, species: p.species, breed: p.breed, desc: [p.notes, p.idTag].filter(Boolean).join(' · '), photo: p.photo }) }
  const onPhoto = (e) => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 1_500_000) return setErr({ ...err, photo: 'Image must be under 1.5 MB.' }); const r = new FileReader(); r.onload = () => setF((x) => ({ ...x, photo: r.result })); r.readAsDataURL(file) }
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (kind === 'missing' && !f.name.trim()) er.name = 'Enter your pet’s name.'
    if (!f.desc.trim()) er.desc = 'Describe the pet so others can recognise them.'
    if (!f.area.trim()) er.area = 'Add the last-seen area (a street or landmark — not your home address).'
    setErr(er)
    if (Object.keys(er).length) return
    api.addLost({ ...f, name: f.name.trim() || 'Unknown', seenAt: new Date(f.when).getTime() })
    api.alert(kind === 'missing' ? `Your missing-pet report for ${f.name} is published (demo)` : 'Your found-pet report is published (demo)', 'lost')
    toast('Report published (demo)'); onClose()
  }
  return (
    <Modal title={kind === 'missing' ? 'Report a missing pet' : 'Report a found pet'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        {kind === 'missing' && mine.length > 0 && <div className="sm:col-span-2"><Field label="Fill from my pets"><select className="input" defaultValue="" onChange={(e) => fillFrom(e.target.value)}><option value="">Choose…</option>{mine.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field></div>}
        {kind === 'missing' && <Field label="Pet name" error={err.name}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>}
        <Field label="Species"><select className="input" value={f.species} onChange={(e) => setF({ ...f, species: e.target.value })}>{Object.entries(SPECIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
        <Field label="Breed / type"><input className="input" value={f.breed} onChange={(e) => setF({ ...f, breed: e.target.value })} /></Field>
        <Field label="Colour / markings"><input className="input" value={f.colour} onChange={(e) => setF({ ...f, colour: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Description" error={err.desc}><textarea rows={3} className="input" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></Field></div>
        <Field label={kind === 'missing' ? 'Last seen — area' : 'Found — area'} error={err.area}><input className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></Field>
        <Field label="Date & time"><input type="datetime-local" className="input" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value })} /></Field>
        <div className="flex items-center gap-3 sm:col-span-2"><label className="btn btn-outline cursor-pointer"><Camera size={16} />Add photo<input type="file" accept="image/*" className="sr-only" onChange={onPhoto} /></label>{f.photo && <img src={f.photo} alt="Preview" className="h-12 w-12 rounded-xl object-cover" />}{err.photo && <span role="alert" className="text-xs font-semibold text-alert">{err.photo}</span>}</div>
        <div className="sm:col-span-2"><DemoNote>Only an approximate area is shown publicly. Your phone and email stay private — people contact you through PETSAFE.</DemoNote></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className="btn btn-outline">Cancel</button><button className="btn btn-primary">Publish report</button></div>
      </form>
    </Modal>
  )
}

function ContactModal({ report, onClose }) {
  const { toast } = useStore()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  return (
    <Modal title={report.kind === 'missing' ? `I may have seen ${report.name}` : 'This might be my pet'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); if (msg.trim().length < 10) return setErr('Please write at least a short sentence.'); toast('Message relayed (simulated)'); onClose() }} className="space-y-4" noValidate>
        <DemoNote>Messages are relayed through PETSAFE so the reporter’s contact details stay private. Simulated in this demo.</DemoNote>
        <Field label="Your message" error={err}><textarea rows={4} className="input" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Where and when did you see them?" /></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary"><Send size={16} />Send safely</button></div>
      </form>
    </Modal>
  )
}

export default function LostFound() {
  const { state, api, toast } = useStore()
  const [tab, setTab] = useState('missing')
  const [q, setQ] = useState('')
  const [sp, setSp] = useState('all')
  const [st, setSt] = useState('all')
  const [form, setForm] = useState(null)
  const [contact, setContact] = useState(null)
  const needLogin = (kind) => (state.user ? setForm(kind) : toast('Log in (demo) to publish a report', 'err'))

  const items = state.lost.filter((l) => l.kind === tab && (sp === 'all' || l.species === sp) && (st === 'all' || l.status === st) &&
    (!q.trim() || [l.name, l.breed, l.colour, l.desc, l.area].join(' ').toLowerCase().includes(q.toLowerCase())))

  return (
    <>
      <PageHead eyebrow="Lost & found" title="Bring them home faster" text="Browse nearby reports, publish a missing-pet alert or tell an owner you’ve found their pet.">
        <div className="flex flex-wrap gap-2"><button className="btn btn-sos" onClick={() => needLogin('missing')}><Megaphone size={16} />Report missing pet</button><button className="btn btn-primary" onClick={() => needLogin('found')}>Report found pet</button></div>
      </PageHead>
      <div className="section space-y-5">
        <DemoNote>Reports shown are sample data. Exact live locations are never exposed publicly; only an approximate area is shown.{!state.user && <> <Link className="underline" to="/login">Log in</Link> to publish a report.</>}</DemoNote>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={tab} onChange={setTab} tabs={[['missing', 'Missing pets'], ['found', 'Found pets']]} />
          <div className="relative min-w-[200px] flex-1"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/50" /><input className="input !pl-10" placeholder="Search name, breed, area…" aria-label="Search reports" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select aria-label="Species" className="input !w-auto" value={sp} onChange={(e) => setSp(e.target.value)}><option value="all">All species</option>{Object.entries(SPECIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          <select aria-label="Status" className="input !w-auto" value={st} onChange={(e) => setSt(e.target.value)}><option value="all">Any status</option><option value="open">Open</option><option value="reunited">Reunited</option><option value="closed">Closed</option></select>
        </div>
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((l) => (
              <article key={l.id} className="card flex flex-col p-5">
                <div className="flex items-start gap-3"><PetAvatar pet={l} size={64} /><div className="min-w-0 flex-1"><h3 className="truncate text-xl font-semibold">{l.name}</h3><p className="text-sm text-navy/65">{SPECIES[l.species]?.label}{l.breed && ` · ${l.breed}`}</p></div><StatusChip status={l.status} /></div>
                <p className="mt-3 text-sm text-navy/80">{l.desc}</p>
                {l.colour && <p className="mt-1 text-xs text-navy/60">Colour: {l.colour}</p>}
                <p className="mt-3 flex items-center gap-1.5 text-sm"><MapPin size={15} className="text-forest" />{l.area} · {timeAgo(l.seenAt)}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {l.status === 'open' && !l.mine && <button className="btn btn-primary !min-h-[40px] flex-1 text-xs" onClick={() => setContact(l)}>{l.kind === 'missing' ? 'I’ve seen this pet' : 'This is my pet'}</button>}
                  {l.mine && l.status === 'open' && <><button className="btn btn-primary !min-h-[40px] flex-1 text-xs" onClick={() => { api.updateLost(l.id, { status: 'reunited' }); toast('Marked as reunited 🎉') }}>Mark reunited</button><button className="btn btn-outline !min-h-[40px] text-xs" onClick={() => api.updateLost(l.id, { status: 'closed' })}>Close</button></>}
                  {l.mine && <span className="chip bg-mint text-forest-dark">Your report</span>}
                </div>
              </article>
            ))}
          </div>
        ) : <Empty icon={Search} title="No reports match" text="Try clearing filters, or publish a new report." />}
      </div>
      {form && <ReportForm kind={form} onClose={() => setForm(null)} />}
      {contact && <ContactModal report={contact} onClose={() => setContact(null)} />}
    </>
  )
}
