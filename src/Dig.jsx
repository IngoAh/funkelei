import { useRef, useState } from 'react';
import { COLS, ROWS, DIGS_PER_DAY, LAYERS, POTIONS, dailyTypes, dayKey, msToMidnight, usedToday, startDig, strike, itemCount, eggFree } from './logic.js';
import { TYPES, RARITY } from './data.js';
import { Egg, Potion, Sparkle } from './art.jsx';
import { sound } from './sound.js';

const ROCK = ['#4a3426', '#b9814f', '#c9b49a', '#7d8491', '#7fd6e8'];
const CRACK = 'M0 20 70 14 120 27 190 11 260 25 330 9 410 28 480 13 560 24 640 8 720 27 800 12 880 23 950 15 1000 21';

const clock = (ms) => {
  const s = Math.ceil(ms / 1000);
  return [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
};

export default function Dig({ profile, update, now }) {
  const [tool, setTool] = useState('hacke');
  const [fx, setFx] = useState({ n: 0, bits: [], msg: '' });
  const wall = useRef(null);
  const today = dayKey(new Date(now));
  const used = usedToday(profile, today);
  const dig = profile.dig;

  if (!dig)
    return (
      <section className="card text-center">
        <h2 className="text-3xl font-black">Wo möchtest du graben?</h2>
        <p className="my-2 text-xl font-bold">Heute noch {DIGS_PER_DAY - used.length} von {DIGS_PER_DAY} Ausgrabungen</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {dailyTypes(today).map((type) => {
            const done = used.includes(type);
            return (
              <button key={type} disabled={done} className="btn py-3 text-2xl text-slate-900" style={{ background: TYPES[type].color }} onClick={() => { sound.tap(); setFx({ n: 0, bits: [], msg: '' }); update((p) => startDig(p, type, today)); }}>
                <span className="block text-6xl">{done ? '✅' : TYPES[type].icon}</span>
                {TYPES[type].name}-Höhle
                <span className="mx-auto mt-1 block w-fit rounded-full bg-white/80 px-3 text-base">
                  {itemCount(today, type) === 1 ? '1 Gegenstand' : `${itemCount(today, type)} Gegenstände`}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-4 font-bold">Neue Höhlen in <span className="tabular-nums">{clock(msToMidnight(new Date(now)))}</span></p>
      </section>
    );

  const over = dig.status !== 'graben';

  function press(i) {
    if (over) return;
    const result = strike(profile, i, tool);
    update(result.profile);
    sound[tool]();
    const box = wall.current;
    box.classList.remove('shake', 'shake-small');
    void box.offsetWidth; // Animation neu starten
    box.classList.add(tool === 'hammer' ? 'shake' : 'shake-small');
    const x = ((i % COLS) + 0.5) * (100 / COLS);
    const y = (Math.floor(i / COLS) + 0.5) * (100 / ROWS);
    const bits = Array.from({ length: tool === 'hammer' ? 16 : 7 }, (_, k) => ({
      x, y, color: ROCK[profile.dig.cells[i]] ?? ROCK[1], dx: `${Math.cos(k * 2.4) * (30 + (k % 4) * 18)}px`, dy: `${Math.sin(k * 2.4) * (30 + (k % 3) * 20)}px`,
    }));
    const msg = result.found.length ? `${POTIONS[result.found[0]].name} gefunden!` : '';
    if (msg) sound.item();
    if (eggFree(result.profile.dig) && !eggFree(dig)) sound.win();
    if (result.profile.dig.status === 'eingestuerzt') sound.fail();
    setFx((f) => ({ n: f.n + 1, bits, msg: msg || f.msg }));
  }

  const ex = dig.egg[0] % COLS;
  const ey = Math.floor(dig.egg[0] / COLS);
  const place = (x, y, size) => ({ left: `${(x * 100) / COLS}%`, top: `${(y * 100) / ROWS}%`, width: `${(size * 100) / COLS}%`, height: `${(size * 100) / ROWS}%` });
  const progress = 100 - dig.stability;
  const total = dig.items.length + 1;
  const foundCount = dig.items.filter((it) => it.taken).length + (eggFree(dig) ? 1 : 0);

  return (
    <section className="flex flex-col items-center gap-2">
      <div className="w-full">
        <div className="flex justify-between font-extrabold text-white">
          <span>{TYPES[dig.type].icon} {TYPES[dig.type].name}-Höhle</span>
          <span>Die Wand hält noch: {dig.stability} %</span>
        </div>
        <svg viewBox="0 0 1000 36" preserveAspectRatio="none" className="h-8 w-full rounded-xl bg-stone-500" role="img" aria-label={`Riss in der Wand, Stabilität ${dig.stability} Prozent`}>
          <defs><clipPath id="riss"><rect width={progress * 10} height="36" /></clipPath></defs>
          <path d={CRACK} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="2" />
          <path d={CRACK} clipPath="url(#riss)" fill="none" stroke={dig.stability < 30 ? '#dc2626' : '#1c1917'} strokeWidth="7" />
        </svg>
      </div>

      <div className="w-full" style={{ maxWidth: 'max(300px, calc((100dvh - 360px) * 1.25))' }}>
        <div ref={wall} className="relative aspect-[10/8] w-full overflow-hidden rounded-2xl border-4 border-stone-800" style={{ background: ROCK[0] }}>
          <div className="pointer-events-none absolute" style={place(ex, ey, 2)}>
            <Egg type={dig.type} rarity={dig.rarity} className="h-full w-full p-1" />
          </div>
          {dig.items.map((it) => (
            <div key={it.i} className="pointer-events-none absolute" style={place(it.i % COLS, Math.floor(it.i / COLS), 1)}>
              {dig.cells[it.i] === 0 && <Potion kind={it.kind} className="pop h-full w-full" />}
            </div>
          ))}
          <div className="absolute inset-0 grid grid-cols-10 grid-rows-8">
            {dig.cells.map((hp, i) => (
              <button key={i} aria-label={`Feld ${i + 1}: ${hp ? LAYERS[hp] : 'frei'}`} onPointerDown={() => press(i)} onClick={(e) => e.detail === 0 && press(i)} disabled={over}
                className="relative min-h-0 min-w-0"
                style={hp ? { background: ROCK[hp], boxShadow: 'inset 3px 3px 0 #ffffff55, inset -3px -3px 0 #00000045', borderRadius: 6 } : {}}>
                {hp === 2 && <span className="absolute top-1/4 left-1/4 h-1.5 w-1.5 rounded-full bg-black/25" />}
                {hp === 3 && <span className="absolute inset-x-1/4 top-1/2 h-1 -rotate-12 bg-black/30" />}
                {hp === 4 && <span className="absolute inset-1/4 rotate-45 bg-white/60" />}
                {i === dig.hint && hp > 0 && <svg viewBox="-12 -12 24 24" className="absolute inset-1"><Sparkle x={0} y={0} /></svg>}
              </button>
            ))}
          </div>
          {fx.bits.map((b, k) => (
            <span key={`${fx.n}-${k}`} className="particle" style={{ left: `${b.x}%`, top: `${b.y}%`, background: b.color, '--dx': b.dx, '--dy': b.dy }} />
          ))}
        </div>
      </div>

      <p className="min-h-6 text-center font-extrabold text-amber-200" aria-live="polite">🎁 {foundCount} von {total} gefunden · {eggFree(dig) ? 'Das Ei ist sicher!' : fx.msg || 'Wo es glitzert, liegt ein Stück vom Ei!'}</p>
      <div className="grid w-full max-w-lg grid-cols-2 gap-3">
        {[['hacke', '⛏️ Spitzhacke', '1 Feld, kleiner Riss'], ['hammer', '🔨 Vorschlaghammer', '9 Felder, großer Riss']].map(([key, label, sub]) => (
          <button key={key} aria-pressed={tool === key} className={`btn leading-tight ${tool === key ? 'bg-amber-300 ring-4 ring-white' : 'bg-white'}`} onClick={() => { sound.tap(); setTool(key); }}>
            {label}
            <span className="block text-sm font-bold">{sub}</span>
          </button>
        ))}
      </div>

      {over && (
        <div className="overlay">
          <div className="card pop w-full max-w-md text-center">
            {dig.status === 'gefunden' ? (
              <>
                <Egg type={dig.type} rarity={dig.rarity} className="wobble mx-auto h-40" />
                <h2 className="text-3xl font-black">Ein Ei! Toll gemacht!</h2>
                <p className="text-lg font-bold">{RARITY[dig.rarity].name}es {TYPES[dig.type].name}-Ei. Es liegt jetzt im Brutkasten.</p>
                <p className="text-lg font-bold">{foundCount === total ? (total > 1 ? `Alle ${total} Gegenstände gefunden!` : '') : `${foundCount} von ${total} Gegenständen gefunden.`}</p>
                <div className="flex justify-center gap-2">
                  {dig.items.filter((it) => it.taken).map((it) => <Potion key={it.i} kind={it.kind} className="w-14" />)}
                </div>
              </>
            ) : (
              <>
                <p className="text-7xl">🪨</p>
                <h2 className="text-3xl font-black">Rumms, die Wand ist zu!</h2>
                <p className="text-lg font-bold">Nicht schlimm, echte Forscher probieren es wieder. Beim nächsten Mal schaffst du das!</p>
              </>
            )}
            <button className="btn mt-4 bg-emerald-500 text-white" onClick={() => { sound.tap(); update((p) => ({ ...p, dig: null })); }}>Weiter</button>
          </div>
        </div>
      )}
    </section>
  );
}
