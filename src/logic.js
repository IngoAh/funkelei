// Spielregeln ohne Oberfläche (in test.mjs geprüft).
import { SPECIES, TYPES, RARITY, byId } from './data.js';

export const COLS = 10;
export const ROWS = 8;
export const DIGS_PER_DAY = 12;
export const NEEDED = 5;
export const GLITTER_CHANCE = 0.1;
const PARENT_HASH = 1770158753;
export const LAYERS = ['Boden', 'Erde', 'Weicher Fels', 'Harter Stein', 'Kristall'];
export const TOOLS = { hacke: { cost: 3 }, hammer: { cost: 7 } };
export const POTIONS = { klein: { name: 'Kleiner Trank', minutes: 2 }, super: { name: 'Supertrank', minutes: 5 } };

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const msToMidnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;

function seeded(key) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// Eier sind selten: 35 % keins, 55 % eins, 8 % zwei, 2 % drei.
export const rollEggs = (r) => (r < 0.35 ? 0 : r < 0.9 ? 1 : r < 0.98 ? 2 : 3);

// Gleicher Tag = gleiche Höhlen mit gleichem Inhalt. Jeden Tag 12 von 18 Typen.
export function dailyCaves(key) {
  const rnd = seeded(key);
  const caves = [];
  let pool = [];
  while (caves.length < DIGS_PER_DAY) {
    if (!pool.length) pool = Object.keys(TYPES);
    const type = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    const id = caves.some((c) => c.type === type) ? `${type}#2` : type;
    const r = seeded(`${key}-${id}`);
    const total = 1 + Math.floor(r() * 4);
    caves.push({ id, type, total, eggs: Math.min(total, rollEggs(r())) });
  }
  return caves;
}

export function pickEgg(type, rnd = Math.random) {
  const pool = SPECIES.filter((s) => s.type === type && s.base);
  const rarities = Object.keys(RARITY).filter((r) => pool.some((s) => s.rarity === r));
  let roll = rnd() * rarities.reduce((sum, r) => sum + RARITY[r].weight, 0);
  const rarity = rarities.find((r) => (roll -= RARITY[r].weight) < 0) ?? rarities[0];
  const list = pool.filter((s) => s.rarity === rarity);
  return { type, rarity, species: list[Math.floor(rnd() * list.length)].id };
}

// total = alle Gegenstände (1-4), davon eggs Eier (auch keines), der Rest sind Tränke.
export function createDig(type, rnd = Math.random, total = 1 + Math.floor(rnd() * 4), eggs = Math.min(total, rollEggs(rnd()))) {
  const int = (n) => Math.floor(rnd() * n);
  const cells = Array.from({ length: COLS * ROWS }, () => {
    const r = rnd();
    return r < 0.3 ? 1 : r < 0.7 ? 2 : r < 0.92 ? 3 : 4;
  });
  const taken = new Set();
  const place = (size) => {
    for (;;) {
      const x = int(COLS - size + 1);
      const y = int(ROWS - size + 1);
      const spot = [];
      for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) spot.push((y + dy) * COLS + x + dx);
      if (spot.every((i) => !taken.has(i))) {
        spot.forEach((i) => taken.add(i));
        return spot;
      }
    }
  };
  const objects = Array.from({ length: total }, (_, n) => {
    if (n >= eggs) {
      const spot = place(1);
      // In Höhlen ohne Ei glitzern die Tränke.
      return { kind: rnd() < 0.7 ? 'klein' : 'super', cells: spot, ...(eggs === 0 && { hint: spot[0] }), taken: false };
    }
    const spot = place(2);
    const { rarity, species } = pickEgg(type, rnd);
    return { kind: 'ei', cells: spot, hint: spot[int(4)], rarity, species, taken: false };
  });
  return { type, cells, objects, stability: 100, status: 'graben' };
}

export function hit(dig, index, tool) {
  if (dig.status !== 'graben') return { dig, broken: [], found: [] };
  const x = index % COLS;
  const y = Math.floor(index / COLS);
  const cells = [...dig.cells];
  const broken = [];
  const damage = (i, n) => {
    if (cells[i] > 0 && (cells[i] = Math.max(0, cells[i] - n)) === 0) broken.push(i);
  };
  if (tool === 'hacke') damage(index, 2);
  else
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) damage(ny * COLS + nx, dx || dy ? 1 : 2);
      }
  const found = [];
  const objects = dig.objects.map((o) => {
    if (o.taken || !o.cells.every((i) => cells[i] === 0)) return o;
    found.push({ ...o, taken: true });
    return found.at(-1);
  });
  const stability = Math.max(0, dig.stability - TOOLS[tool].cost);
  // Zu Ende ist es erst, wenn alles gefunden ist oder die Wand einstürzt. Freigelegte Eier bleiben sicher.
  const done = stability === 0 || objects.every((o) => o.taken);
  const eggless = objects.every((o) => o.kind !== 'ei');
  const success = objects.some((o) => o.taken && (eggless || o.kind === 'ei'));
  const status = !done ? 'graben' : success ? 'gefunden' : 'eingestuerzt';
  return { dig: { ...dig, cells, objects, stability, status }, broken, found };
}

