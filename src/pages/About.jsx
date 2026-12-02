import { Eye, Heart, ShieldCheck, Target } from 'lucide-react'
import { PageHead } from '../components/ui'

export default function About() {
  const vals = [[Target, 'Mission', 'Give every pet owner a simple, trustworthy place to manage safety, location awareness and everyday care.'], [Eye, 'Vision', 'A world where no pet is lost for long, no vaccine is missed and every emergency starts with the right information.'], [Heart, 'Purpose', 'Peace of mind. We design for calm, clarity and the moments when worry is highest.'], [ShieldCheck, 'Trust', 'We protect owner details, medical records and exact locations — and we never overstate what the technology can do.']]
  return (
    <>
      <PageHead eyebrow="About us" title="Pet safety, made calm and clear." text="PETSAFE is a connected pet-care experience for dogs, cats, birds, rabbits, fish and other domestic pets." />
      <section className="section grid gap-5 sm:grid-cols-2">
        {vals.map(([I, t, d]) => <div key={t} className="card p-7"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><I /></span><h2 className="mt-4 text-2xl font-semibold">{t}</h2><p className="mt-2 text-navy/75">{d}</p></div>)}
      </section>
      <section className="section mt-10">
        <div className="rounded-[2rem] bg-mint p-8 sm:p-12">
          <h2 className="text-3xl font-semibold">What this demo is — and isn’t</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div><h3 className="font-semibold text-forest-dark">Works in the demo</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-navy/80"><li>Navigation, forms and filters</li><li>Pet profiles, zones, reminders and reports (saved in your browser)</li><li>Simulated movement, zone alerts and SOS delivery</li></ul></div>
            <div><h3 className="font-semibold text-forest-dark">Needs real services</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-navy/80"><li>GPS tracker hardware and a tracker API</li><li>Backend, database and authentication</li><li>Push/SMS notification providers and a map provider</li></ul></div>
          </div>
        </div>
      </section>
    </>
  )
}
