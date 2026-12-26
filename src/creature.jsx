// Eigene Monster aus Bausteinen. Jede Familie hat ihren eigenen Körperbau, jede Stufe wächst.
import { useId } from 'react';
import { TYPES, SPECIES, byId } from './data.js';

export const INK = '#33264f';

// Familie (Name der ersten Stufe): Körper Gesicht Muster Schwanz Kopfschmuck Zweitfarbe
const LOOKS = {
  Moosling: 'birne gross bauch blatt blatt #d9f27e', Glimmi: 'tropfen frech bauch flamme flamme #ffd23f', Plitschi: 'fisch gross streifen fisch flosse #bdf0ff',
  Halmi: 'hoch froh streifen blatt buschel #f4e58a', Pilzpurzel: 'pilz schlaefrig punkte - - #ff6b6b', Funzel: 'vierbein schnauze bauch flamme ohren #fff0c9',
  Kohlino: 'klotz frech flecken kringel horn #5b4a56', 'Tröpfel': 'blob zyklop bauch - buschel #d4f6ff', Blubbi: 'flausch gross punkte fisch fuehler #ff9ecb',
  Zisch: 'birne froh streifen zacke zacken #5a4a2a', Britzel: 'hoch zyklop bauch zacke fuehler #7ee8fa', Donni: 'vierbein frech streifen zacke horn #6c5ce7',
  Kiesel: 'klotz froh flecken - fels #8fd16a', Murmo: 'blob schlaefrig streifen kringel horn #e8ddcf', Glitzko: 'kristall gross bauch - kristall #c58bff',
  Frostel: 'flausch froh bauch - kristall #ffffff', Schneeli: 'birne gross punkte kringel ohren #ffffff', Eiszapf: 'kristall frech flecken - zacken #5cc8ff',
  Piepsel: 'vogel schnabel bauch feder feder #ffe07a', 'Wölkli': 'flausch schlaefrig - - buschel #ffffff', Segelin: 'fisch froh bauch fisch feder #ffc6de',
  Kribbel: 'kaefer gross punkte - fuehler #ff5d5d', Zirpi: 'hoch gross streifen blatt fuehler #3fb37f', Brummel: 'kaefer frech streifen - horn #ffcf33',
  Huschi: 'tropfen frech maske kringel ohren #ffe45c', 'Grübel': 'blob zyklop flecken - zacken #ff7ac8', 'Dösel': 'vierbein schlaefrig maske kringel stern #ffd1f0',
  'Glöckli': 'birne froh stern - stern #fff1a8', Hexli: 'geist froh punkte - hexe #6c4ab6',
  Wandelwicht: 'vierbein gross bauch puschel ohren #fff3e0', Wellenwicht: 'vierbein gross bauch fisch flosse #d4f6ff',
  Funkenwicht: 'vierbein frech streifen zacke zacken #fff3a0', Glutwicht: 'vierbein froh bauch flamme flamme #ffd23f',
  Frostschwinge: 'vogel schnabel bauch feder kristall #ffffff', Donnerschwinge: 'vogel schnabel streifen zacke zacken #454066',
  Flammenschwinge: 'vogel schnabel bauch flamme flamme #ffd23f', 'Traumwächter': 'geist schlaefrig stern - stern #ffe45c', Urfunke: 'kristall zyklop stern puschel stern #fff6a8',
  Hoppel: 'birne froh bauch puschel hase #fff6ea', Schnarchi: 'klotz schlaefrig bauch puschel ohren #8a6f5c',
  Boxli: 'hoch frech bauch - buschel #ffd9b0', Raufbold: 'klotz frech streifen kringel horn #4b4b63',
  Schlonzi: 'blob froh flecken - fuehler #a6e04b', Stachlo: 'flausch frech punkte zacke zacken #d6ff5c',
  Buddel: 'blob schnauze bauch kringel ohren #7a533a', Sandro: 'schlange frech streifen - fels #8a5a34',
  Orakelchen: 'tropfen zyklop stern puschel stern #8ff0e0', Sinnierl: 'geist schlaefrig stern - fuehler #ffe1ef',
  Spuki: 'geist zyklop bauch - flamme #7dffcf', Wispel: 'geist gross maske - feder #2f2b55',
  Schuppi: 'vierbein frech schuppen zacke horn #ffd166', Drakli: 'schlange froh schuppen - zacken #ff8fab',
  Schraubi: 'klotz zyklop punkte - antenne #ff9f43', Blechling: 'kaefer froh streifen - antenne #5ee0d0',
};

