// Eigene SVG-Zeichnungen: Eier, Figuren, Symbole und Hintergründe.
import { TYPES } from './data.js';
import { INK, Sparkle } from './creature.jsx';

export { Creature, Sparkle } from './creature.jsx';

// Ei: Farbe und Symbol zeigen den Typ, das Muster die Seltenheit.
export function Egg({ type, rarity, className = '' }) {
  const t = TYPES[type];
  return (
    <svg viewBox="0 0 100 120" className={className} preserveAspectRatio="xMidYMid meet">
      <path d="M50 6C76 6 92 48 92 74c0 25-19 40-42 40S8 99 8 74C8 48 24 6 50 6Z" fill={rarity === 'legendaer' ? '#ffe27a' : '#fff8e7'} stroke={INK} strokeWidth="4" />
      {rarity === 'haeufig' && <g fill={t.color}><circle cx="34" cy="50" r="10" /><circle cx="66" cy="74" r="13" /><circle cx="36" cy="90" r="8" /></g>}
      {rarity === 'ungewoehnlich' && <path d="m11 62 13-12 13 12 13-12 13 12 13-12 13 12v18l-13-12-13 12-13-12-13 12-13-12-13 12Z" fill={t.color} />}
      {rarity === 'selten' && <g fill={t.color}><path d="M15 48q35 16 70 0l4 12q-39 18-78 0ZM10 82q40 18 80 0l-4 14q-36 17-72 0Z" /></g>}
      {rarity === 'legendaer' && <path d="m50 32 9 21 23 2-17 15 5 23-20-12-20 12 5-23-17-15 23-2Z" fill={t.color} stroke={t.dark} strokeWidth="3" />}
      <ellipse cx="32" cy="34" rx="7" ry="13" fill="#fff" opacity=".8" transform="rotate(25 32 34)" />
      <circle cx="50" cy="66" r="21" fill="#fff" stroke={t.dark} strokeWidth="3.5" />
      <text x="50" y="67" textAnchor="middle" dominantBaseline="central" fontSize="25">{t.icon}</text>
    </svg>
  );
}

export function Potion({ kind, className = '' }) {
  return (
    <svg viewBox="0 0 60 60" className={className}>
      <rect x="23" y="5" width="14" height="10" rx="3" fill="#b07a4a" stroke={INK} strokeWidth="2.5" />
      <path d="M25 15v10C14 29 10 36 12 44c2 8 9 12 18 12s16-4 18-12c2-8-2-15-13-19V15Z" fill={kind === 'super' ? '#c77dff' : '#ff7aa2'} stroke={INK} strokeWidth="3" />
      <circle cx="22" cy="38" r="4" fill="#fff" opacity=".7" />
      {kind === 'super' && <Sparkle x={36} y={40} s={0.8} />}
    </svg>
  );
}

