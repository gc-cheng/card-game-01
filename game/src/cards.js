// cards.js — the card pool of Lanternfall Duel and the procedural SVG
// artwork painted for every card face. No external assets: each card's
// picture is drawn by a small painter function below, tinted by element.

export const ELEMENTS = {
  fire:  { label: 'Fire',  glyph: '火', deep: '#5a1408', mid: '#a8321a', glow: '#ffb347', ink: '#ffe9c9' },
  water: { label: 'Water', glyph: '水', deep: '#06283d', mid: '#14608a', glow: '#7fd4ff', ink: '#dff4ff' },
  wood:  { label: 'Wood',  glyph: '木', deep: '#0d2b16', mid: '#2e7d46', glow: '#b6f0a0', ink: '#eaffdf' },
  moon:  { label: 'Moon',  glyph: '月', deep: '#1c1440', mid: '#4b3a9e', glow: '#d9c8ff', ink: '#f1eaff' },
};

// Keyword glossary shown on the help screen and in card text.
export const KEYWORDS = {
  guard:  { name: 'Guard',  text: 'Enemies must attack this first.' },
  swift:  { name: 'Swift',  text: 'Can attack the turn it is played.' },
  kindle: { name: 'Kindle', text: 'Triggers when played from hand.' },
  ember:  { name: 'Ember',  text: 'Triggers when it dies.' },
};

// kind: 'creature' | 'spell'. target: null | 'any' | 'creature' | 'friendly'
export const CARDS = {
  imp:      { name: 'Lantern Imp',        cn: '灯笼小妖', el: 'fire',  kind: 'creature', cost: 1, atk: 2, hp: 1, kw: [],                 text: 'A giggle inside a paper lantern.', rarity: 'common' },
  koi:      { name: 'River Koi',          cn: '河灯鲤',   el: 'water', kind: 'creature', cost: 1, atk: 1, hp: 3, kw: ['ember'],          text: 'Ember: draw a card.', rarity: 'common' },
  crane:    { name: 'Paper Crane',        cn: '纸鹤',     el: 'wood',  kind: 'creature', cost: 2, atk: 2, hp: 2, kw: ['swift'],          text: 'Swift. Folded from a love letter.', rarity: 'common' },
  lioncub:  { name: 'Stone Lion Cub',     cn: '石狮崽',   el: 'wood',  kind: 'creature', cost: 2, atk: 1, hp: 4, kw: ['guard'],          text: 'Guard. Small statue, big heart.', rarity: 'common' },
  teafox:   { name: 'Tea-Smoke Fox',      cn: '茶烟狐',   el: 'fire',  kind: 'creature', cost: 3, atk: 3, hp: 3, kw: ['kindle'],         text: 'Kindle: deal 2 damage to a random enemy.', rarity: 'rare' },
  rabbit:   { name: 'Jade Rabbit',        cn: '玉兔',     el: 'moon',  kind: 'creature', cost: 3, atk: 2, hp: 4, kw: ['kindle'],         text: 'Kindle: restore 4 Health to your hero.', rarity: 'rare' },
  bamboo:   { name: 'Bamboo Sentinel',    cn: '竹林守卫', el: 'wood',  kind: 'creature', cost: 3, atk: 2, hp: 5, kw: ['guard'],          text: 'Guard. It has stood here a hundred rains.', rarity: 'common' },
  koiking:  { name: 'Koi King',           cn: '锦鲤王',   el: 'water', kind: 'creature', cost: 4, atk: 4, hp: 4, kw: ['ember'],          text: 'Ember: draw a card.', rarity: 'rare' },
  nightcat: { name: 'Night-Watch Cat',    cn: '夜巡猫',   el: 'moon',  kind: 'creature', cost: 4, atk: 5, hp: 3, kw: ['swift'],          text: 'Swift. Nine shifts, no naps.', rarity: 'rare' },
  turtle:   { name: 'Lantern Turtle',     cn: '灯塔龟',   el: 'water', kind: 'creature', cost: 5, atk: 3, hp: 8, kw: ['guard'],          text: 'Guard. Its shell light guides boats home.', rarity: 'rare' },
  phoenix:  { name: 'Phoenix Chick',      cn: '火凤雏',   el: 'fire',  kind: 'creature', cost: 5, atk: 5, hp: 5, kw: ['ember'],          text: 'Ember: deal 2 damage to all enemy creatures.', rarity: 'epic' },
  witch:    { name: 'Thousand-Lantern Witch', cn: '千灯巫女', el: 'moon', kind: 'creature', cost: 6, atk: 5, hp: 6, kw: ['kindle'],    text: 'Kindle: summon two 1/1 Lantern Imps.', rarity: 'epic' },
  riverlord:{ name: 'River Lord',         cn: '河伯',     el: 'water', kind: 'creature', cost: 7, atk: 7, hp: 7, kw: ['kindle'],         text: 'Kindle: restore 4 Health to your hero and creatures.', rarity: 'epic' },
  dragon:   { name: 'Lantern Dragon',     cn: '灯龙',     el: 'fire',  kind: 'creature', cost: 8, atk: 8, hp: 8, kw: ['kindle'],         text: 'Kindle: deal 3 damage to all enemies.', rarity: 'legendary' },
  spark:    { name: 'Star Spark',         cn: '星火',     el: 'fire',  kind: 'spell', cost: 1, target: 'any',      text: 'Deal 3 damage.', rarity: 'common' },
  tea:      { name: 'Clear Tea',          cn: '清茶',     el: 'wood',  kind: 'spell', cost: 2, target: null,       text: 'Draw two cards.', rarity: 'common' },
  oil:      { name: 'Lantern Oil',        cn: '灯油',     el: 'fire',  kind: 'spell', cost: 2, target: 'friendly', text: 'Give a friendly creature +2/+2.', rarity: 'common' },
  moonlight:{ name: 'Moonlight Draught',  cn: '月华',     el: 'moon',  kind: 'spell', cost: 3, target: null,       text: 'Restore 8 Health to your hero. Draw a card.', rarity: 'rare' },
  snuff:    { name: 'Snuff the Wick',     cn: '熄灯',     el: 'moon',  kind: 'spell', cost: 4, target: 'creature', text: 'Destroy a creature.', rarity: 'epic' },
  festival: { name: 'Festival of Lights', cn: '万家灯火', el: 'fire',  kind: 'spell', cost: 5, target: null,       text: 'Deal 3 damage to all enemy creatures.', rarity: 'epic' },
};