// Körper: Umriss, Höhe von Scheitel und Gesicht, Füße ja/nein
const BODIES = {
  blob: { d: 'M22 84C18 56 36 38 60 38s44 18 38 48c-4 18-18 20-38 20S25 102 22 84Z', top: 39, face: 66, feet: true },
  tropfen: { d: 'M60 24C70 46 96 58 96 80c0 17-15 27-36 27S24 97 24 80c0-22 26-34 36-56Z', top: 28, face: 72, feet: true },
  birne: { d: 'M60 32c18 0 22 18 25 29 9 9 14 18 14 27 0 14-17 18-39 18s-39-4-39-18c0-9 5-18 14-27 3-11 7-29 25-29Z', top: 34, face: 62, feet: true },
  hoch: { d: 'M33 62c0-18 12-30 27-30s27 12 27 30v26c0 12-12 18-27 18s-27-6-27-18Z', top: 33, face: 60, feet: true },
  klotz: { d: 'M30 46q4-8 14-8h32q10 0 14 8l10 40q2 20-18 20H38q-20 0-18-20Z', top: 39, face: 64, feet: true },
  flausch: { d: 'M60 36q15-7 23 7 17 2 15 19 13 11 2 24 3 17-16 17-9 11-24 4-15 7-24-4-19 0-16-17-11-13 2-24-2-17 15-19 8-14 23-7Z', top: 36, face: 68, feet: true },
  geist: { d: 'M26 66c0-22 14-36 34-36s34 14 34 36v40q-8-12-17-2-8-10-17 0-9-10-17 0-9-10-17 2Z', top: 31, face: 62, feet: false },
  schlange: { d: 'M42 46c0-24 40-24 40 0 0 18-18 20-16 32 2 8 16 6 26 4 18-4 18 20-6 23-20 3-52 4-64-4-12-9-2-24 14-19 16 4 14-6 10-12-3-6-4-14-4-24Z', top: 29, face: 44, feet: false },
  vogel: { d: 'M60 30c20 0 30 16 30 34 8 8 8 22 0 30-8 9-18 12-30 12s-22-3-30-12c-8-8-8-22 0-30 0-18 10-34 30-34Z', top: 31, face: 58, feet: true },
  vierbein: { d: 'M60 32c20 0 32 12 32 29 0 8-3 13-7 17 10 4 14 12 13 24q0 6-7 6H80q-6 0-6-8H46q0 8-6 8H29q-7 0-7-6c-1-12 3-20 13-24-4-4-7-9-7-17 0-17 12-29 32-29Z', top: 33, face: 57, feet: false },
  kaefer: { d: 'M20 82c0-26 18-44 40-44s40 18 40 44c0 16-18 24-40 24S20 98 20 82Z', top: 39, face: 64, feet: true },
  fisch: { d: 'M16 76c6-24 24-36 46-36s40 14 40 34-18 32-40 32S22 98 16 76Z', top: 41, face: 67, feet: false },
  pilz: { d: 'M38 66h44l6 26q2 14-28 14t-28-14Z', top: 30, face: 78, feet: true },
  kristall: { d: 'M60 28 92 50 98 86 76 106H44L22 86 28 50Z', top: 30, face: 66, feet: true },
};

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };

