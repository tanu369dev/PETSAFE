import { Link } from 'react-router-dom'
import { ArrowRight, Lock, ShieldAlert, Smartphone } from 'lucide-react'
import { FEATURES, SPECIES } from '../data'
import FeatureIcon from '../components/FeatureIcon'
import MapView from '../components/MapView'
import { useStore } from '../store'

export default function Home() {
  const { state } = useStore()
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-mint/70 to-cream" />
        <div className="section grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div className="rise">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-forest shadow-card">🐾 Smart pet safety & care</p>
            <h1 className="text-5xl font-semibold leading-[1.05] text-navy sm:text-6xl">Their Safety.<br /><span className="text-forest">Your Peace of Mind.</span></h1>
            <p className="mt-5 max-w-lg text-lg text-navy/75">One place to manage pet safety, location awareness and care reminders — for dogs, cats, birds, rabbits, fish and every other pet you love.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="btn btn-primary">Try the demo <ArrowRight size={16} /></Link>
              <Link to="/features" className="btn btn-outline">See all features</Link>
            </div>
            <p className="mt-5 text-xs text-navy/60">Demo build with sample data. Live tracking requires compatible GPS hardware.</p>
          </div>
          <div className="rise relative" style={{ animationDelay: '.15s' }}>
            <MapView pets={state.pets} positions={state.positions} zones={state.zones.filter((z) => z.petId === 'p1')} selectedId="p1" className="shadow-card" />
            <div className="absolute -bottom-5 left-4 right-4 flex items-center justify-between rounded-2xl bg-white p-4 shadow-card sm:left-auto sm:right-6 sm:w-72">
              <div><p className="text-xs font-bold uppercase tracking-wide text-forest">Milo · Dog</p><p className="text-sm font-semibold">Inside “Home garden”</p><p className="text-xs text-navy/60">Sample data · updated 2 min ago</p></div>
              <span className="text-3xl">🐕</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-16">
        <div className="mb-8 max-w-xl"><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-forest">Six core features</p><h2 className="text-3xl font-semibold sm:text-4xl">Everything you need to keep them safe</h2></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Link key={f.id} to={f.to} className="card rise group p-6 transition hover:-translate-y-1" style={{ animationDelay: `${i * 60}ms` }}>
              <FeatureIcon name={f.icon} />
              <h3 className="mt-4 text-xl font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-navy/70">{f.text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-forest">Explore <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section pt-20">
        <div className="rounded-[2rem] bg-forest px-6 py-12 text-white sm:px-12">
          <h2 className="max-w-lg text-3xl font-semibold sm:text-4xl">Built for every kind of pet</h2>
          <p className="mt-2 max-w-xl text-white/80">Profiles adapt to your pet: microchips for dogs and cats, leg rings for birds, housing for rabbits, tank details for fish.</p>
          <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Object.values(SPECIES).map((s) => <div key={s.label} className="rounded-2xl bg-white/10 py-5 text-center"><div className="text-3xl">{s.emoji}</div><p className="mt-1 text-sm font-semibold">{s.label}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section pt-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[[Lock, 'Privacy first', 'Owner contact details, medical records and exact live locations stay private. Found-pet contact is relayed safely.'], [ShieldAlert, 'No false promises', 'We label simulated GPS and alerts clearly. Real emergency delivery needs configured providers.'], [Smartphone, 'Easy for everyone', 'Large buttons, clear status labels and a layout that works on phones, tablets and desktops.']].map(([I, t, d]) => (
            <div key={t} className="card p-6"><I className="text-forest" /><h3 className="mt-3 text-lg font-semibold">{t}</h3><p className="mt-1 text-sm text-navy/70">{d}</p></div>
          ))}
        </div>
        <div className="mt-12 rounded-[2rem] bg-navy p-8 text-center text-white sm:p-12">
          <h2 className="text-3xl font-semibold">Ready to meet Milo, Luna, Kiwi and Biscuit?</h2>
          <p className="mx-auto mt-2 max-w-md text-white/75">Explore the full demo dashboard with sample pets — no account details needed.</p>
          <Link to="/login" className="btn mt-6 bg-mint text-forest-dark hover:bg-white">Open the demo dashboard</Link>
        </div>
      </section>
    </>
  )
}
