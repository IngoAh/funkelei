import assert from 'node:assert/strict';
import { SPECIES, TYPES, STARTERS } from './src/data.js';
import * as L from './src/logic.js';

assert.equal(new Set(SPECIES.map((s) => s.name)).size, SPECIES.length);
for (const t of Object.keys(TYPES)) assert(SPECIES.some((s) => s.type === t && s.base), t);
const day = '2026-12-26';
const caves = L.dailyCaves(day);
assert.equal(new Set(caves.map((c) => c.id)).size, 12);
assert.equal(new Set(caves.map((c) => c.type)).size, 12);
assert.equal(Object.keys(TYPES).length, 18);
assert.equal(SPECIES[79].name, 'Urfunke'); // alte Nummern bleiben
assert.deepEqual(caves, L.dailyCaves(day));
for (const c of caves) assert(c.total >= 1 && c.total <= 4 && c.eggs >= 0 && c.eggs <= c.total);

// Tageslimit
let p = L.chooseStarter(L.newProfile('a', 'Mia', 'maedchen'), STARTERS[0]);
for (const c of caves) p = { ...L.startDig(p, c.id, day), dig: null };
assert.equal(L.usedToday(p, day).length, 12);
assert.equal(L.startDig(p, caves[0].id, day).dig, null);
assert.equal(L.usedToday(p, '2026-12-27').length, 0);

// Eltern-Code setzt nur die Ausgrabungen zurück.
assert(!L.isParentCode('0000'));
assert.equal(L.usedToday(L.resetDigs(p, day), day).length, 0);

// Höhle ohne Ei: Tränke zählen als Erfolg.
let t = { ...L.newProfile('c', 'Tom', 'junge'), dig: L.createDig('stahl', Math.random, 1, 0) };
for (const i of t.dig.objects[0].cells) while (t.dig.cells[i] > 0) t = L.strike(t, i, 'hacke', 1).profile;
assert.equal(t.dig.status, 'gefunden');
assert.equal(t.eggs.length, 0);

// Vier Eier überlappen nicht und landen je genau einmal im Brutkasten.
const clear = (q) => {
  for (const o of q.dig.objects) for (const i of o.cells) while (q.dig.status === 'graben' && q.dig.cells[i] > 0) q = L.strike({ ...q, dig: { ...q.dig, stability: 100 } }, i, 'hacke', 1).profile;
  return q;
};
for (let n = 0; n < 200; n++) {
  const q = clear({ ...L.newProfile('b', 'Ben', 'junge'), dig: L.createDig('eis', Math.random, 4, 4) });
  assert.equal(new Set(q.dig.objects.flatMap((o) => o.cells)).size, 16);
  assert.equal(q.eggs.length, 4);
  assert.equal(q.dig.status, 'gefunden');
}

// Alte, angefangene Grabung wird übernommen.
const old = L.upgrade({ dig: { type: 'eis', rarity: 'haeufig', species: 1, cells: Array(80).fill(1), egg: [0, 1, 10, 11], hint: 0, items: [{ i: 5, kind: 'klein', taken: false }], stability: 50, status: 'graben' } });
assert.equal(old.dig.objects.length, 2);

// Ausgraben, Trank, Schlüpfen
p = { ...p, dig: L.createDig('feuer', Math.random, 1, 1) };
for (const i of p.dig.objects[0].cells) while (p.dig.cells[i] > 0) p = L.strike(p, i, 'hacke', 1000).profile;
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

// Balance: erst je ein Hammerschlag auf jeden Glitzer, dann gezielt freilegen.
for (const n of [1, 2, 3]) {
  let got = 0;
  for (let k = 0; k < 1000; k++) {
    let d = L.createDig('wasser', Math.random, n, n);
    for (const o of d.objects) d = L.hit(d, o.hint, 'hammer').dig;
    for (const o of d.objects) for (const i of o.cells) while (d.status === 'graben' && d.cells[i] > 0) d = L.hit(d, i, 'hacke').dig;
    got += d.objects.filter((o) => o.taken).length;
  }
  console.log(`${n} Eier: im Schnitt ${(got / 1000).toFixed(1)} geborgen`);
}
console.log(`${SPECIES.length} Wesen, alle Regeltests ok`);