function Top({ kind, c, a }) {
  switch (kind) {
    case 'blatt': return <g {...line} fill="#62c454"><path d="M0 4C-4-16-22-20-32-12-22 4-8 6 0 4Z" /><path d="M0 4C4-24 22-28 32-18 24 2 8 6 0 4Z" /><path d="M0 4V-6" fill="none" /></g>;
    case 'flamme': return <g><path {...line} fill="#ff8a3d" d="M-14 8C-22-10-6-14-8-30 4-22 2-14 8-12c0-6 4-10 8-12 0 14 10 20-4 32Z" /><path fill="#ffd23f" d="M-4 6c-6-8 2-12 3-18 4 6 10 10 4 18Z" /></g>;
    case 'flosse': return <path {...line} fill={a} d="M-18 8C-12-24 8-28 24-24 12-14 14-2 18 8Z" />;
    case 'buschel': return <path {...line} fill={a} d="M-12 6-22-18-6-6 0-28 6-6 22-18 12 6Z" />;
    case 'ohren': return <g {...line}><path d="M-32 18-34-20-6 4Z" fill={c} /><path d="M32 18 34-20 6 4Z" fill={c} /><path d="M-28 6-29-10-16 2ZM28 6 29-10 16 2Z" fill={a} stroke="none" /></g>;
    case 'hase': return <g {...line} fill={c}><path d="M-8 8C-30-6-30-34-20-34S-4-12-2 6Z" /><path d="M8 8C30-6 30-34 20-34S4-12 2 6Z" /><path d="M-11-4-21-24M11-4 21-24" stroke={a} strokeWidth="5" /></g>;
    case 'fuehler': return <g {...line} fill="none"><path d="M-10 8Q-12-18-26-18M10 8Q12-18 26-18" /><circle cx="-27" cy="-18" r="6" fill={a} /><circle cx="27" cy="-18" r="6" fill={a} /></g>;
    case 'antenne': return <g {...line}><path d="M0 8V-18" fill="none" /><circle cy="-22" r="7" fill={a} /><path d="M-18 6h36" fill="none" /></g>;
    case 'zacken': return <path {...line} fill={a} d="M-22 8-16-14-8 0 0-22 8 0 16-14 22 8Z" />;
    case 'horn': return <g {...line} fill="#fff3d6"><path d="M-22 12C-34 0-30-16-24-20c0 10 4 16 14 20Z" /><path d="M22 12C34 0 30-16 24-20c0 10-4 16-14 20Z" /></g>;
    case 'fels': return <path {...line} fill="#a8998a" d="M-26 12-20-8-8-2-2-20 14-10 20-2 28 12Z" />;
    case 'kristall': return <g {...line} fill={a}><path d="M-22 12-28-8-16-18-10 8Z" /><path d="M-9 8 0-28 11 8Z" /><path d="M11 10 18-16 28-6 22 12Z" /></g>;
    case 'feder': return <g {...line} fill={a}><path d="M-2 8C-18-8-16-26-6-32 4-18 6-4-2 8Z" /><path d="M2 8C10-14 22-20 30-16 26-2 14 6 2 8Z" /></g>;
    case 'hexe': return <g {...line} fill={a}><path d="M-18 6Q-2-8 6-36 22-32 20-24L14-24 18 6Z" /><ellipse cy="7" rx="34" ry="7" /></g>;
    case 'stern': return <path {...line} fill="#ffd23f" d="m0-30 6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2Z" />;
    default: return null;
  }
}

function Tail({ kind, c, a }) {
  switch (kind) {
    case 'blatt': return <g {...line}><path d="M82 92q16 4 20-12" fill="none" /><path d="M100 82c-6-16 6-26 16-22 2 14-4 22-16 22Z" fill="#62c454" /></g>;
    case 'flamme': return <g {...line}><path d="M80 94q22 6 24-18" fill="none" stroke={c} strokeWidth="9" /><path d="M104 80c-14-6-6-18-4-30 6 8 16 14 14 22-2 6-6 8-10 8Z" fill="#ff8a3d" /></g>;
    case 'fisch': return <path {...line} d="M86 82q14-2 28-20-2 20-8 24 8 6 8 22-16-16-28-14Z" fill={a} />;
    case 'zacke': return <path {...line} d="m82 90 18-8-6-8 22-18-8 20 8 4-28 20Z" fill={a} />;
    case 'kringel': return <path d="M84 94c30 4 30-34 12-30-10 4-2 16 6 10" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" />;
    case 'puschel': return <path {...line} fill={a} d="M86 84q6-16 18-8 14 0 10 14 6 14-10 16-10 10-18-2-10-10 0-20Z" />;
    case 'feder': return <g {...line} fill={a}><path d="M84 92q14-26 32-22-6 18-32 22Z" /><path d="M84 96q22-8 34 4-18 10-34-4Z" /></g>;
    default: return null;
  }
}