export const RARITY_COLORS = { common: '#c8b98a', rare: '#5fb8e8', epic: '#c07fe8', legendary: '#ffb347' };

// Fixed 24-card decks. The three opponents climb in curve and removal.
export const PLAYER_DECK = [
  'imp', 'imp', 'koi', 'koi', 'spark', 'spark', 'crane', 'crane', 'lioncub', 'tea',
  'teafox', 'teafox', 'rabbit', 'bamboo', 'bamboo', 'oil', 'koiking', 'nightcat',
  'moonlight', 'turtle', 'phoenix', 'festival', 'witch', 'dragon',
];
export const OPPONENTS = [
  { name: 'Teahouse Keeper', cn: '茶馆掌柜', title: 'Round I — a friendly game over tea',
    skill: 0.45, face: 'keeper',
    deck: ['imp', 'koi', 'crane', 'lioncub', 'spark', 'tea', 'imp', 'koi', 'crane', 'bamboo',
           'teafox', 'rabbit', 'oil', 'koiking', 'bamboo', 'nightcat', 'tea', 'turtle', 'spark',
           'phoenix', 'moonlight', 'koiking', 'witch', 'festival'] },
  { name: 'River-Lantern Witch', cn: '河灯巫女', title: 'Round II — wishes ride the current',
    skill: 0.7, face: 'witchface',
    deck: ['imp', 'imp', 'koi', 'spark', 'crane', 'lioncub', 'teafox', 'rabbit', 'bamboo', 'tea',
           'koiking', 'nightcat', 'oil', 'snuff', 'turtle', 'phoenix', 'moonlight', 'witch',
           'festival', 'koiking', 'nightcat', 'bamboo', 'riverlord', 'dragon'] },
  { name: 'The Night Watchman', cn: '夜巡使', title: 'Round III — he snuffs every light but his own',
    skill: 0.92, face: 'watchman',
    deck: ['imp', 'spark', 'spark', 'koi', 'crane', 'lioncub', 'teafox', 'teafox', 'rabbit', 'bamboo',
           'koiking', 'nightcat', 'snuff', 'snuff', 'oil', 'turtle', 'phoenix', 'festival', 'witch',
           'moonlight', 'nightcat', 'riverlord', 'dragon', 'festival'] },
];

