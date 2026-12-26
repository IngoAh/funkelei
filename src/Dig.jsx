import { useRef, useState } from 'react';
import { COLS, ROWS, DIGS_PER_DAY, LAYERS, POTIONS, dailyCaves, dayKey, msToMidnight, usedToday, startDig, strike, } from './logic.js';
import { TYPES, RARITY } from './data.js';
import { Egg, Potion, Sparkle, Cave, PickIcon, Confetti } from './art.jsx';
import { sound } from './sound.js';

const ROCK = ['#4a2f4f', '#d98e4e', '#e9c99b', '#9aa3bd', '#6fe0ee'];
// Kleine Muster machen die vier Schichten auf den ersten Blick unterscheidbar.
const TEXTURE = [
  '',
  '<circle cx="11" cy="14" r="4" fill="#a8602f"/><circle cx="29" cy="28" r="5" fill="#a8602f"/><circle cx="28" cy="9" r="2" fill="#f3b77c"/>',
  '<path d="M6 26q8-10 16 0t14-2" fill="none" stroke="#c49b68" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="11" r="3" fill="#fff0d6"/>',
  '<path d="M8 12l9 8-4 8M32 8l-6 10 8 7" fill="none" stroke="#636c8c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M20 5l11 15-11 15L9 20z" fill="#d6fbff"/><path d="M20 5v30L9 20z" fill="#a5eef6"/>',
].map((art) => `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${art}</svg>`)}')`);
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
        <h2 className="title text-3xl">Wo möchtest du graben?</h2>
        <div className="my-3 flex flex-wrap items-center justify-center gap-1" aria-label={`Heute noch ${DIGS_PER_DAY - used.length} von ${DIGS_PER_DAY} Ausgrabungen`}>
          {Array.from({ length: DIGS_PER_DAY }, (_, i) => <PickIcon key={i} className={`h-7 w-7 ${i < DIGS_PER_DAY - used.length ? '' : 'opacity-20 grayscale'}`} />)}
          <span className="ml-2 text-xl font-bold">noch {DIGS_PER_DAY - used.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {dailyCaves(today).map(({ id, type, total, eggs }) => {
            const done = used.includes(id);
            return (
              <button key={id} disabled={done} className="btn px-2 py-2 text-xl" style={{ background: TYPES[type].color }} onClick={() => { sound.tap(); setFx({ n: 0, bits: [], msg: '' }); update((p) => startDig(p, id, today)); }}>
                <Cave type={type} done={done} className="mx-auto w-full max-w-32" />
                <span className="block font-bold">{TYPES[type].name}</span>
                <span className="mt-1 flex h-9 items-center justify-center gap-0.5 rounded-full bg-white/85" aria-label={`${total} Gegenstände, davon ${eggs} Eier`}>
                  {Array.from({ length: total }, (_, i) => (i < eggs ? <Egg key={i} type={type} rarity="haeufig" className="h-8 w-7" /> : <Potion key={i} kind="klein" className="h-7 w-7" />))}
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
    const first = result.found[0];
    const msg = !first ? '' : first.kind === 'ei' ? 'Ein Ei ist sicher im Brutkasten!' : `${POTIONS[first.kind].name} gefunden!`;
    if (result.found.some((o) => o.kind === 'ei')) sound.win();
    else if (msg) sound.item();
    if (result.profile.dig.status === 'eingestuerzt') sound.fail();
    setFx((f) => ({ n: f.n + 1, bits, msg: msg || f.msg }));
  }

  const place = (x, y, size) => ({ left: `${(x * 100) / COLS}%`, top: `${(y * 100) / ROWS}%`, width: `${(size * 100) / COLS}%`, height: `${(size * 100) / ROWS}%` });
  const progress = 100 - dig.stability;
  const total = dig.objects.length;
  const collected = dig.objects.filter((o) => o.taken);
  const eggs = collected.filter((o) => o.kind === 'ei');
  const eggTotal = dig.objects.filter((o) => o.kind === 'ei').length;

  return (
    <section className="flex flex-col items-center gap-2">
      <div className="w-full">
        <div className="flex justify-between text-lg font-bold text-white">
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
          {dig.objects.map((o) => {
            const at = place(o.cells[0] % COLS, Math.floor(o.cells[0] / COLS), o.kind === 'ei' ? 2 : 1);
            return (
              <div key={o.cells[0]} className="pointer-events-none absolute" style={at}>
                {o.kind === 'ei' ? <Egg type={dig.type} rarity={o.rarity} className="h-full w-full p-1" /> : o.taken && <Potion kind={o.kind} className="pop h-full w-full" />}
              </div>
            );
          })}
          <div className="absolute inset-0 grid grid-cols-10 grid-rows-8">
            {dig.cells.map((hp, i) => (
              <button key={i} aria-label={`Feld ${i + 1}: ${hp ? LAYERS[hp] : 'frei'}`} onPointerDown={() => press(i)} onClick={(e) => e.detail === 0 && press(i)} disabled={over}
                className="relative min-h-0 min-w-0"
                style={hp ? { backgroundColor: ROCK[hp], backgroundImage: TEXTURE[hp], backgroundSize: '100% 100%', boxShadow: 'inset 0 4px 0 #ffffff66, inset 0 -5px 0 #00000040', borderRadius: 10, border: '1.5px solid #33264f' } : {}}>
                {hp > 0 && dig.objects.some((o) => o.hint === i) && <svg viewBox="-12 -12 24 24" className="absolute inset-1"><Sparkle x={0} y={0} /></svg>}
              </button>
            ))}
          </div>
          {fx.bits.map((b, k) => (
            <span key={`${fx.n}-${k}`} className="particle" style={{ left: `${b.x}%`, top: `${b.y}%`, background: b.color, '--dx': b.dx, '--dy': b.dy }} />
          ))}
        </div>
      </div>

      <p className="min-h-6 text-center font-extrabold text-amber-200" aria-live="polite">🎁 {collected.length} von {total} gefunden · {fx.msg || (eggTotal ? 'Wo es glitzert, liegt ein Stück von einem Ei!' : 'Wo es glitzert, liegt ein Trank!')}</p>
      <div className="grid w-full max-w-lg grid-cols-2 gap-3">
        {[['hacke', 'Spitzhacke', '1 Feld, kleiner Riss'], ['hammer', 'Hammer', '9 Felder, großer Riss']].map(([key, label, sub]) => (
          <button key={key} aria-pressed={tool === key} className={`btn leading-tight ${tool === key ? 'bg-amber-300 ring-4 ring-white' : 'bg-white'}`} onClick={() => { sound.tap(); setTool(key); }}>
            <PickIcon hammer={key === 'hammer'} className="mx-auto h-12 w-12" />
            {label}
            <span className="block text-sm font-bold">{sub}</span>
          </button>
        ))}
      </div>

      {over && dig.status === 'gefunden' && <Confetti />}
      {over && (
        <div className="overlay">
          <div className="card pop w-full max-w-md text-center">
            {dig.status === 'gefunden' && !eggTotal ? (
              <>
                <div className="flex justify-center gap-2">
                  {collected.map((o) => <Potion key={o.cells[0]} kind={o.kind} className="w-20" />)}
                </div>
                <h2 className="text-3xl font-black">Tränke gefunden!</h2>
                <p className="text-lg font-bold">{collected.length} von {total} eingesammelt.</p>
              </>
            ) : dig.status === 'gefunden' ? (
              <>
                <div className="flex justify-center gap-1">
                  {eggs.map((o) => <Egg key={o.cells[0]} type={dig.type} rarity={o.rarity} className="wobble h-28 w-20" />)}
                </div>
                <h2 className="text-3xl font-black">{eggs.length === 1 ? 'Ein Ei!' : `${eggs.length} Eier!`} Toll gemacht!</h2>
                <p className="text-lg font-bold">{eggs.length === 1 ? 'Es liegt' : 'Sie liegen'} jetzt im Brutkasten.</p>
                <p className="text-lg font-bold">{collected.length === total ? (total > 1 ? `Alle ${total} Gegenstände gefunden!` : '') : `${collected.length} von ${total} Gegenständen gefunden, ${eggs.length} von ${eggTotal} Eiern.`}</p>
                <div className="flex justify-center gap-2">
                  {collected.filter((o) => o.kind !== 'ei').map((o) => <Potion key={o.cells[0]} kind={o.kind} className="w-14" />)}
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