// Angefangene Grabungen aus der früheren Version weiterführen.
export function upgrade(p) {
  const d = p.dig;
  if (!d || d.objects) return p;
  const egg = { kind: 'ei', cells: d.egg, hint: d.hint, rarity: d.rarity, species: d.species, taken: d.egg.every((i) => d.cells[i] === 0) };
  const potions = d.items.map((it) => ({ kind: it.kind, cells: [it.i], taken: it.taken }));
  return { ...p, dig: { type: d.type, cells: d.cells, objects: [egg, ...potions], stability: d.stability, status: d.status } };
}

export const newProfile = (id, name, avatar) => ({
  id, name, avatar, companion: null, eggs: [], potions: { klein: 0, super: 0 }, dex: {},
  daily: { date: dayKey(), used: [] }, dig: null,
});

// Eltern-Code, nur als Prüfsumme gespeichert. Kindersicherung, kein echter Schutz.
const hash = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
export const isParentCode = (code) => hash(code) === PARENT_HASH;
export const resetDigs = (p, key = dayKey()) => ({ ...p, daily: { date: key, used: [] } });

export const usedToday = (p, key = dayKey()) => (p.daily.date === key ? p.daily.used : []);
export const entry = (p, id) => p.dex[id] ?? { count: 0, glitter: 0, total: 0, glitterSeen: false };

function gain(dex, id, glitter) {
  const e = dex[id] ?? { count: 0, glitter: 0, total: 0, glitterSeen: false };
  return { ...dex, [id]: { count: e.count + 1, glitter: e.glitter + (glitter ? 1 : 0), total: e.total + 1, glitterSeen: e.glitterSeen || glitter } };
}

export const chooseStarter = (p, id) => ({ ...p, companion: id, dex: gain(p.dex, id, false) });

export function startDig(p, caveId, key = dayKey(), rnd = Math.random) {
  const used = usedToday(p, key);
  const cave = dailyCaves(key).find((c) => c.id === caveId);
  if (p.dig || !cave || used.includes(caveId) || used.length >= DIGS_PER_DAY) return p;
  return { ...p, daily: { date: key, used: [...used, caveId] }, dig: createDig(cave.type, rnd, cave.total, cave.eggs) };
}

export function strike(p, index, tool, now = Date.now()) {
  if (!p.dig) return { profile: p, broken: [], found: [] };
  const { dig, broken, found } = hit(p.dig, index, tool);
  const potions = { ...p.potions };
  let eggs = p.eggs;
  for (const o of found) {
    if (o.kind !== 'ei') potions[o.kind]++;
    else eggs = [...eggs, { key: `${now}-${eggs.length}-${o.cells[0]}`, type: dig.type, rarity: o.rarity, species: o.species, readyAt: now + RARITY[o.rarity].minutes * 60000 }];
  }
  return { profile: { ...p, dig, potions, eggs }, broken, found };
}

export function usePotion(p, key, kind, now = Date.now()) {
  const egg = p.eggs.find((e) => e.key === key);
  if (!egg || egg.readyAt <= now || !p.potions[kind]) return p;
  return {
    ...p,
    potions: { ...p.potions, [kind]: p.potions[kind] - 1 },
    eggs: p.eggs.map((e) => (e === egg ? { ...e, readyAt: e.readyAt - POTIONS[kind].minutes * 60000 } : e)),
  };
}

export function hatch(p, key, now = Date.now(), rnd = Math.random) {
  const egg = p.eggs.find((e) => e.key === key);
  if (!egg || egg.readyAt > now) return null;
  const glitter = rnd() < GLITTER_CHANCE;
  return {
    profile: { ...p, eggs: p.eggs.filter((e) => e !== egg), dex: gain(p.dex, egg.species, glitter) },
    species: egg.species,
    glitter,
  };
}

export function evolve(p, from, to) {
  const e = entry(p, from);
  if (e.count < NEEDED || !byId(from).next.includes(to)) return null;
  const glitter = e.glitter > 0;
  // Ein Glitzer-Exemplar wird eingetauscht, weitere nur, wenn die normalen nicht reichen.
  const usedGlitter = glitter ? Math.max(1, NEEDED - (e.count - e.glitter)) : 0;
  const dex = gain({ ...p.dex, [from]: { ...e, count: e.count - NEEDED, glitter: e.glitter - usedGlitter } }, to, glitter);
  const companion = p.companion === from ? to : p.companion;
  return { profile: { ...p, dex, companion }, glitter };
}