// ---- procedural card art -------------------------------------------------
// Every painter draws inside a 100x76 viewBox over an element-tinted sky
// with a moon, distant rooftops and hanging lanterns, then its subject.

function sky(el) {
  const e = ELEMENTS[el];
  return `<defs><linearGradient id="g${el}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${e.mid}"/><stop offset="1" stop-color="${e.deep}"/></linearGradient></defs>
    <rect width="100" height="76" fill="url(#g${el})"/>
    <circle cx="82" cy="14" r="8" fill="#fff6d8" opacity="0.92"/>
    <circle cx="79" cy="12" r="7" fill="${e.mid}" opacity="0.35"/>
    <path d="M0 76 L0 62 L14 55 L28 62 L28 76 Z M66 76 L66 64 L82 57 L100 65 L100 76 Z" fill="#000" opacity="0.28"/>
    <g stroke="${e.glow}" stroke-width="0.7" opacity="0.8"><path d="M8 0 V7 M22 0 V5 M92 0 V8"/></g>
    <g fill="${e.glow}"><ellipse cx="8" cy="10" rx="3" ry="3.8"/><ellipse cx="22" cy="8" rx="2.4" ry="3"/><ellipse cx="92" cy="11" rx="2.6" ry="3.2"/></g>`;
}

const PAINTERS = {
  imp: e => `<ellipse cx="50" cy="40" rx="17" ry="21" fill="#ffdf9e"/><path d="M36 30 Q50 36 64 30 M34 42 Q50 48 66 42 M38 54 Q50 59 62 54" stroke="#d98a2b" fill="none" stroke-width="2"/>
    <rect x="42" y="15" width="16" height="5" rx="2" fill="#8a4b16"/><path d="M50 61 v8 M45 69 h10" stroke="#d94f2b" stroke-width="2.4"/>
    <circle cx="43" cy="38" r="2.6" fill="#3a1c05"/><circle cx="57" cy="38" r="2.6" fill="#3a1c05"/>
    <path d="M43 48 Q50 53 57 48" stroke="#3a1c05" fill="none" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="38" cy="45" r="3" fill="#ff9d7a" opacity="0.7"/><circle cx="62" cy="45" r="3" fill="#ff9d7a" opacity="0.7"/>`,
  koi: e => `<path d="M18 50 Q40 28 66 38 Q84 45 78 56 Q66 70 40 64 Q20 60 18 50Z" fill="#ff8a4d"/>
    <path d="M66 38 L88 26 Q84 44 88 60 L72 54Z" fill="#ffb347"/><circle cx="34" cy="46" r="3" fill="#231105"/>
    <path d="M46 40 q6 8 0 16 M58 40 q6 8 0 16" stroke="#fff3d6" fill="none" stroke-width="3"/>
    <path d="M10 68 q8-5 16 0 q8 5 16 0 q8-5 16 0 q8 5 16 0" stroke="${e.glow}" fill="none" stroke-width="2"/>`,
  crane: () => `<path d="M20 58 L52 30 L44 58Z" fill="#f4ecd8"/><path d="M52 30 L86 16 L58 44Z" fill="#fffaf0"/>
    <path d="M44 58 L78 62 L52 66Z" fill="#e2d5b8"/><path d="M52 30 L66 44 L44 58Z" fill="#efe3c8"/>
    <circle cx="84" cy="17" r="3.4" fill="#fffaf0"/><path d="M87 17 l9 2 -9 3Z" fill="#e8a13a"/><circle cx="85" cy="16" r="1.2" fill="#222"/>`,
  lioncub: () => `<circle cx="50" cy="42" r="22" fill="#9db38a"/><circle cx="50" cy="42" r="16" fill="#c9d6ae"/>
    <g fill="#7d9668"><circle cx="32" cy="28" r="6"/><circle cx="68" cy="28" r="6"/><circle cx="30" cy="46" r="6"/><circle cx="70" cy="46" r="6"/><circle cx="50" cy="22" r="6"/></g>
    <circle cx="43" cy="40" r="2.8" fill="#22301a"/><circle cx="57" cy="40" r="2.8" fill="#22301a"/>
    <ellipse cx="50" cy="49" rx="6" ry="4.4" fill="#e8efdb"/><path d="M46 48 q4 3 8 0" stroke="#22301a" fill="none" stroke-width="2"/>
    <rect x="34" y="64" width="32" height="7" rx="2" fill="#6d8560"/>`,
  teafox: () => `<path d="M28 20 L42 34 L30 40Z M72 20 L58 34 L70 40Z" fill="#e8734a"/>
    <path d="M28 34 Q50 22 72 34 Q70 58 50 68 Q30 58 28 34Z" fill="#f58a52"/>
    <path d="M36 52 Q50 62 64 52 Q58 66 50 68 Q42 66 36 52Z" fill="#fff1de"/>
    <circle cx="41" cy="42" r="2.8" fill="#33150a"/><circle cx="59" cy="42" r="2.8" fill="#33150a"/>
    <ellipse cx="50" cy="55" rx="3.4" ry="2.6" fill="#33150a"/>
    <path d="M18 66 q6-10 0-18 M82 66 q-6-10 0-18" stroke="#ffd9a0" fill="none" stroke-width="2.4" opacity="0.85"/>`,
  rabbit: () => `<ellipse cx="42" cy="18" rx="5" ry="15" fill="#e9e2f4" transform="rotate(-9 42 18)"/>
    <ellipse cx="58" cy="18" rx="5" ry="15" fill="#e9e2f4" transform="rotate(9 58 18)"/>
    <ellipse cx="42" cy="19" rx="2.2" ry="10" fill="#f2a7c3" transform="rotate(-9 42 19)"/>
    <ellipse cx="58" cy="19" rx="2.2" ry="10" fill="#f2a7c3" transform="rotate(9 58 19)"/>
    <circle cx="50" cy="46" r="19" fill="#f6f1fc"/><circle cx="43" cy="44" r="2.7" fill="#2c1e4d"/><circle cx="57" cy="44" r="2.7" fill="#2c1e4d"/>
    <path d="M47 52 q3 2.6 6 0" stroke="#2c1e4d" fill="none" stroke-width="2"/>
    <circle cx="37" cy="51" r="3.2" fill="#f2a7c3" opacity="0.75"/><circle cx="63" cy="51" r="3.2" fill="#f2a7c3" opacity="0.75"/>
    <circle cx="72" cy="62" r="6" fill="#9fe8b0"/><path d="M72 56 q2-6 8-7" stroke="#4d9e63" fill="none" stroke-width="2.2"/>`,
  bamboo: () => `<g fill="#57a86b"><rect x="24" y="8" width="8" height="64" rx="3"/><rect x="44" y="2" width="9" height="70" rx="3"/><rect x="65" y="12" width="8" height="60" rx="3"/></g>
    <g stroke="#2e6b3e" stroke-width="2"><path d="M24 28h8 M24 50h8 M44 24h9 M44 48h9 M65 32h8 M65 54h8"/></g>
    <g fill="#8fd694"><path d="M53 14 q14-8 22-2 q-10 8-22 2Z"/><path d="M44 30 q-14-8-22-2 q10 8 22 2Z"/><path d="M73 26 q12-10 20-6 q-8 10-20 6Z"/></g>
    <circle cx="48.5" cy="38" r="2.2" fill="#12301c"/><circle cx="48.5" cy="38" r="0" fill="none"/>
    <path d="M44 58 q4.5 3 9 0" stroke="#12301c" fill="none" stroke-width="2"/>`,
  koiking: e => `<path d="M14 52 Q38 24 68 34 Q88 41 82 54 Q70 72 38 66 Q16 62 14 52Z" fill="#f2b13c"/>
    <path d="M68 34 L92 20 Q87 42 92 62 L74 54Z" fill="#ffd166"/><circle cx="32" cy="46" r="3.4" fill="#2a1a04"/>
    <path d="M44 36 q7 10 0 22 M58 36 q7 10 0 22" stroke="#fff3d6" fill="none" stroke-width="3.4"/>
    <path d="M26 30 l5-9 5 7 6-9 4 10Z" fill="#ffe08a" stroke="#c98a1e" stroke-width="1.4"/>
    <path d="M8 70 q8-5 16 0 q8 5 16 0 q8-5 16 0 q8 5 16 0" stroke="${e.glow}" fill="none" stroke-width="2"/>`,
  nightcat: () => `<path d="M30 26 L40 38 L28 42Z M70 26 L60 38 L72 42Z" fill="#3a3666"/>
    <circle cx="50" cy="46" r="20" fill="#45407a"/>
    <ellipse cx="42" cy="44" rx="3.4" ry="4.6" fill="#ffd166"/><ellipse cx="58" cy="44" rx="3.4" ry="4.6" fill="#ffd166"/>
    <ellipse cx="42" cy="44" rx="1.2" ry="3.4" fill="#171233"/><ellipse cx="58" cy="44" rx="1.2" ry="3.4" fill="#171233"/>
    <path d="M47 54 q3 2.4 6 0 M30 52 l-12-2 M31 57 l-11 2 M70 52 l12-2 M69 57 l11 2" stroke="#cfc8ff" stroke-width="1.8" fill="none"/>
    <rect x="44" y="62" width="12" height="8" rx="3" fill="#e8a13a"/><circle cx="50" cy="66" r="2" fill="#8a4b16"/>`,
  turtle: () => `<ellipse cx="48" cy="50" rx="30" ry="20" fill="#2e7d6b"/><ellipse cx="48" cy="47" rx="23" ry="15" fill="#3fa58c"/>
    <path d="M32 38 q8 6 0 14 M48 34 v26 M64 38 q-8 6 0 14 M30 47 h36" stroke="#1e5a4c" fill="none" stroke-width="2.2"/>
    <circle cx="82" cy="46" r="8" fill="#57bfa4"/><circle cx="85" cy="44" r="1.8" fill="#0c2e26"/>
    <path d="M48 32 v-9" stroke="#8a4b16" stroke-width="2.4"/><ellipse cx="48" cy="17" rx="6" ry="7.4" fill="#ffdf9e"/>
    <path d="M43 14 q5 3 10 0 M42.6 19 q5.4 3 10.8 0" stroke="#d98a2b" fill="none" stroke-width="1.6"/>
    <ellipse cx="26" cy="68" rx="8" ry="4" fill="#2e7d6b"/><ellipse cx="70" cy="68" rx="8" ry="4" fill="#2e7d6b"/>`,
  phoenix: () => `<path d="M50 66 Q30 52 26 30 Q40 40 44 34 Q42 20 50 10 Q58 20 56 34 Q60 40 74 30 Q70 52 50 66Z" fill="#f2762e"/>
    <path d="M50 62 Q38 50 37 36 Q45 43 47 38 Q46 28 50 22 Q54 28 53 38 Q55 43 63 36 Q62 50 50 62Z" fill="#ffb347"/>
    <circle cx="50" cy="44" r="9" fill="#ffd9a0"/><circle cx="46.6" cy="43" r="1.9" fill="#4d1c05"/><circle cx="53.4" cy="43" r="1.9" fill="#4d1c05"/>
    <path d="M47 49 l3 4 3-4Z" fill="#e8734a"/><path d="M50 35 q-2-8 3-12" stroke="#f2762e" fill="none" stroke-width="2.6"/>`,
  witch: () => `<path d="M50 8 L66 34 L34 34Z" fill="#4b3a9e"/><ellipse cx="50" cy="35" rx="21" ry="4.6" fill="#3a2c7d"/>
    <circle cx="50" cy="46" r="13" fill="#ffe3c2"/><path d="M37 44 Q36 62 44 68 L56 68 Q64 62 63 44 Q56 52 50 52 Q44 52 37 44Z" fill="#6b4fae"/>
    <circle cx="45" cy="45" r="2" fill="#241547"/><circle cx="55" cy="45" r="2" fill="#241547"/>
    <path d="M46 51 q4 3 8 0" stroke="#241547" fill="none" stroke-width="1.8"/>
    <g fill="#ffdf9e"><ellipse cx="18" cy="30" rx="4.6" ry="5.8"/><ellipse cx="82" cy="26" rx="4" ry="5"/><ellipse cx="24" cy="56" rx="3.6" ry="4.6"/><ellipse cx="78" cy="54" rx="4.4" ry="5.4"/></g>
    <path d="M50 8 l2.4 5 5.4.6 -4 3.8 1.1 5.4 -4.9-2.8 -4.9 2.8 1.1-5.4 -4-3.8 5.4-.6Z" fill="#ffd166"/>`,
  riverlord: e => `<path d="M22 70 Q26 40 50 36 Q74 40 78 70Z" fill="#14608a"/>
    <circle cx="50" cy="30" r="14" fill="#bfe3f2"/>
    <path d="M38 22 q-8-12-18-12 q4 10 12 14 M62 22 q8-12 18-12 q-4 10-12 14" fill="#7fd4ff"/>
    <circle cx="44" cy="29" r="2.2" fill="#06283d"/><circle cx="56" cy="29" r="2.2" fill="#06283d"/>
    <path d="M40 40 q5 12 10 14 q5-2 10-14 q-5 3-10 3 q-5 0-10-3Z" fill="#eaf7ff"/>
    <path d="M14 70 q9-6 18 0 q9 6 18 0 q9-6 18 0 q9 6 18 0" stroke="${e.glow}" fill="none" stroke-width="2.6"/>`,
  dragon: () => `<path d="M16 62 Q30 30 58 30 Q84 30 86 48 Q84 62 68 62 Q80 52 72 42 Q60 34 46 44 Q30 56 16 62Z" fill="#c93b22"/>
    <path d="M58 30 L74 12 L76 30 L88 20 L84 40 Q70 28 58 30Z" fill="#e8734a"/>
    <circle cx="76" cy="42" r="9" fill="#e0522e"/><circle cx="79" cy="40" r="2.2" fill="#fff3d6"/>
    <path d="M82 48 q6 2 4 7 M70 34 q-3-8 2-13 M60 32 q-5-7-2-13" stroke="#ffd166" fill="none" stroke-width="2.6"/>
    <ellipse cx="34" cy="58" rx="6" ry="7.6" fill="#ffdf9e"/><path d="M29 54 q5 3 10 0 M28.6 60 q5.4 3 10.8 0" stroke="#d98a2b" fill="none" stroke-width="1.7"/>
    <path d="M16 62 l-8 8 M20 56 l-10 2" stroke="#c93b22" stroke-width="3.4" stroke-linecap="round"/>`,
  spark: () => `<path d="M54 6 L34 44 L47 44 L40 70 L68 32 L54 32Z" fill="#ffd166" stroke="#e8734a" stroke-width="2"/>
    <g fill="#fff3d6"><circle cx="24" cy="22" r="2.4"/><circle cx="78" cy="18" r="2"/><circle cx="84" cy="52" r="2.6"/><circle cx="18" cy="54" r="2"/></g>`,
  tea: () => `<path d="M26 34 h44 q0 24-22 24 q-22 0-22-24Z" fill="#e9f2e2"/><path d="M70 38 q14 2 10 12 q-3 8-13 6" fill="none" stroke="#e9f2e2" stroke-width="4"/>
    <ellipse cx="48" cy="34" rx="22" ry="4.6" fill="#7fb069"/><path d="M38 26 q4-8 0-14 M52 26 q4-8 0-14" stroke="#dff0d2" fill="none" stroke-width="2.6" opacity="0.9"/>
    <ellipse cx="48" cy="64" rx="26" ry="4" fill="#cfe3c2"/><circle cx="48" cy="46" r="5" fill="#57a86b"/>`,
  oil: () => `<path d="M42 14 h16 l3 10 q10 6 10 20 q0 22-21 22 q-21 0-21-22 q0-14 10-20Z" fill="#8a5a2b"/>
    <rect x="44" y="6" width="12" height="9" rx="2" fill="#5f3c1a"/>
    <path d="M50 34 q9 12 0 20 q-9-8 0-20Z" fill="#ffb347"/><path d="M50 42 q5 7 0 12 q-5-5 0-12Z" fill="#ffe9c9"/>`,
  moonlight: () => `<path d="M64 10 a26 26 0 1 0 14 40 a20 20 0 1 1-14-40Z" fill="#f4ecd8"/>
    <g fill="#fff6d8"><path d="M26 18 l1.8 4.6 4.6 1.8 -4.6 1.8L26 31l-1.8-4.8L19.6 24.4l4.6-1.8Z"/>
    <path d="M80 56 l1.4 3.6 3.6 1.4-3.6 1.4L80 66.4l-1.4-4-3.6-1.4 3.6-1.4Z"/></g>
    <path d="M20 68 q14-8 30-2 q16 6 30-2" stroke="#d9c8ff" fill="none" stroke-width="2.4"/>`,
  snuff: () => `<ellipse cx="50" cy="46" rx="16" ry="20" fill="#5a5470"/>
    <path d="M38 34 Q50 40 62 34 M36 47 Q50 53 64 47 M40 59 Q50 64 60 59" stroke="#3c3752" fill="none" stroke-width="2"/>
    <rect x="42" y="22" width="16" height="5" rx="2" fill="#2e2a42"/>
    <path d="M50 22 q-6-8 2-13 q-1 6 4 8" stroke="#cfc8ff" fill="none" stroke-width="2.4" opacity="0.9"/>
    <circle cx="43" cy="44" r="2.4" fill="#171233"/><circle cx="57" cy="44" r="2.4" fill="#171233"/>
    <path d="M44 55 q6-3 12 0" stroke="#171233" fill="none" stroke-width="2"/>`,
  festival: () => `<path d="M4 16 Q50 30 96 14" stroke="#8a4b16" fill="none" stroke-width="2"/>
    <g><ellipse cx="18" cy="26" rx="7" ry="8.6" fill="#ffdf9e"/><ellipse cx="38" cy="31" rx="7.6" ry="9.4" fill="#ffb3a0"/>
    <ellipse cx="59" cy="31" rx="7.6" ry="9.4" fill="#ffdf9e"/><ellipse cx="80" cy="25" rx="7" ry="8.6" fill="#ffd166"/></g>
    <path d="M10 52 Q50 64 90 50" stroke="#8a4b16" fill="none" stroke-width="2"/>
    <g><ellipse cx="28" cy="61" rx="6" ry="7.4" fill="#ffd166"/><ellipse cx="50" cy="64" rx="6.6" ry="8" fill="#ffdf9e"/>
    <ellipse cx="72" cy="60" rx="6" ry="7.4" fill="#ffb3a0"/></g>`,
};

