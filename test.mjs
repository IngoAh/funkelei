import assert from 'node:assert/strict';
import { SPECIES, TYPES, STARTERS } from './src/data.js';
import * as L from './src/logic.js';

assert.equal(new Set(SPECIES.map((s) => s.name)).size, SPECIES.length);
for (const t of Object.keys(TYPES)) assert(SPECIES.some((s) => s.type === t && s.base), t);
assert.equal(new Set(L.dailyTypes('2026-12-26')).size, 6);
for (let n = 1; n <= 4; n++) assert.equal(L.createDig('eis', Math.random, n).items.length, n - 1);
for (const t of Object.keys(TYPES)) assert([1, 2, 3, 4].includes(L.itemCount('2026-12-26', t)));

// Ei zuerst gefunden: Die Grabung läuft weiter, das Ei wird genau einmal gespeichert.
let m = { ...L.newProfile('b', 'Ben', 'junge'), dig: L.createDig('eis', Math.random, 3) };
for (const i of m.dig.egg) while (m.dig.cells[i] > 0) m = L.strike(m, i, 'hacke', 1).profile;
assert.equal(m.dig.status, 'graben');
while (m.dig.status === 'graben') m = L.strike(m, 0, 'hacke', 2).profile;
assert.equal(m.dig.status, 'gefunden');
assert.equal(m.eggs.length, 1);
assert.deepEqual(L.dailyTypes('2026-12-26'), L.dailyTypes('2026-12-26'));

// Tageslimit
let p = L.chooseStarter(L.newProfile('a', 'Mia', 'maedchen'), STARTERS[0]);
for (const t of L.dailyTypes('2026-12-26')) p = { ...L.startDig(p, t, '2026-12-26'), dig: null };
assert.equal(L.usedToday(p, '2026-12-26').length, 6);
assert.equal(L.startDig(p, L.dailyTypes('2026-12-26')[0], '2026-12-26').dig, null);
assert.equal(L.usedToday(p, '2026-12-27').length, 0);

// Ausgraben, Trank, Schlüpfen
p = { ...p, dig: L.createDig('feuer', Math.random, 1) };
for (const i of p.dig.egg) while (p.dig.cells[i] > 0) p = L.strike(p, i, 'hacke', 1000).profile;
assert.equal(p.dig.status, 'gefunden');
assert.equal(p.eggs.length, 1);
const egg = p.eggs[0];
assert.equal(L.hatch(p, egg.key, 1000), null);
p = L.usePotion({ ...p, potions: { klein: 0, super: 1 } }, egg.key, 'super', 1000);
assert.equal(p.eggs[0].readyAt, egg.readyAt - 300000);
const h = L.hatch(p, egg.key, egg.readyAt, () => 0.05);
assert(h.glitter);
assert.equal(h.profile.eggs.length, 0);

// Verwandlung
const id = STARTERS[1];
const five = { ...p, companion: id, dex: { [id]: { count: 6, glitter: 1, total: 6, glitterSeen: true } } };
const to = SPECIES[id - 1].next[0];
const ev = L.evolve(five, id, to);
assert(ev.glitter);
assert.equal(ev.profile.dex[id].count, 1);
assert.equal(ev.profile.dex[to].glitter, 1);
assert.equal(ev.profile.companion, to);
assert.equal(L.evolve(ev.profile, id, to), null);

// Balance: Wie oft gelingt eine Grabung mit einfacher Strategie (erst Hammer, dann gezielt)?
let wins = 0;
for (let n = 0; n < 2000; n++) {
  let d = L.createDig('wasser', Math.random, 1);
  const spots = [11, 14, 17, 18, 41, 44, 47, 48, 71, 74, 77].sort(() => Math.random() - 0.5);
  while (d.status === 'graben') {
    const seen = d.egg.some((i) => d.cells[i] === 0) || d.cells[d.hint] < 3;
    const open = d.egg.find((i) => d.cells[i] > 0);
    if (seen) d = L.hit(d, open, 'hacke').dig;
    else d = L.hit(d, d.stability > 60 ? d.hint : (spots.pop() ?? open), 'hammer').dig;
  }
  if (d.status === 'gefunden') wins++;
}
console.log(`${SPECIES.length} Wesen, alle Regeltests ok, Erfolgsquote mit Glitzer-Hinweis: ${Math.round(wins / 20)} %`);
