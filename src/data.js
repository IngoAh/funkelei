// Alle Wesen der Funkelei-Welt. Hier kannst du Namen ändern oder neue Linien ergänzen.
export const TYPES = {
  pflanze: { name: 'Pflanze', color: '#5cb85c', dark: '#2f7d46', icon: '🌿' },
  feuer: { name: 'Feuer', color: '#ff7a45', dark: '#c2410c', icon: '🔥' },
  wasser: { name: 'Wasser', color: '#4aa8e8', dark: '#1d5fa8', icon: '💧' },
  blitz: { name: 'Blitz', color: '#ffd23f', dark: '#b7791f', icon: '⚡' },
  stein: { name: 'Gestein', color: '#b79268', dark: '#7a5a3a', icon: '🪨' },
  eis: { name: 'Eis', color: '#9fe3ee', dark: '#3a93a8', icon: '❄️' },
  luft: { name: 'Luft', color: '#b9c8ff', dark: '#6172c9', icon: '🌬️' },
  krabbel: { name: 'Krabbel', color: '#b5d33d', dark: '#6b8016', icon: '🐞' },
  nacht: { name: 'Nacht', color: '#8e79c9', dark: '#4c3a85', icon: '🌙' },
  zauber: { name: 'Zauber', color: '#ff9ccf', dark: '#b8437f', icon: '✨' },
};

export const RARITY = {
  haeufig: { name: 'Häufig', minutes: 3, weight: 55, stars: 1 },
  ungewoehnlich: { name: 'Ungewöhnlich', minutes: 6, weight: 28, stars: 2 },
  selten: { name: 'Selten', minutes: 10, weight: 14, stars: 3 },
  legendaer: { name: 'Legendär', minutes: 15, weight: 3, stars: 4 },
};

// [Typ, Seltenheit, Körperform, Kopfschmuck, Namen der Stufen]
const LINES = [
  ['pflanze', 'selten', 'rund', 'blatt', ['Moosling', 'Moosbold', 'Moosriese']],
  ['feuer', 'selten', 'tropfen', 'flamme', ['Glimmi', 'Glutbalg', 'Lohenfürst']],
  ['wasser', 'selten', 'breit', 'flosse', ['Plitschi', 'Wellbart', 'Flutkönig']],
  ['pflanze', 'haeufig', 'hoch', 'buschel', ['Halmi', 'Halmhans', 'Wiesenwart']],
  ['pflanze', 'ungewoehnlich', 'breit', 'ohren', ['Pilzpurzel', 'Pilzpascha']],
  ['feuer', 'haeufig', 'rund', 'ohren', ['Funzel', 'Fackelix', 'Feuerfex']],
  ['feuer', 'ungewoehnlich', 'hoch', 'horn', ['Kohlino', 'Schlotbock']],
  ['wasser', 'haeufig', 'tropfen', 'buschel', ['Tröpfel', 'Pfützling', 'Teichmeister']],
  ['wasser', 'ungewoehnlich', 'rund', 'fuehler', ['Blubbi', 'Blubbatz']],
  ['blitz', 'haeufig', 'rund', 'zacken', ['Zisch', 'Zapplo', 'Gewitterix']],
  ['blitz', 'ungewoehnlich', 'hoch', 'fuehler', ['Britzel', 'Voltano']],
  ['blitz', 'selten', 'breit', 'horn', ['Donni', 'Donnerbock']],
  ['stein', 'haeufig', 'breit', 'fels', ['Kiesel', 'Klotzo', 'Bergbrumm']],
  ['stein', 'ungewoehnlich', 'rund', 'horn', ['Murmo', 'Granitz']],
  ['stein', 'selten', 'hoch', 'kristall', ['Glitzko', 'Juwelon']],
  ['eis', 'haeufig', 'rund', 'kristall', ['Frostel', 'Frostino', 'Gletschgo']],
  ['eis', 'ungewoehnlich', 'tropfen', 'ohren', ['Schneeli', 'Schneeulk']],
  ['eis', 'selten', 'breit', 'zacken', ['Eiszapf', 'Eiszausel']],
  ['luft', 'haeufig', 'rund', 'feder', ['Piepsel', 'Flattrich', 'Sturmschopf']],
  ['luft', 'ungewoehnlich', 'tropfen', 'buschel', ['Wölkli', 'Wolkenwum']],
  ['luft', 'selten', 'breit', 'feder', ['Segelin', 'Himmelsgleiter']],
  ['krabbel', 'haeufig', 'breit', 'fuehler', ['Kribbel', 'Krabbolo', 'Panzerpaul']],
  ['krabbel', 'ungewoehnlich', 'hoch', 'blatt', ['Zirpi', 'Zirpador']],
  ['krabbel', 'selten', 'rund', 'horn', ['Brummel', 'Hornbrumm']],
  ['nacht', 'haeufig', 'tropfen', 'ohren', ['Huschi', 'Schattschleich', 'Mitternix']],
  ['nacht', 'ungewoehnlich', 'rund', 'zacken', ['Grübel', 'Grauslig']],
  ['nacht', 'selten', 'hoch', 'stern', ['Dösel', 'Traumtapir']],
  ['zauber', 'haeufig', 'rund', 'stern', ['Glöckli', 'Klingela', 'Sternsang']],
  ['zauber', 'ungewoehnlich', 'hoch', 'feder', ['Hexli', 'Hexolotta']],
];

export const SPECIES = [];
function add(s) {
  const entry = { id: SPECIES.length + 1, next: [], ...s };
  SPECIES.push(entry);
  return entry;
}

for (const [type, rarity, shape, top, names] of LINES) {
  let prev;
  names.forEach((name, i) => {
    const s = add({ name, type, rarity, shape, top, stage: i + 1, base: !i });
    if (prev) prev.next.push(s.id);
    prev = s;
  });
}

// Verzweigte Verwandlung: Das Kind darf aussuchen.
const wandel = add({ name: 'Wandelwicht', type: 'zauber', rarity: 'selten', shape: 'rund', top: 'ohren', stage: 1, base: true });
for (const [name, type, top] of [['Wellenwicht', 'wasser', 'flosse'], ['Funkenwicht', 'blitz', 'zacken'], ['Glutwicht', 'feuer', 'flamme']]) {
  wandel.next.push(add({ name, type, top, rarity: 'selten', shape: 'rund', stage: 2, base: false }).id);
}

for (const [name, type, shape, top] of [
  ['Frostschwinge', 'eis', 'hoch', 'kristall'],
  ['Donnerschwinge', 'blitz', 'hoch', 'zacken'],
  ['Flammenschwinge', 'feuer', 'hoch', 'flamme'],
  ['Traumwächter', 'nacht', 'tropfen', 'stern'],
  ['Urfunke', 'zauber', 'rund', 'stern'],
]) add({ name, type, shape, top, rarity: 'legendaer', stage: 3, base: true, wings: true });

export const byId = (id) => SPECIES[id - 1];
export const STARTERS = ['Moosling', 'Glimmi', 'Plitschi'].map((n) => SPECIES.find((s) => s.name === n).id);
