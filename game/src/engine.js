// engine.js — Lanternfall Duel rules: state, turns, combat, card effects
// and the opponent AI. Pure logic, no DOM: every action returns a list of
// events the renderer turns into animation, sound and floating numbers.

import { CARDS, PLAYER_DECK, OPPONENTS } from './cards.js';

export const MAX_BOARD = 6;
export const MAX_HAND = 9;
export const HERO_HP = 30;

let uidCounter = 1;

// Small seeded RNG so screenshot staging and smoke tests are deterministic.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makePlayer(deckIds, rng) {
  return {
    hp: HERO_HP, maxHp: HERO_HP,
    energy: 0, maxEnergy: 0,
    deck: shuffled(deckIds, rng), hand: [], board: [],
    fatigue: 0,
  };
}

export function newDuel(round, seed) {
  const rng = makeRng(seed ?? (Date.now() % 2147483647));
  const foe = OPPONENTS[round];
  const state = {
    round, foe, rng,
    players: [makePlayer(PLAYER_DECK, rng), makePlayer(foe.deck, rng)],
    active: 0, turn: 0, winner: null, log: [],
  };
  drawCards(state, 0, 4, []);
  drawCards(state, 1, 4, []);
  beginTurn(state, 0, []);
  return state;
}

function creatureFrom(id) {
  const c = CARDS[id];
  return { uid: uidCounter++, id, atk: c.atk, hp: c.hp, maxHp: c.hp, ready: false, sick: true };
}

export function drawCards(state, who, n, events) {
  const p = state.players[who];
  for (let i = 0; i < n; i++) {
    if (p.deck.length === 0) {
      p.fatigue += 1;
      damageHero(state, who, p.fatigue, events, 'fatigue');
    } else if (p.hand.length < MAX_HAND) {
      p.hand.push(p.deck.pop());
      events.push({ type: 'draw', who });
    } else {
      p.deck.pop();
      events.push({ type: 'burn', who });
    }
  }
}

function damageHero(state, who, amount, events, source) {
  const p = state.players[who];
  p.hp -= amount;
  events.push({ type: 'heroDamage', who, amount, source });
  checkWinner(state, events);
}

function healHero(state, who, amount, events) {
  const p = state.players[who];
  const healed = Math.min(amount, p.maxHp - p.hp);
  p.hp += healed;
  if (healed > 0) events.push({ type: 'heroHeal', who, amount: healed });
}

function checkWinner(state, events) {
  if (state.winner !== null) return;
  const [a, b] = state.players;
  if (a.hp <= 0 && b.hp <= 0) state.winner = a.hp >= b.hp ? 0 : 1;
  else if (b.hp <= 0) state.winner = 0;
  else if (a.hp <= 0) state.winner = 1;
  if (state.winner !== null) events.push({ type: 'gameOver', winner: state.winner });
}

// Remove dead creatures, firing Ember effects (which may cascade).
function sweepDeaths(state, events) {
  let again = true;
  while (again && state.winner === null) {
    again = false;
    for (let who = 0; who < 2; who++) {
      const p = state.players[who];
      const dead = p.board.filter(c => c.hp <= 0);
      if (!dead.length) continue;
      again = true;
      p.board = p.board.filter(c => c.hp > 0);
      for (const c of dead) {
        events.push({ type: 'death', who, uid: c.uid, id: c.id });
        emberEffect(state, who, c.id, events);
      }
    }
  }
}

function damageCreature(state, who, uid, amount, events) {
  const c = state.players[who].board.find(x => x.uid === uid);
  if (!c) return;
  c.hp -= amount;
  events.push({ type: 'creatureDamage', who, uid, amount });
}

function emberEffect(state, who, id, events) {
  const foe = 1 - who;
  if (id === 'koi' || id === 'koiking') drawCards(state, who, 1, events);
  if (id === 'phoenix') {
    for (const c of [...state.players[foe].board]) damageCreature(state, foe, c.uid, 2, events);
  }
}

function kindleEffect(state, who, id, events) {
  const foe = 1 - who;
  const rng = state.rng;
  if (id === 'teafox') {
    const targets = state.players[foe].board;
    if (targets.length) {
      const t = targets[Math.floor(rng() * targets.length)];
      damageCreature(state, foe, t.uid, 2, events);
    } else damageHero(state, foe, 2, events, 'kindle');
  }
  if (id === 'rabbit') healHero(state, who, 4, events);
  if (id === 'witch') {
    for (let i = 0; i < 2 && state.players[who].board.length < MAX_BOARD; i++) {
      const imp = creatureFrom('imp');
      state.players[who].board.push(imp);
      events.push({ type: 'summon', who, uid: imp.uid, id: 'imp' });
    }
  }
  if (id === 'riverlord') {
    healHero(state, who, 4, events);
    for (const c of state.players[who].board) {
      const healed = Math.min(4, c.maxHp - c.hp);
      c.hp += healed;
      if (healed > 0) events.push({ type: 'creatureHeal', who, uid: c.uid, amount: healed });
    }
  }
  if (id === 'dragon') {
    for (const c of [...state.players[foe].board]) damageCreature(state, foe, c.uid, 3, events);
    damageHero(state, foe, 3, events, 'kindle');
  }
}

