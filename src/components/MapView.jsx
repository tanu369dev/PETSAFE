import { SPECIES } from '../data'

/** Stylised, SIMULATED map (no real map provider). Coordinates are 0–100 x 0–62. */
export default function MapView({ pets, positions, zones, selectedId, onSelect, trail, className = '' }) {
  const sel = pets.find((p) => p.id === selectedId)
  return (
    <div className={`relative overflow-hidden rounded-3xl ring-1 ring-navy/10 ${className}`}>
      <svg viewBox="0 0 100 62" className="block w-full" role="img" aria-label="Simulated map of the neighbourhood with pet locations and safe zones">
        <rect width="100" height="62" fill="#EAF4E4" />
        <path d="M0 50 C 20 44, 30 58, 52 52 S 85 46, 100 54 L100 62 L0 62Z" fill="#CBE6F2" />
        <path d="M60 0 C 66 10, 56 18, 64 26 S 80 36, 100 34" stroke="#CBE6F2" strokeWidth="3" fill="none" />
        <rect x="62" y="8" width="22" height="22" rx="6" fill="#CFE8C4" /><text x="73" y="19.5" fontSize="2.6" textAnchor="middle" fill="#14412B" opacity=".7">Maple Park</text>
        <rect x="8" y="8" width="16" height="12" rx="3" fill="#E5EFD9" />
        {[[0, 24, 100, 24], [0, 42, 100, 40], [30, 0, 34, 62], [48, 0, 46, 62], [86, 0, 80, 62]].map((l, i) => (
          <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#fff" strokeWidth="1.8" />
        ))}
        {[[12, 30], [20, 30], [58, 44], [70, 46], [14, 14]].map(([x, y], i) => <rect key={i} x={x} y={y} width="6" height="4.5" rx="1" fill="#DCD3BE" />)}
        <text x="50" y="40" fontSize="2.4" textAnchor="middle" fill="#14213D" opacity=".45">Home</text>
        <text x="4" y="23" fontSize="2.2" fill="#14213D" opacity=".4">Elm Avenue</text>

        {zones.map((z) => (
          <g key={z.id} opacity={z.active ? 1 : 0.45}>
            <circle cx={z.x} cy={z.y} r={z.r} fill="#1E5A3C" fillOpacity=".14" stroke="#1E5A3C" strokeWidth=".5" strokeDasharray={z.active ? '0' : '1.5 1'} />
            <text x={z.x} y={z.y - z.r - 1} fontSize="2.3" textAnchor="middle" fill="#14412B" fontWeight="700">{z.name}</text>
          </g>
        ))}

        {trail?.length > 1 && (
          <polyline points={trail.map((t) => `${t.x},${t.y}`).join(' ')} fill="none" stroke="#14213D" strokeWidth=".5" strokeDasharray="1.2 1" />
        )}
        {trail?.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r=".7" fill="#14213D" />)}

        {pets.filter((p) => positions[p.id] && p.hasTracker).map((p) => {
          const pos = positions[p.id]
          const live = Date.now() - pos.ts < 600000
          const active = p.id === selectedId
          return (
            <g key={p.id} transform={`translate(${pos.x} ${pos.y})`} onClick={() => onSelect?.(p.id)} style={{ cursor: 'pointer' }} tabIndex={0} role="button" aria-label={`${p.name}, ${live ? 'live' : 'last known'} sample location`}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect?.(p.id)}>
              {live && <circle r="3" fill="#2E7A55" opacity=".5" style={{ transformOrigin: 'center', transformBox: 'fill-box', animation: 'pulse-ring 2s ease-out infinite' }} />}
              <circle r={active ? 3.8 : 3.1} fill="#fff" stroke={live ? '#1E5A3C' : '#B45309'} strokeWidth={active ? 1 : .7} />
              <text y="1.3" fontSize="3.6" textAnchor="middle">{SPECIES[p.species]?.emoji}</text>
              {active && <text y="-5" fontSize="2.6" textAnchor="middle" fontWeight="700" fill="#14213D">{p.name}</text>}
            </g>
          )
        })}
      </svg>
      <span className="absolute left-3 top-3 rounded-full bg-navy px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">Simulated map · sample data</span>
      {sel && !sel.hasTracker && <span className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 p-3 text-xs">{sel.name} has no GPS tracker paired.</span>}
    </div>
  )
}
