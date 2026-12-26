import { useState } from 'react';
import { POTIONS, usePotion as applyPotion, hatch } from './logic.js';
import { TYPES, RARITY, byId } from './data.js';
import { Creature, Egg, Potion, Sparkle, Confetti } from './art.jsx';
import { sound } from './sound.js';

export default function Incubator({ profile, update, now }) {
  const [potion, setPotion] = useState(null);
  const [born, setBorn] = useState(null);
  const active = potion && profile.potions[potion] > 0 ? potion : null;

  function open(egg) {
    const result = hatch(profile, egg.key);
    if (!result) return;
    update(result.profile);
    setBorn({ ...result, egg });
    sound.hatch();
    if (result.glitter) setTimeout(sound.glitter, 1200);
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="card">
        <h2 className="text-2xl font-black">Deine Tränke</h2>
        <p className="mb-2 font-bold">{active ? 'Jetzt tippe auf ein Ei!' : 'Erst Trank antippen, dann Ei.'}</p>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(POTIONS).map(([kind, info]) => (
            <button key={kind} disabled={!profile.potions[kind]} aria-pressed={active === kind} className={`btn flex items-center justify-center gap-2 px-2 leading-tight ${active === kind ? 'bg-amber-300 ring-4 ring-teal-600' : 'bg-white'}`} onClick={() => { sound.tap(); setPotion(active === kind ? null : kind); }}>
              <Potion kind={kind} className="w-12 shrink-0" />
              <span>{info.name} × {profile.potions[kind]}<span className="block text-sm">−{info.minutes} Min.</span></span>
            </button>
          ))}
        </div>
      </div>

      {profile.eggs.length === 0 && <p className="card text-center text-xl font-bold">Der Brutkasten ist leer. Grab dir ein Ei!</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {profile.eggs.map((egg) => {
          const left = Math.max(0, egg.readyAt - now);
          const s = Math.ceil(left / 1000);
          const total = RARITY[egg.rarity].minutes * 60000;
          return (
            <button key={egg.key} className={`card text-center ${!left ? 'glow' : active ? 'ring-4 ring-amber-300' : ''}`} onClick={() => {
              if (!left) open(egg);
              else if (active) { sound.item(); update((p) => applyPotion(p, egg.key, active)); }
              else sound.tap();
            }}>
              <Egg type={egg.type} rarity={egg.rarity} className={`mx-auto h-32 ${!left ? 'wobble' : ''}`} />
              <p className="font-extrabold">{TYPES[egg.type].icon} {TYPES[egg.type].name} · {RARITY[egg.rarity].name}</p>
              <p className="text-2xl font-black tabular-nums">{left ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Antippen!'}</p>
              <div className="h-3 overflow-hidden rounded-full bg-stone-300">
                <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, 100 - (left / total) * 100)}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {born && <Confetti />}
      {born && (
        <div className="overlay">
          <div className="card w-full max-w-md text-center" style={born.glitter ? { background: 'linear-gradient(135deg,#fff3b0,#ffd6f0,#cdeaff)' } : {}}>
            <div className="relative mx-auto h-56 w-56">
              <Egg type={born.egg.type} rarity={born.egg.rarity} className="wobble absolute inset-0 h-full w-full [animation-fill-mode:forwards]" />
              <div className="flash absolute inset-0 rounded-full bg-white" style={{ animationDelay: '.7s', opacity: 0 }} />
              <Reveal born={born} />
            </div>
            <h2 className="text-3xl font-black">{byId(born.species).name} ist geschlüpft!</h2>
            {born.glitter && <p className="pop text-xl font-black text-fuchsia-700">✨ Ein seltenes Glitzer-Wesen! ✨</p>}
            <button className="btn mt-3 bg-emerald-500 text-white" onClick={() => { sound.tap(); setBorn(null); }}>Juhu!</button>
          </div>
        </div>
      )}
    </section>
  );
}

// Deckt das Ei nach dem Lichtblitz ab und zeigt das Wesen.
function Reveal({ born }) {
  return (
    <div className="absolute inset-0 rounded-3xl" style={{ animation: 'pop .5s 1.1s both', background: born.glitter ? '#fdf0ff' : '#fff8e7' }}>
      <Creature id={born.species} glitter={born.glitter} className="h-full w-full" />
      {born.glitter && (
        <svg viewBox="0 0 100 100" className="absolute inset-0">
          {[[10, 12], [88, 40], [14, 76], [70, 8], [80, 84], [46, 94]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.7} delay={i * 0.15} />)}
        </svg>
      )}
    </div>
  );
}