function Pattern({ kind, a, face }) {
  switch (kind) {
    case 'bauch': return <ellipse cx="60" cy="98" rx="24" ry={Math.max(14, 92 - face)} fill={a} />;
    case 'punkte': return <g fill={a}>{[[34, 50, 8], [86, 56, 6], [30, 92, 6], [88, 90, 9], [62, 42, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>;
    case 'streifen': return <g stroke={a} strokeWidth="7" strokeLinecap="round" fill="none"><path d="M14 72q14 2 22 8M106 72q-14 2-22 8M16 90q14 0 20 6M104 90q-14 0-20 6M52 34l4 12M68 34l-4 12" /></g>;
    case 'flecken': return <g fill={a}><path d="M24 44q22-8 22 8t-22 14ZM96 82q-24-6-20 12t20 12ZM70 30q18 0 20 16-18 6-20-16Z" /></g>;
    case 'maske': return <path fill={a} d={`M20 ${face}q14-18 40-4 26-14 40 4-12 18-40 6-28 12-40-6Z`} />;
    case 'stern': return <path fill={a} d="m60 82 5 9 10 2-7 7 2 10-10-5-10 5 2-10-7-7 10-2Z" />;
    case 'schuppen': return <g fill="none" stroke={a} strokeWidth="4"><path d="M38 86q7 9 14 0 8 9 16 0 7 9 14 0M45 97q7 9 15 0 8 9 15 0" /></g>;
    default: return null;
  }
}

const Eye = ({ x, y, r, iris }) => (
  <g className="blink">
    <ellipse cx={x} cy={y} rx={r} ry={r * 1.18} fill="#fff" stroke={INK} strokeWidth="2.5" />
    <circle cx={x} cy={y + 1} r={r * 0.72} fill={iris} />
    <circle cx={x} cy={y + 1} r={r * 0.45} fill={INK} />
    <circle cx={x + r * 0.32} cy={y - r * 0.32} r={r * 0.3} fill="#fff" />
    <circle cx={x - r * 0.3} cy={y + r * 0.45} r={r * 0.14} fill="#fff" />
  </g>
);

function Face({ kind, y, stage, iris, a }) {
  const r = stage === 1 ? 10 : stage === 2 ? 8.5 : 7.5;
  const smile = <path d={`M52 ${y + 13}q8 9 16 0Z`} fill="#8c2f4a" {...line} strokeWidth="2.5" />;
  const eyes = <><Eye x={46} y={y} r={r} iris={iris} /><Eye x={74} y={y} r={r} iris={iris} /></>;
  const cheeks = <g fill="#ff5f8f" opacity=".5"><ellipse cx="33" cy={y + 12} rx="6" ry="4" /><ellipse cx="87" cy={y + 12} rx="6" ry="4" /></g>;
  let face;
  if (kind === 'zyklop') face = <><Eye x={60} y={y} r={r * 1.6} iris={iris} /><path d={`M51 ${y + 22}q9 7 18 0`} fill="none" {...line} /></>;
  else if (kind === 'schlaefrig') face = <><g fill="none" {...line} strokeWidth="3.5"><path d={`M38 ${y}q8 8 16 0M66 ${y}q8 8 16 0`} /></g><ellipse cx="60" cy={y + 14} rx="4" ry="5" fill="#8c2f4a" stroke={INK} strokeWidth="2" /></>;
  else if (kind === 'schnabel') face = <>{eyes}<path d={`M50 ${y + 11}q10-6 20 0l-10 13Z`} fill="#ffa62b" {...line} strokeWidth="2.5" /></>;
  else if (kind === 'schnauze') face = <>{eyes}<ellipse cx="60" cy={y + 15} rx="14" ry="10" fill="#fff3e0" /><ellipse cx="60" cy={y + 11} rx="5" ry="3.5" fill={INK} /><path d={`M53 ${y + 17}q3.5 5 7 0 3.5 5 7 0`} fill="none" {...line} strokeWidth="2" /></>;
  else if (kind === 'frech') face = <>{eyes}<path d={`M50 ${y + 13}q10 10 20 0Z`} fill="#8c2f4a" {...line} strokeWidth="2.5" /><path d={`M54 ${y + 14}l3 6 3-4M62 ${y + 16}l3 4 3-6`} fill="#fff" /></>;
  else if (kind === 'froh') face = <><g fill="none" {...line} strokeWidth="4"><path d={`M38 ${y + 3}q8-11 16 0M66 ${y + 3}q8-11 16 0`} /></g>{smile}<ellipse cx="60" cy={y + 18} rx="4" ry="2" fill="#ff8fa8" /></>;
  else face = <>{eyes}{smile}</>;
  return (
    <>
      {cheeks}
      {face}
      {stage === 3 && !['froh', 'schlaefrig', 'zyklop'].includes(kind) && <path d={`M36 ${y - 15}l18 6M84 ${y - 15}l-18 6`} {...line} strokeWidth="4" />}
    </>
  );
}

const families = {};
for (const s of SPECIES) {
  if (s.base || LOOKS[s.name]) families[s.id] = s.name;
  s.next.forEach((id) => { families[id] ??= families[s.id]; });
}

export const Sparkle = ({ x, y, s = 1, delay = 0 }) => (
  <path className="twinkle" style={{ animationDelay: `${delay}s` }} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff6a8" stroke="#e0a100" strokeWidth="1" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" />
);

export function Creature({ id, glitter = false, hidden = false, className = '' }) {
  const clip = useId();
  const s = byId(id);
  const t = TYPES[s.type];
  const [bodyKey, face, pattern, tail, top, accent] = LOOKS[families[id]].split(' ');
  const body = BODIES[bodyKey];
  const scale = [0.8, 0.9, 1][s.stage - 1];
  const wings = s.wings || bodyKey === 'vogel' || (s.stage === 3 && ['drache', 'kaefer', 'krabbel', 'geist', 'zauber'].includes(s.type)) || (s.stage > 1 && s.type === 'luft');
  const skin = `url(#${clip}g)`;
  return (
    <svg viewBox="-4 -4 128 124" className={className} role="img" aria-label={hidden ? 'Unbekanntes Wesen' : s.name}>
      <defs>
        <clipPath id={clip}><path d={body.d} /></clipPath>
        <radialGradient id={`${clip}g`} cx=".35" cy=".3" r=".9">
          <stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor={t.color} /><stop offset="1" stopColor={t.dark} />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="110" rx={40 * scale} ry="6" fill="#000" opacity=".18" />
      <g transform={`translate(60 108) scale(${scale}) translate(-60 -108)`} style={{ filter: hidden ? 'brightness(0) opacity(.4)' : glitter ? 'hue-rotate(150deg) saturate(1.3)' : 'none' }}>
        {wings && (
          <g {...line} fill={accent} className="flap">
            <path d="M34 68C14 36 0 38-1 46c8 4 6 10 2 14 10 0 10 8 6 12 10-2 12 6 10 10l19 2Z" />
            <path d="M86 68c20-32 34-30 35-22-8 4-6 10-2 14-10 0-10 8-6 12-10-2-12 6-10 10l-19 2Z" />
          </g>
        )}
        {(s.stage > 1 || ['vierbein', 'fisch'].includes(bodyKey)) && <Tail kind={tail} c={t.dark} a={accent} />}
        {body.feet && <g {...line} fill={t.dark}><ellipse cx="42" cy="106" rx="12" ry="7" /><ellipse cx="78" cy="106" rx="12" ry="7" /></g>}
        {s.stage === 3 && <path {...line} fill={accent} d="M32 64 14 56l14 20-16 4 20 10ZM88 64l18-8-14 20 16 4-20 10Z" />}
        {bodyKey !== 'pilz' && <g transform={`translate(60 ${body.top})`}><Top kind={top} c={t.color} a={accent} /></g>}
        <path d={body.d} fill={bodyKey === 'pilz' ? '#fff0d8' : skin} />
        <g clipPath={`url(#${clip})`}>
          <Pattern kind={bodyKey === 'pilz' ? '-' : pattern} a={accent} face={body.face} />
          {bodyKey === 'kristall' && <path d="M28 50 60 62 92 50M60 62v44" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />}
        </g>
        <path d={body.d} fill="none" {...line} strokeWidth="3.5" />
        {bodyKey === 'pilz' && (
          <g>
            <path {...line} fill={accent} d="M10 70C12 36 34 22 60 22s48 14 50 48q-50 14-100 0Z" />
            <g fill="#fff"><circle cx="34" cy="50" r="8" /><circle cx="66" cy="38" r="7" /><circle cx="90" cy="58" r="6" /></g>
          </g>
        )}
        {bodyKey === 'kaefer' && <path d="M24 70q36-16 72 0" fill="none" {...line} />}
        {(s.stage > 1 || s.type === 'kampf') && !['vogel', 'vierbein', 'schlange', 'fisch'].includes(bodyKey) && (
          <g {...line} fill={s.type === 'kampf' ? '#e8403a' : t.color}>
            <ellipse cx="23" cy="86" rx={s.type === 'kampf' ? 13 : 8} ry={s.type === 'kampf' ? 12 : 11} />
            <ellipse cx="97" cy="86" rx={s.type === 'kampf' ? 13 : 8} ry={s.type === 'kampf' ? 12 : 11} />
          </g>
        )}
        {bodyKey === 'fisch' && <path {...line} fill={accent} d="M22 88q-16 2-16 16 16 2 26-8ZM96 90q16 2 16 16-16 2-26-8Z" />}
        <Face kind={face} y={body.face} stage={s.stage} iris={t.dark} a={accent} />
      </g>
      {glitter && !hidden && <><Sparkle x={12} y={26} /><Sparkle x={108} y={20} s={0.8} delay={0.4} /><Sparkle x={106} y={100} s={0.7} delay={0.8} /></>}
    </svg>
  );
}
