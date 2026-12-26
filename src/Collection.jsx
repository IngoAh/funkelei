import { useState } from 'react';
import { NEEDED, entry, evolve } from './logic.js';
import { SPECIES, TYPES, RARITY, byId } from './data.js';
import { Creature } from './art.jsx';
import { sound } from './sound.js';

const nr = (id) => `#${String(id).padStart(3, '0')}`;

export default function Collection({ profile, update }) {
  const [open, setOpen] = useState(null);
  const [shine, setShine] = useState(false);
  const [change, setChange] = useState(null);
  const found = SPECIES.filter((s) => entry(profile, s.id).total).length;

  function transform(from, to) {
    const result = evolve(profile, from, to);
    if (!result) return;
    update(result.profile);
    setOpen(null);
    setChange({ from, to, glitter: result.glitter, done: false });
    sound.evolve();
    setTimeout(() => {
      setChange((c) => c && { ...c, done: true });
      if (result.glitter) sound.glitter();
    }, 1300);
  }

  const show = (id) => { sound.tap(); setShine(false); setOpen(id); };
  const species = open && byId(open);
  const e = open && entry(profile, open);

  return (
    <section>
      <h2 className="title mb-3 text-center text-3xl">Entdeckt: {found} / {SPECIES.length}</h2>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {SPECIES.map((s) => {
          const en = entry(profile, s.id);
          const known = en.total > 0;
          const can = s.next.length > 0 && en.count >= NEEDED;
          return (
            <button key={s.id} disabled={!known} onClick={() => show(s.id)} className={`rounded-3xl border-[3px] border-[#33264f] p-2 text-center shadow-lg ${can ? 'glow' : ''}`} style={{ background: known ? `linear-gradient(180deg, ${TYPES[s.type].color}, #fffaf0 75%)` : '#cfd8ee' }}>
              <p className="text-left text-xs font-bold">{nr(s.id)}{en.glitterSeen && ' ✨'}</p>
              <Creature id={s.id} hidden={!known} className="w-full" />
              <p className="truncate font-extrabold">{known ? s.name : '???'}</p>
              {known && (
                <>
                  <p className="text-xs">{TYPES[s.type].icon} {TYPES[s.type].name} · {en.count}×</p>
                  {s.next.length > 0 && (
                    <>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-300"><div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (en.count / NEEDED) * 100)}%` }} /></div>
                      <p className="text-xs font-bold">{can ? 'Verwandeln!' : `${en.count} / ${NEEDED}`}</p>
                    </>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <div className="card w-full max-w-md text-center" onClick={(ev) => ev.stopPropagation()}>
            <p className="font-bold">{nr(open)} · {TYPES[species.type].icon} {TYPES[species.type].name} · {RARITY[species.rarity].name}</p>
            <h2 className="text-3xl font-black">{species.name}</h2>
            <Creature id={open} glitter={shine} className="mx-auto w-52" />
            {e.glitterSeen && <button className="btn bg-fuchsia-200" onClick={() => { sound.tap(); if (!shine) sound.glitter(); setShine(!shine); }}>{shine ? 'Normal zeigen' : '✨ Glitzer zeigen'}</button>}
            <p className="my-2 text-lg font-bold">Du hast {e.count}× {species.name}{e.glitter > 0 && `, davon ${e.glitter}× Glitzer`}</p>
            {species.next.length > 0 && (
              e.count >= NEEDED ? (
                <div className="flex flex-col gap-2">
                  {species.next.length > 1 && <p className="font-extrabold">Such dir eine Verwandlung aus:</p>}
                  {species.next.map((to) => (
                    <button key={to} className="btn glow bg-amber-300" onClick={() => transform(open, to)}>
                      Verwandeln!{species.next.length > 1 && ` → ${byId(to).name} ${TYPES[byId(to).type].icon}`}
                    </button>
                  ))}
                </div>
              ) : <p className="font-bold">{e.count} / {NEEDED} bis zur Verwandlung</p>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="btn bg-sky-300" disabled={profile.companion === open} onClick={() => { sound.item(); update((p) => ({ ...p, companion: open })); }}>{profile.companion === open ? 'Begleitet dich' : 'Mitnehmen'}</button>
              <button className="btn bg-white" onClick={() => setOpen(null)}>Schließen</button>
            </div>
          </div>
        </div>
      )}

      {change && (
        <div className="overlay">
          <div className="card w-full max-w-md text-center">
            {change.done ? (
              <>
                <Creature id={change.to} glitter={change.glitter} className="pop mx-auto w-60" />
                <h2 className="text-3xl font-black">{byId(change.from).name} wurde zu {byId(change.to).name}!</h2>
                <button className="btn mt-3 bg-emerald-500 text-white" onClick={() => { sound.tap(); setChange(null); }}>Wow!</button>
              </>
            ) : (
              <>
                <Creature id={change.from} className="morph mx-auto w-60" />
                <h2 className="text-3xl font-black">Was passiert da?</h2>
                <div className="flash pointer-events-none fixed inset-0 bg-white" style={{ animationDelay: '.6s', opacity: 0 }} />
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