export function beginTurn(state, who, events) {
  const p = state.players[who];
  state.active = who;
  if (who === 0) state.turn += 1;
  p.maxEnergy = Math.min(10, p.maxEnergy + 1);
  p.energy = p.maxEnergy;
  for (const c of p.board) { c.ready = true; c.sick = false; }
  if (state.turn > 1 || who === 1) drawCards(state, who, 1, events);
  events.push({ type: 'turnStart', who, turn: state.turn });
}

export function canPlay(state, who, handIndex) {
  const p = state.players[who];
  const id = p.hand[handIndex];
  if (!id || state.winner !== null || state.active !== who) return false;
  const card = CARDS[id];
  if (card.cost > p.energy) return false;
  if (card.kind === 'creature' && p.board.length >= MAX_BOARD) return false;
  if (card.target === 'creature' && !state.players.some(x => x.board.length)) return false;
  if (card.target === 'friendly' && !p.board.length) return false;
  return true;
}

// target: { who, uid } for a creature, { who, hero: true } for a hero, or null.
export function playCard(state, who, handIndex, target) {
  const events = [];
  if (!canPlay(state, who, handIndex)) return events;
  const p = state.players[who];
  const foe = 1 - who;
  const id = p.hand[handIndex];
  const card = CARDS[id];
  p.hand.splice(handIndex, 1);
  p.energy -= card.cost;
  events.push({ type: 'play', who, id });

  if (card.kind === 'creature') {
    const c = creatureFrom(id);
    if (card.kw.includes('swift')) { c.ready = true; c.sick = false; }
    p.board.push(c);
    events.push({ type: 'summon', who, uid: c.uid, id });
    if (card.kw.includes('kindle')) kindleEffect(state, who, id, events);
  } else if (id === 'spark') {
    if (target?.hero) damageHero(state, target.who, 3, events, 'spell');
    else if (target) damageCreature(state, target.who, target.uid, 3, events);
  } else if (id === 'tea') {
    drawCards(state, who, 2, events);
  } else if (id === 'oil' && target) {
    const c = p.board.find(x => x.uid === target.uid);
    if (c) { c.atk += 2; c.hp += 2; c.maxHp += 2; events.push({ type: 'buff', who, uid: c.uid }); }
  } else if (id === 'moonlight') {
    healHero(state, who, 8, events);
    drawCards(state, who, 1, events);
  } else if (id === 'snuff' && target) {
    const c = state.players[target.who].board.find(x => x.uid === target.uid);
    if (c) { c.hp = 0; events.push({ type: 'creatureDamage', who: target.who, uid: c.uid, amount: 99 }); }
  } else if (id === 'festival') {
    for (const c of [...state.players[foe].board]) damageCreature(state, foe, c.uid, 3, events);
  }
  sweepDeaths(state, events);
  checkWinner(state, events);
  return events;
}

export function legalAttackTargets(state, who) {
  const foe = state.players[1 - who];
  const guards = foe.board.filter(c => CARDS[c.id].kw.includes('guard'));
  if (guards.length) return guards.map(c => ({ who: 1 - who, uid: c.uid }));
  return [...foe.board.map(c => ({ who: 1 - who, uid: c.uid })), { who: 1 - who, hero: true }];
}

export function attack(state, who, attackerUid, target) {
  const events = [];
  if (state.winner !== null || state.active !== who) return events;
  const me = state.players[who];
  const foe = state.players[1 - who];
  const atk = me.board.find(c => c.uid === attackerUid);
  if (!atk || !atk.ready || atk.atk <= 0) return events;
  const legal = legalAttackTargets(state, who);
  const ok = legal.some(t => (t.hero && target.hero) || t.uid === target.uid);
  if (!ok) return events;
  atk.ready = false;
  events.push({ type: 'attack', who, uid: attackerUid, target });
  if (target.hero) {
    damageHero(state, 1 - who, atk.atk, events, 'attack');
  } else {
    const def = foe.board.find(c => c.uid === target.uid);
    if (def) {
      damageCreature(state, 1 - who, def.uid, atk.atk, events);
      damageCreature(state, who, atk.uid, def.atk, events);
    }
  }
  sweepDeaths(state, events);
  checkWinner(state, events);
  return events;
}

export function endTurn(state, who) {
  const events = [];
  if (state.winner !== null || state.active !== who) return events;
  events.push({ type: 'turnEnd', who });
  beginTurn(state, 1 - who, events);
  return events;
}