export function cardArt(id) {
  const card = CARDS[id];
  const paint = PAINTERS[id] || PAINTERS.imp;
  return `<svg viewBox="0 0 100 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(card.el)}${paint(ELEMENTS[card.el])}</svg>`;
}

// Duelist portraits for the hero plates, same painterly style.
const FACES = {
  keeper: `<circle cx="50" cy="44" r="24" fill="#f2c894"/><path d="M26 40 Q28 16 50 15 Q72 16 74 40 Q62 28 50 28 Q38 28 26 40Z" fill="#4a3421"/>
    <circle cx="41" cy="44" r="2.8" fill="#2c1c0e"/><circle cx="59" cy="44" r="2.8" fill="#2c1c0e"/>
    <path d="M42 57 Q50 62 58 57" stroke="#2c1c0e" fill="none" stroke-width="2.4"/>
    <path d="M34 52 q16 10 32 0 l-3 12 q-13 6-26 0Z" fill="#6b4a2a"/>
    <ellipse cx="84" cy="60" rx="7" ry="8.6" fill="#ffdf9e"/>`,
  witchface: `<path d="M50 4 L70 36 L30 36Z" fill="#4b3a9e"/><ellipse cx="50" cy="37" rx="26" ry="5.4" fill="#3a2c7d"/>
    <circle cx="50" cy="54" r="17" fill="#ffe3c2"/><path d="M33 50 Q32 74 44 80 L56 80 Q68 74 67 50 Q58 60 50 60 Q42 60 33 50Z" fill="#6b4fae"/>
    <circle cx="44" cy="53" r="2.4" fill="#241547"/><circle cx="56" cy="53" r="2.4" fill="#241547"/>
    <path d="M45 62 q5 3.4 10 0" stroke="#241547" fill="none" stroke-width="2"/>
    <path d="M50 4 l2.6 5.6 6 .7 -4.4 4.1 1.2 6 -5.4-3.1 -5.4 3.1 1.2-6 -4.4-4.1 6-.7Z" fill="#ffd166"/>`,
  watchman: `<ellipse cx="50" cy="30" rx="30" ry="8" fill="#232038"/><path d="M32 30 Q34 8 50 8 Q66 8 68 30Z" fill="#2e2a4a"/>
    <circle cx="50" cy="52" r="19" fill="#d9b48c"/>
    <path d="M36 46 h28" stroke="#171233" stroke-width="5"/>
    <ellipse cx="42" cy="51" rx="3" ry="2" fill="#171233"/><ellipse cx="58" cy="51" rx="3" ry="2" fill="#171233"/>
    <path d="M43 66 q7-3 14 0" stroke="#3a2812" fill="none" stroke-width="2.6"/>
    <path d="M30 78 Q50 68 70 78 L70 86 L30 86Z" fill="#232038"/>
    <ellipse cx="86" cy="64" rx="6.4" ry="7.8" fill="#ffdf9e"/>`,
  player: `<circle cx="50" cy="46" r="23" fill="#f6cf9f"/>
    <path d="M27 44 Q26 18 50 17 Q74 18 73 44 Q66 30 50 29 Q34 30 27 44Z" fill="#26355e"/>
    <circle cx="50" cy="16" r="7" fill="#26355e"/><path d="M50 9 v-6" stroke="#e8a13a" stroke-width="2.6"/>
    <ellipse cx="50" cy="2" rx="3.4" ry="4" fill="#ffdf9e"/>
    <circle cx="42" cy="46" r="2.8" fill="#1c2440"/><circle cx="58" cy="46" r="2.8" fill="#1c2440"/>
    <path d="M43 58 Q50 63 57 58" stroke="#1c2440" fill="none" stroke-width="2.4"/>
    <circle cx="36" cy="54" r="3.4" fill="#f2a7a7" opacity="0.7"/><circle cx="64" cy="54" r="3.4" fill="#f2a7a7" opacity="0.7"/>`,
};

export function faceArt(id) {
  return `<svg viewBox="0 0 100 86" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="100" height="86" fill="#1a2340"/>${FACES[id] || FACES.player}</svg>`;
}
