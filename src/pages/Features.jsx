import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { FEATURES } from '../data'
import FeatureIcon from '../components/FeatureIcon'
import { PageHead, DemoNote } from '../components/ui'

const DETAILS = {
  tracking: ['Map showing current or last-known position', 'Clear state: live, stale or unavailable', 'Location history with timestamps', 'Device and battery status when supported', 'Explains when GPS hardware is required'],
  zones: ['Safe area around home, garden or anywhere', 'Geofence shown on the map', 'Alerts on enter and exit', 'Add, edit, pause or delete zones', 'Alert history and zone status'],
  lost: ['Missing report with photo and description', 'Last-seen place, date and time', 'Browse nearby reports', 'Found-pet reports with safe, relayed contact', 'Status: open, reunited or closed'],
  health: ['Medical history and vet notes', 'Vaccination dates and next-due reminders', 'Medicine schedules and dosage notes', 'Vet appointment calendar', 'Attach relevant documents'],
  sos: ['Prominent SOS action', 'Contact selected emergency contacts', 'Shares pet details and last-known location', 'Nearby veterinary services', 'Confirmation step and delivery status'],
  profile: ['More than one pet per account', 'Photo, name, species, breed, age, gender', 'Identification and special notes', 'Medical information and care preferences', 'Edit or archive; fields adapt to pet type'],
}

export default function Features() {
  return (
    <>
      <PageHead eyebrow="Features" title="Six ways PETSAFE looks after them" text="Each feature works in the demo with sample data — open any card to try it." />
      <section className="section space-y-6">
        <DemoNote>Tracking, alerts and SOS are simulated in this demo. Live versions need GPS hardware, a backend and notification providers.</DemoNote>
        {FEATURES.map((f, i) => (
          <article key={f.id} className="card grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_1.2fr]">
            <div>
              <FeatureIcon name={f.icon} />
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-forest">0{i + 1}</p>
              <h2 className="text-3xl font-semibold">{f.title}</h2>
              <p className="mt-2 text-navy/70">{f.text}</p>
              <Link to={f.to} className="btn btn-primary mt-5">Try it</Link>
            </div>
            <ul className="space-y-2.5 self-center">{DETAILS[f.id].map((d) => <li key={d} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-forest" />{d}</li>)}</ul>
          </article>
        ))}
      </section>
    </>
  )
}
