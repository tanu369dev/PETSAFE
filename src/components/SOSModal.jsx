import { useEffect, useRef, useState } from 'react'
import { Check, Loader2, MapPin, Phone, Siren } from 'lucide-react'
import { Modal, DemoNote } from './ui'
import { useStore, timeAgo } from '../store'
import { VETS } from '../data'

export default function SOSModal({ onClose, petId }) {
  const { state, api, toast } = useStore()
  const pets = state.pets.filter((p) => !p.archived)
  const [pid, setPid] = useState(petId || pets[0]?.id)
  const [phase, setPhase] = useState('confirm') // confirm | sending
  const [delivery, setDelivery] = useState({})
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const pet = pets.find((p) => p.id === pid)
  const pos = state.positions[pid]
  const chosen = state.contacts.filter((c) => c.selected)

  const send = () => {
    if (!chosen.length) return toast('Select at least one emergency contact.', 'err')
    setPhase('sending')
    const d = Object.fromEntries(chosen.map((c) => [c.id, 'queued']))
    setDelivery(d)
    chosen.forEach((c, i) => {
      timers.current.push(setTimeout(() => setDelivery((x) => ({ ...x, [c.id]: 'sent' })), 900 + i * 500))
      timers.current.push(setTimeout(() => setDelivery((x) => ({ ...x, [c.id]: 'delivered' })), 2200 + i * 500))
    })
    api.alert(`SOS for ${pet?.name || 'pet'} sent to ${chosen.length} contact(s) (simulated)`, 'sos', pid)
  }

  return (
    <Modal title="Emergency SOS" onClose={onClose} wide>
      <DemoNote>Simulated: no real message is sent. A live SOS needs a configured notification provider and backend.</DemoNote>
      {phase === 'confirm' ? (
        <div className="mt-4 space-y-5">
          <div>
            <span className="label">Which pet?</span>
            <div className="flex flex-wrap gap-2">
              {pets.map((p) => <button key={p.id} onClick={() => setPid(p.id)} className={`chip !px-4 !py-2 ${p.id === pid ? 'bg-forest text-white' : 'bg-mint text-forest-dark'}`}>{p.name}</button>)}
            </div>
          </div>
          {pet && (
            <div className="rounded-2xl bg-cream p-4 text-sm">
              <p className="font-semibold">{pet.name} · {pet.breed} · {pet.age}</p>
              <p className="mt-1 text-navy/70">ID: {pet.idTag || '—'}</p>
              <p className="text-navy/70">Medical: {pet.medical || 'None recorded'}</p>
              <p className="mt-2 flex items-center gap-1.5"><MapPin size={15} className="text-forest" />
                {pos && pet.hasTracker ? `Last known (sample) location updated ${timeAgo(pos.ts)}` : 'No tracker paired — no location to share'}</p>
            </div>
          )}
          <div>
            <span className="label">Send to</span>
            <ul className="space-y-1.5">
              {state.contacts.map((c) => (
                <li key={c.id}><label className="flex min-h-[44px] items-center gap-3 rounded-xl border border-navy/10 px-3 py-2">
                  <input type="checkbox" checked={c.selected} onChange={() => api.toggleContact(c.id)} className="h-5 w-5 accent-[#1E5A3C]" />
                  <span className="flex-1 text-sm font-semibold">{c.name}</span><span className="text-xs text-navy/60">{c.phone}</span></label></li>
              ))}
            </ul>
          </div>
          <div>
            <span className="label">Nearby vets (sample list)</span>
            <ul className="space-y-1 text-sm">{VETS.map((v) => <li key={v.name} className="flex items-center justify-between gap-2 rounded-xl bg-mint/60 px-3 py-2"><span><Phone size={13} className="mr-1.5 inline" />{v.name}</span><span className="text-xs text-navy/65">{v.dist} · {v.open}</span></li>)}</ul>
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-navy/10 pt-4">
            <button className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button className="btn btn-sos" onClick={send}><Siren size={16} />Confirm & send alert</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="font-semibold">Delivery status (simulated)</p>
          <ul className="space-y-2">
            {chosen.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl border border-navy/10 px-4 py-3 text-sm">
                <span className="font-semibold">{c.name}</span>
                <span className={`flex items-center gap-1.5 font-semibold ${delivery[c.id] === 'delivered' ? 'text-forest' : 'text-navy/60'}`}>
                  {delivery[c.id] === 'delivered' ? <Check size={16} /> : <Loader2 size={16} className="animate-spin" />}{delivery[c.id]}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
        </div>
      )}
    </Modal>
  )
}
