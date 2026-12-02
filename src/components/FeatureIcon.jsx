import { MapPin, ShieldCheck, Megaphone, HeartPulse, Siren, PawPrint } from 'lucide-react'
const M = { MapPin, ShieldCheck, Megaphone, HeartPulse, Siren, PawPrint }
export default function FeatureIcon({ name, size = 22 }) {
  const I = M[name] || PawPrint
  return <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><I size={size} /></span>
}