// ---- opponent AI ---------------------------------------------------------
// Greedy but readable: spend energy on the best-value plays, remove threats
// with spells, take favourable trades, push face damage when ahead or when
// lethal is on the table. `skill` (0..1) is the chance it picks its best
// move instead of a merely decent one.

function creatureValue(c) {
  const card = CARDS[c.id];
  let v = c.atk * 1.15 + c.hp + card.cost * 0.4;
  if (card.kw.includes('guard')) v += 1.2;
  if (card.kw.includes('swift')) v += 0.8;
  return v;
}

function aiPlayOnce(state, who) {
  const p = state.players[who];
  const foe = state.players[1 - who];
  const skill = state.foe.skill;
  const options = [];
  p.hand.forEach((id, i) => {
    if (!canPlay(state, who, i)) return;
    const card = CARDS[id];
    let score = card.cost * 1.6 + state.rng() * 0.6;
    let target = null;
    if (card.kind === 'creature') score += card.atk + card.hp * 0.8;
    if (id === 'spark') {
      const killable = foe.board.filter(c => c.hp <= 3).sort((a, b) => creatureValue(b) - creatureValue(a))[0];
      if (killable && creatureValue(killable) > 4) { target = { who: 1 - who, uid: killable.uid }; score += 5; }
      else if (state.players[1 - who].hp <= 3) { target = { who: 1 - who, hero: true }; score += 9; }
      else score -= 2.5; // hold removal
    }
    if (id === 'snuff') {
      const big = [...foe.board].sort((a, b) => creatureValue(b) - creatureValue(a))[0];
      if (big && creatureValue(big) > 7) { target = { who: 1 - who, uid: big.uid }; score += 6; }
      else score -= 3;
    }
    if (id === 'oil') {
      const best = [...p.board].sort((a, b) => b.hp - a.hp)[0];
      if (best) { target = { who, uid: best.uid }; score += 2.4; } else score -= 4;
    }
    if (id === 'festival') {
      const hits = foe.board.filter(c => c.hp <= 3).length;
      score += hits * 3.2 - (foe.board.length - hits);
      if (!foe.board.length) score -= 6;
    }
    if (id === 'moonlight') score += p.hp <= 16 ? 3.4 : -1.6;
    if (id === 'tea') score += p.hand.length <= 5 ? 2.2 : 0.4;
    options.push({ i, score, target });
  });
  const playable = options.filter(o => o.score > 0.4).sort((a, b) => b.score - a.score);
  if (!playable.length) return null;
  const pick = state.rng() < skill ? playable[0] : playable[Math.min(1, playable.length - 1)];
  return playCard(state, who, pick.i, pick.target);
}

function aiAttackOnce(state, who) {
  const p = state.players[who];
  const foe = state.players[1 - who];
  const skill = state.foe.skill;
  const ready = p.board.filter(c => c.ready && c.atk > 0);
  if (!ready.length) return null;
  const faceDamage = ready.reduce((s, c) => s + c.atk, 0);
  const guardsUp = foe.board.some(c => CARDS[c.id].kw.includes('guard'));
  const lethal = !guardsUp && faceDamage >= foe.hp;
  for (const atk of ready) {
    const targets = legalAttackTargets(state, who);
    let best = null;
    for (const t of targets) {
      let score;
      if (t.hero) {
        score = lethal ? 100 : atk.atk * (skill > 0.8 ? 1.25 : 0.95);
        if (foe.hp <= 12) score += 3;
      } else {
        const def = foe.board.find(c => c.uid === t.uid);
        const kills = atk.atk >= def.hp;
        const dies = def.atk >= atk.hp;
        score = (kills ? creatureValue(def) * 1.25 : def.hp * 0.25) - (dies ? creatureValue(atk) * 0.9 : 0);
        if (CARDS[def.id].kw.includes('guard')) score += 1.6;
        if (kills && !dies) score += 2.2;
      }
      score += state.rng() * (1 - skill) * 4;
      if (!best || score > best.score) best = { t, score };
    }
    if (best && best.score > -1) return attack(state, who, atk.uid, best.t);
  }
  return null;
}

// One AI action (a play, an attack, or ending the turn) so the renderer can
// animate the opponent's turn step by step. Returns null when the game ends.
export function aiStep(state, who) {
  if (state.winner !== null) return null;
  return aiPlayOnce(state, who) || aiAttackOnce(state, who) || endTurn(state, who);
}

// Runs the AI's whole turn at once (used by tests and fast-forward).
export function aiTakeTurn(state, who) {
  const events = [];
  let guard = 0;
  while (state.winner === null && state.active === who && guard++ < 40) {
    const step = aiStep(state, who);
    if (!step) break;
    events.push(...step);
  }
  return events;
}