export function Avatar({ kind, className = '' }) {
  const girl = kind === 'maedchen';
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="48" fill={girl ? '#ffd9e8' : '#d6ecff'} />
      {girl && <path d="M20 52C14 20 40 12 50 14s36 6 30 38l6 30H14Z" fill="#8a4b2a" />}
      <path d="M22 100c2-20 14-26 28-26s26 6 28 26Z" fill={girl ? '#e8548f' : '#2f7dd1'} />
      <circle cx="50" cy="50" r="24" fill="#ffd3ae" />
      <path d={girl ? 'M26 46c2-20 18-24 24-22 14-2 24 8 24 22-14-2-24-8-28-14-4 8-10 12-20 14Z' : 'M25 44c-2-18 14-24 28-22 14 0 24 8 22 22-8-8-12-10-18-8-10-6-20 0-32 8Z'} fill={girl ? '#8a4b2a' : '#3d2b1f'} />
      <g fill={INK}><circle cx="41" cy="52" r="3.5" /><circle cx="59" cy="52" r="3.5" /></g>
      <path d="M41 62q9 8 18 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Professor({ className = '' }) {
  return (
    <svg viewBox="0 0 160 180" className={className} role="img" aria-label="Professorin Linde">
      <circle cx="80" cy="42" r="30" fill="#c9ced8" />
      <circle cx="80" cy="16" r="15" fill="#c9ced8" />
      <path d="M22 180c4-58 26-78 58-78s54 20 58 78Z" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M62 106 80 180 98 106Z" fill="#3f8f6b" />
      <circle cx="80" cy="66" r="36" fill="#f2c49b" stroke={INK} strokeWidth="3" />
      <path d="M44 62c0-28 20-38 38-36s34 12 34 36c-18-4-30-14-36-22-6 12-20 20-36 22Z" fill="#c9ced8" />
      <g fill="none" stroke="#7a4fb5" strokeWidth="3.5"><circle cx="66" cy="68" r="11" /><circle cx="94" cy="68" r="11" /><path d="M77 68h6" /></g>
      <g fill={INK}><circle cx="66" cy="68" r="3.5" /><circle cx="94" cy="68" r="3.5" /></g>
      <path d="M66 84q14 12 28 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M122 130c14-20 26-12 24 0-12 10-20 8-24 0Z" fill="#6cc36c" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

export function PickIcon({ hammer = false, className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className}>
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <rect x="28" y="18" width="9" height="44" rx="4" fill="#c98a4b" transform="rotate(35 32 36)" />
        {hammer ? <rect x="20" y="6" width="38" height="22" rx="6" fill="#ff7a59" transform="rotate(35 39 17)" /> : <path d="M10 20C24 2 50 4 60 28 46 18 30 16 10 20Z" fill="#9fc3d8" />}
      </g>
    </svg>
  );
}

export function Cave({ type, done, className = '' }) {
  const t = TYPES[type];
  return (
    <svg viewBox="0 0 120 84" className={className}>
      <path d="M2 82C6 40 26 6 60 6s54 34 58 76Z" fill={t.dark} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M16 66q6-30 24-44M98 52q-6-18-18-28" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 82c0-30 14-48 34-48s34 18 34 48Z" fill={done ? '#8d8798' : '#2b1d3d'} stroke={INK} strokeWidth="3.5" />
      <circle cx="60" cy="58" r="19" fill="#fff" stroke={INK} strokeWidth="3" />
      <text x="60" y="59" textAnchor="middle" dominantBaseline="central" fontSize="23">{done ? '✅' : t.icon}</text>
      {!done && <><Sparkle x={18} y={22} s={0.7} /><Sparkle x={104} y={18} s={0.5} delay={0.5} /></>}
    </svg>
  );
}

// Landschaft hinter allen Seiten, beim Graben eine Höhle.
export function Scene({ cave = false }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cave ? '#3a2466' : '#62c6ff'} />
          <stop offset="1" stopColor={cave ? '#8a4f7d' : '#d9f6ff'} />
        </linearGradient>
      </defs>
      <rect width="400" height="700" fill="url(#himmel)" />
      {cave ? (
        <g fill="#2a1a4a">
          <path d="M0 0h400v40l-30 70-22-60-34 40-30-52-40 66-30-58-44 44-32-54-38 70-26-58-22 30L0 40Z" />
          <path d="M0 700V590l50 40 40-70 50 80 70-50 60 60 60-90 70 60v80Z" />
          <Sparkle x={40} y={200} /><Sparkle x={360} y={300} delay={0.4} /><Sparkle x={30} y={480} s={0.7} delay={0.7} /><Sparkle x={370} y={530} s={0.8} delay={0.2} />
        </g>
      ) : (
        <>
          <circle cx="335" cy="90" r="38" fill="#ffe45c" stroke="#ffcb2e" strokeWidth="8" />
          <g fill="#fff" className="drift"><path d="M40 150q4-30 34-24 16-30 46-6 30-4 26 30Z" /><path d="M230 260q4-22 26-18 14-22 36-4 24-2 20 22Z" opacity=".8" /></g>
          <path d="M0 560q90-100 200-20 100-80 200 0v160H0Z" fill="#8fdc6a" />
          <path d="M0 620q110-60 220 0 90-50 180-10v90H0Z" fill="#5cbf55" />
          {[[40, 650], [110, 675], [300, 660], [360, 640], [210, 690]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle r="7" fill="#fff" /><circle r="3" fill="#ffcb2e" /></g>)}
        </>
      )}
    </svg>
  );
}

export const Confetti = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
    {Array.from({ length: 40 }, (_, i) => (
      <span key={i} className="confetti" style={{ left: `${(i * 37) % 100}%`, background: ['#ff5d8f', '#ffd23f', '#4ac8ff', '#7ddc5a', '#b77bff'][i % 5], animationDelay: `${(i % 10) * 0.08}s` }} />
    ))}
  </div>
);
