import { useEffect, useState } from 'react';
import { useStore } from './store.js';
import { newProfile, chooseStarter } from './logic.js';
import { byId, STARTERS, TYPES } from './data.js';
import { Avatar, Creature, Professor, Scene, Egg, PickIcon } from './art.jsx';
import { sound } from './sound.js';
import Dig from './Dig.jsx';
import Incubator from './Incubator.jsx';
import Collection from './Collection.jsx';
import Parents from './Parents.jsx';

export function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Login({ profiles, onPick, onCreate }) {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('junge');
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 p-4">
      <Scene />
      <div className="flex items-end justify-center gap-1">
        {[1, 8, 4].map((id, i) => <span key={id} className="bob" style={{ animationDelay: `${i * 0.4}s` }}><Creature id={id} className={i === 1 ? 'w-32' : 'w-24'} /></span>)}
      </div>
      <h1 className="title text-center text-5xl leading-tight">Funkelei<br />Expedition</h1>
      <form className="card flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { sound.win(); onCreate(name.trim(), avatar); } }}>
        <label className="text-xl font-extrabold" htmlFor="name">Wie heißt du?</label>
        <input id="name" value={name} maxLength={14} onChange={(e) => setName(e.target.value)} placeholder="Dein Forschername" autoComplete="off" className="min-h-14 rounded-2xl border-4 border-teal-600 bg-white px-4 text-2xl font-bold select-text" />
        <div className="grid grid-cols-2 gap-3">
          {[['junge', 'Junge'], ['maedchen', 'Mädchen']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={avatar === key} onClick={() => { sound.tap(); setAvatar(key); }} className={`btn flex flex-col items-center ${avatar === key ? 'bg-amber-300 ring-4 ring-teal-600' : 'bg-white'}`}>
              <Avatar kind={key} className="w-24" />
              {label}
            </button>
          ))}
        </div>
        <button className="btn bg-emerald-500 text-2xl text-white" disabled={!name.trim()}>Los geht’s!</button>
      </form>
      {profiles.length > 0 && (
        <div className="card">
          <p className="mb-2 font-extrabold">Schon dabei gewesen?</p>
          <div className="flex flex-wrap gap-3">
            {profiles.map((p) => (
              <button key={p.id} className="btn flex items-center gap-2 bg-white" onClick={() => { sound.tap(); onPick(p.id); }}>
                <Avatar kind={p.avatar} className="w-10" /> {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

function Welcome({ profile, onChoose }) {
  const [page, setPage] = useState(0);
  const texts = [
    `Hallo ${profile.name}! Ich bin Professorin Linde. Willkommen zur Großen Funkelei-Ausgrabung!`,
    'Jeden Tag darfst du 12-mal graben. Unter den Steinen liegen Eier. Aber Vorsicht: Die Wand hält nicht ewig!',
    'Im Brutkasten schlüpfen kleine Wesen. Hast du 5 gleiche, kannst du sie verwandeln.',
    'Allein geht niemand auf Expedition. Wer soll dein treuer Begleiter sein?',
  ];
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-end gap-3 p-4">
      <Scene />
      <Professor className="bob mx-auto w-48" />
      {page === 3 && (
        <div className="grid grid-cols-3 gap-3">
          {STARTERS.map((id) => (
            <button key={id} className="btn flex flex-col items-center bg-white px-1" onClick={() => { sound.win(); onChoose(id); }}>
              <Creature id={id} className="pop w-full max-w-36" />
              {byId(id).name}
              <span className="text-sm">{TYPES[byId(id).type].icon} {TYPES[byId(id).type].name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="rounded-2xl border-8 border-double border-slate-600 bg-white p-4 text-xl font-bold">
        <p>{texts[page]}</p>
        {page < 3 && <button className="btn mt-3 ml-auto block bg-sky-400" onClick={() => { sound.tap(); setPage(page + 1); }}>Weiter ▶</button>}
      </div>
    </main>
  );
}

export default function App() {
  const [state, setState, saveFailed] = useStore();
  const [tab, setTab] = useState('graben');
  const [cheer, setCheer] = useState(0);
  const [parents, setParents] = useState(false);
  const now = useNow();
  const profile = state.profiles[state.active];

  // Nimmt ein neues Profil oder eine Funktion, die das bisherige verändert.
  const update = (change) =>
    setState((s) => ({ ...s, profiles: { ...s.profiles, [s.active]: typeof change === 'function' ? change(s.profiles[s.active]) : change } }));

  if (!profile)
    return (
      <Login
        profiles={Object.values(state.profiles)}
        onPick={(id) => { setTab('graben'); setState((s) => ({ ...s, active: id })); }}
        onCreate={(name, avatar) => {
          const id = `p${Date.now()}`;
          setTab('graben');
          setState((s) => ({ active: id, profiles: { ...s.profiles, [id]: newProfile(id, name, avatar) } }));
        }}
      />
    );
  if (!profile.companion) return <Welcome profile={profile} onChoose={(id) => update((p) => chooseStarter(p, id))} />;

  const ready = profile.eggs.filter((e) => e.readyAt <= now).length;
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-3 p-3 pb-28">
      <Scene cave={tab === 'graben'} />
      <header className="card flex items-center gap-3 !rounded-full !py-2">
        <Avatar kind={profile.avatar} className="w-12" />
        <div className="mr-auto">
          <p className="text-xl font-black">{profile.name}</p>
          <button className="min-h-10 text-sm font-bold underline" onClick={() => setState((s) => ({ ...s, active: null }))}>Profil wechseln</button>
          <button className="ml-4 min-h-10 text-sm font-bold underline" onClick={() => setParents(true)}>Eltern</button>
        </div>
        <button aria-label="Begleiter jubeln lassen" className="rounded-full border-[3px] border-[#33264f] bg-sky-200 p-1" onClick={() => { sound.item(); setCheer(cheer + 1); }}>
          <span key={cheer} className={`block ${cheer ? 'cheer' : 'bob'}`}><Creature id={profile.companion} className="w-16" /></span>
        </button>
      </header>
      {parents && <Parents update={update} onClose={() => setParents(false)} />}
      {saveFailed && <p className="card text-center font-bold text-red-700">Speichern klappt gerade nicht. Bitte einen Erwachsenen um Hilfe.</p>}
      {tab === 'graben' && <Dig profile={profile} update={update} now={now} />}
      {tab === 'brut' && <Incubator profile={profile} update={update} now={now} />}
      {tab === 'sammlung' && <Collection profile={profile} update={update} />}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-3 border-t-4 border-[#33264f] bg-[#fffaf0] p-3 pb-[max(.5rem,env(safe-area-inset-bottom))]">
        {[['graben', 'Graben', <PickIcon className="h-9 w-9" />], ['brut', 'Brutkasten', <Egg type="feuer" rarity="haeufig" className="h-9 w-8" />], ['sammlung', 'Sammlung', <Creature id={profile.companion} className="h-9 w-9" />]].map(([key, label, icon]) => (
          <button key={key} aria-current={tab === key} className={`btn relative flex flex-col items-center px-1 leading-none ${tab === key ? 'bg-amber-300' : 'bg-white'}`} onClick={() => { sound.tap(); setTab(key); }}>
            {icon}
            {label}
            {key === 'brut' && ready > 0 && <span className="pop absolute -top-2 right-1 rounded-full bg-red-600 px-2 text-white">{ready}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
