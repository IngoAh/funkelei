import { useState } from 'react';
import { DIGS_PER_DAY, isParentCode, resetDigs } from './logic.js';
import { sound } from './sound.js';

export default function Parents({ update, onClose }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);

  function submit(e) {
    e.preventDefault();
    const ok = isParentCode(code);
    if (ok) {
      update((p) => resetDigs(p));
      sound.win();
    }
    setResult(ok);
    setCode('');
  }

  return (
    <div className="overlay">
      <form className="card flex w-full max-w-sm flex-col gap-3 text-center" onSubmit={submit}>
        <h2 className="text-2xl font-black">Elternbereich</h2>
        <label className="font-bold" htmlFor="code">Mit dem Eltern-Code gibt es wieder {DIGS_PER_DAY} Ausgrabungen.</label>
        <input id="code" type="password" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => { setCode(e.target.value); setResult(null); }} className="min-h-14 rounded-2xl border-4 border-teal-600 bg-white px-4 text-center text-2xl font-bold select-text" />
        <p className="min-h-6 font-extrabold" aria-live="polite">{result === true ? `Erledigt: ${DIGS_PER_DAY} neue Ausgrabungen!` : result === false ? 'Der Code stimmt nicht.' : ''}</p>
        <button className="btn bg-emerald-500 text-white" disabled={!code}>Freischalten</button>
        <button type="button" className="btn bg-white" onClick={onClose}>Schließen</button>
      </form>
    </div>
  );
}
