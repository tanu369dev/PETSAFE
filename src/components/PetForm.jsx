import { useState } from 'react'
import { Camera } from 'lucide-react'
import { Modal, Field, PetAvatar } from './ui'
import { SPECIES } from '../data'
import { useStore } from '../store'

export default function PetForm({ pet, onClose }) {
  const { api, toast } = useStore()
  const [f, setF] = useState(() => pet || { name: '', species: 'dog', breed: '', age: '', gender: 'Unknown', photo: '', idTag: '', medical: '', notes: '', extra: {}, hasTracker: false, battery: null })
  const [err, setErr] = useState({})
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))

  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1_500_000) return setErr((x) => ({ ...x, photo: 'Please choose an image under 1.5 MB.' }))
    const r = new FileReader()
    r.onload = () => set('photo', r.result)
    r.readAsDataURL(file)
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!f.name.trim()) er.name = 'Please give your pet a name.'
    if (!f.age.trim()) er.age = 'Add an age, e.g. “3 years”.'
    setErr(er)
    if (Object.keys(er).length) return
    if (pet) { api.updatePet(f); toast(`${f.name} updated`) } else { api.addPet(f); toast(`${f.name} added to your pets`) }
    onClose()
  }

  return (
    <Modal title={pet ? `Edit ${pet.name}` : 'Add a pet'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="flex items-center gap-4 sm:col-span-2">
          <PetAvatar pet={f} size={72} />
          <div>
            <label className="btn btn-outline cursor-pointer"><Camera size={16} />Upload photo<input type="file" accept="image/*" className="sr-only" onChange={onPhoto} /></label>
            {err.photo && <p role="alert" className="mt-1 text-xs font-semibold text-alert">{err.photo}</p>}
          </div>
        </div>
        <Field label="Name" error={err.name}><input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="Species"><select className="input" value={f.species} onChange={(e) => setF((x) => ({ ...x, species: e.target.value, extra: {} }))}>{Object.entries(SPECIES).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}</select></Field>
        <Field label="Breed / type"><input className="input" value={f.breed} onChange={(e) => set('breed', e.target.value)} /></Field>
        <Field label="Age" error={err.age}><input className="input" placeholder="3 years" value={f.age} onChange={(e) => set('age', e.target.value)} /></Field>
        <Field label="Gender"><select className="input" value={f.gender} onChange={(e) => set('gender', e.target.value)}>{['Female', 'Male', 'Unknown'].map((g) => <option key={g}>{g}</option>)}</select></Field>
        <Field label="Identification (tag / chip / ring)"><input className="input" value={f.idTag} onChange={(e) => set('idTag', e.target.value)} /></Field>
        {SPECIES[f.species].extra.map(([k, l]) => (
          <Field key={k} label={l}><input className="input" value={f.extra?.[k] || ''} onChange={(e) => setF((x) => ({ ...x, extra: { ...x.extra, [k]: e.target.value } }))} /></Field>
        ))}
        <div className="sm:col-span-2"><Field label="Medical information"><textarea rows={2} className="input" value={f.medical} onChange={(e) => set('medical', e.target.value)} /></Field></div>
        <div className="sm:col-span-2"><Field label="Care preferences & special notes"><textarea rows={2} className="input" value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field></div>
        <label className="flex items-start gap-3 rounded-2xl bg-mint/60 p-3 text-sm sm:col-span-2">
          <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#1E5A3C]" checked={f.hasTracker} onChange={(e) => setF((x) => ({ ...x, hasTracker: e.target.checked, battery: e.target.checked ? 90 : null }))} />
          <span><strong>Pair a GPS tracker (demo)</strong><br /><span className="text-navy/65">Real tracking requires compatible GPS hardware. In this demo, a tracker simulates a sample location.</span></span>
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={onClose} className="btn btn-outline">Cancel</button><button className="btn btn-primary">{pet ? 'Save changes' : 'Add pet'}</button></div>
      </form>
    </Modal>
  )
}
