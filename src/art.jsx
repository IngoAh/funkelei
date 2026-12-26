// Sämtliche Grafiken sind eigene SVG-Zeichnungen: kein Bild muss nachgeladen werden.
import { TYPES, byId } from './data.js';

const INK = '#2b2a3a';
const BODY = {
  rund: <ellipse cx="60" cy="72" rx="34" ry="32" />,
  tropfen: <path d="M60 30C72 48 94 60 94 78c0 17-15 27-34 27S26 95 26 78c0-18 22-30 34-48Z" />,
  breit: <ellipse cx="60" cy="78" rx="44" ry="27" />,
  hoch: <rect x="34" y="36" width="52" height="68" rx="26" />,
};
const TOP_Y = { rund: 40, tropfen: 34, breit: 51, hoch: 36 };

// Kopfschmuck, gezeichnet rund um den Punkt (0,0) = Scheitel.
function Top({ kind, c, d }) {
  const p = { fill: d, stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' };
  switch (kind) {
    case 'blatt': return <g {...p}><path d="M0 4C-4-14-22-18-30-10-20 4-8 6 0 4Z" /><path d="M0 4C4-20 22-24 30-16 22 2 8 6 0 4Z" /></g>;
    case 'flamme': return <g><path {...p} d="M-14 6C-22-10-6-14-6-30 6-20 4-12 10-10c0-6 4-10 8-12 0 14 8 20-4 30Z" /><path fill="#ffd23f" d="M-4 4c-6-8 2-12 3-18 4 6 10 10 4 18Z" /></g>;
    case 'flosse': return <path {...p} d="M-18 8C-12-22 8-26 22-22 12-12 14-2 18 8Z" />;
    case 'buschel': return <path {...p} d="M-12 6-20-18-6-6 0-26 6-6 20-18 12 6Z" />;
    case 'ohren': return <g {...p}><path d="M-28 16-34-18-8 2Z" /><path d="M28 16 34-18 8 2Z" /></g>;
    case 'fuehler': return <g {...p} fill="none"><path d="M-10 6Q-14-18-26-20M10 6Q14-18 26-20" /><circle cx="-26" cy="-20" r="5" fill={c} /><circle cx="26" cy="-20" r="5" fill={c} /></g>;
    case 'zacken': return <path {...p} d="M-6 6-18-10-6-10-12-28 16-6 4-6 14 6Z" />;
    case 'horn': return <g {...p}><path d="M-9 6 0-26 9 6Z" fill="#fff3d6" /></g>;
    case 'fels': return <path {...p} d="M-26 12-20-6-8-2-2-18 14-10 18 0 28 10Z" />;
    case 'kristall': return <g {...p}><path d="M-20 10-26-8-16-18-10 8Z" /><path d="M-8 6 0-28 10 6Z" fill={c} /><path d="M10 8 18-16 26-6 20 10Z" /></g>;
    case 'feder': return <g {...p}><path d="M-2 6C-16-8-14-24-6-30 2-18 4-6-2 6Z" /><path d="M2 6C10-12 20-18 28-16 24-4 14 4 2 6Z" /></g>;
    default: return <path {...p} fill="#ffd23f" d="m0-28 6 12 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2Z" />;
  }
}

export const Sparkle = ({ x, y, s = 1, delay = 0 }) => (
  <path className="twinkle" style={{ animationDelay: `${delay}s` }} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff6a8" stroke="#e0a100" strokeWidth="1" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" />
);

export function Creature({ id, glitter = false, hidden = false, className = '' }) {
  const s = byId(id);
  const t = TYPES[s.type];
  const scale = [0.82, 0.94, 1.05][s.stage - 1];
  const top = TOP_Y[s.shape];
  const eyeY = s.shape === 'breit' ? 72 : s.shape === 'hoch' ? 62 : 68;
  const big = s.stage === 1;
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={hidden ? 'Unbekanntes Wesen' : s.name}>
      <ellipse cx="60" cy="108" rx={34 * scale} ry="5" fill="#000" opacity=".15" />
      <g transform={`translate(60 106) scale(${scale}) translate(-60 -106)`} style={{ filter: hidden ? 'brightness(0) opacity(.45)' : glitter ? 'hue-rotate(150deg) saturate(1.25)' : 'none' }}>
        {(s.wings || (s.stage === 3 && s.id % 2 === 0)) && (
          <g fill={t.color} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
            <path d="M36 66 4 40 10 62 2 66 14 76 8 86 36 86Z" />
            <path d="M84 66 116 40 110 62 118 66 106 76 112 86 84 86Z" />
          </g>
        )}
        {s.stage > 1 && <path d="M86 92Q114 96 108 66" fill="none" stroke={t.dark} strokeWidth="9" strokeLinecap="round" />}
        <g fill={t.dark} stroke={INK} strokeWidth="2.5">
          <ellipse cx="44" cy="103" rx="11" ry="6" />
          <ellipse cx="76" cy="103" rx="11" ry="6" />
        </g>
        <g transform={`translate(60 ${top})`}><Top kind={s.top} c={t.color} d={t.dark} /></g>
        <g fill={t.color} stroke={INK} strokeWidth="3">{BODY[s.shape]}</g>
        <ellipse cx="60" cy="90" rx="19" ry="11" fill="#fff" opacity=".45" />
        {[47, 73].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={eyeY} rx={big ? 7 : 5.5} ry={big ? 9 : 7} fill={INK} />
            <circle cx={x + 2} cy={eyeY - 3} r={big ? 3 : 2.2} fill="#fff" />
          </g>
        ))}
        {s.stage === 3 && <path d={`M38 ${eyeY - 13}l16 5M82 ${eyeY - 13}l-16 5`} stroke={INK} strokeWidth="3" strokeLinecap="round" />}
        <path d={`M53 ${eyeY + 10}q7 ${s.id % 3 ? 8 : 3} 14 0`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <g fill="#ff6f91" opacity=".55">
          <circle cx="37" cy={eyeY + 9} r="5" />
          <circle cx="83" cy={eyeY + 9} r="5" />
        </g>
      </g>
      {glitter && !hidden && (
        <>
          <Sparkle x={16} y={30} />
          <Sparkle x={104} y={24} s={0.8} delay={0.4} />
          <Sparkle x={100} y={94} s={0.6} delay={0.8} />
        </>
      )}
    </svg>
  );
}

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
