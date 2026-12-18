// main.js — Lanternfall Duel flow: screens, input (mouse + keyboard), the
// animated opponent turn, and deterministic screenshot staging (?shot=).

import { CARDS, OPPONENTS } from './cards.js';
import {
  newDuel, canPlay, playCard, attack, endTurn, aiStep, legalAttackTargets,
} from './engine.js';
import {
  el, cardElement, minionElement, cardBackElement, renderPlate, renderSide,
  floaterOver, findMinionNode, plateNode, toast,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = sel => document.querySelector(sel);
const sleep = ms => new Promise(r => setTimeout(r, ms));

let state = null;
let round = 0;
let busy = false;               // true while the AI turn animates
let selectedAttacker = null;    // uid of my creature chosen to attack
let pendingSpell = null;        // { handIndex, target } awaiting a target click
let bornUids = new Set();       // creatures to animate in on next render
let stats = { turns: 0, played: 0, damage: 0, slain: 0 };
let lastLog = '';

const ROMAN = ['I', 'II', 'III'];

// ---- decoration ----------------------------------------------------------

function hangLanterns() {
  const wrap = $('#lanterns');
  const spots = [
    [4, 34, 30], [11, 58, 40], [19, 26, 24], [30, 46, 34], [42, 20, 22],
    [55, 40, 30], [67, 24, 24], [78, 52, 38], [88, 30, 26], [95, 60, 42],
  ];
  for (const [x, len, size] of spots) {
    const hang = el('div', 'hang');
    hang.style.left = `${x}%`;
    hang.style.height = `${len}px`;
    const bulb = el('i');
    bulb.style.width = `${size}px`;
    bulb.style.height = `${size * 1.22}px`;
    bulb.style.top = `${len}px`;
    bulb.style.animationDelay = `${(x % 7) * 0.6}s`;
    hang.appendChild(bulb);
    wrap.appendChild(hang);
  }
}

function fanPreview() {
  const wrap = $('#fanPreview');
  const ids = ['koiking', 'witch', 'dragon', 'phoenix', 'nightcat'];
  ids.forEach((id, i) => {
    const card = cardElement(id);
    const tilt = (i - 2) * 9;
    card.style.transform = `rotate(${tilt}deg) translateY(${Math.abs(i - 2) * 12}px)`;
    wrap.appendChild(card);
  });
}

// ---- rendering -----------------------------------------------------------

function bannerText() {
  if (!state) return 'Lanternfall Duel';
  if (state.winner !== null) return state.winner === 0 ? '🏮 Your lantern burns brightest' : '🌑 Your light is snuffed';
  const foe = OPPONENTS[round];
  return state.active === 0
    ? `Turn ${state.turn} · Your move`
    : `Turn ${state.turn} · ${foe.name} is thinking…`;
}

function render() {
  if (!state) return;
  const [me, foeP] = state.players;
  const foe = OPPONENTS[round];
  $('#roundChip').textContent = `Round ${ROMAN[round]} · ${foe.name} ${foe.cn}`;
  $('#banner').textContent = bannerText();
  $('#log').textContent = lastLog;

  const heroTargetable = !busy && state.active === 0 && state.winner === null &&
    ((selectedAttacker && legalAttackTargets(state, 0).some(t => t.hero)) ||
     (pendingSpell && CARDS[me.hand[pendingSpell.handIndex]]?.target === 'any'));
  renderPlate($('#foePlate'), {
    face: foe.face, name: foe.name, cn: foe.cn,
    hp: Math.max(0, foeP.hp), maxHp: foeP.maxHp, targetable: heroTargetable,
  });
  renderPlate($('#myPlate'), {
    face: 'player', name: 'You, the Lantern Keeper', cn: '守灯人',
    hp: Math.max(0, me.hp), maxHp: me.maxHp,
    targetable: !busy && pendingSpell && CARDS[me.hand[pendingSpell.handIndex]]?.target === 'any',
  });
  renderSide($('#foeSide'), foeP, 'Rival');
  renderSide($('#mySide'), me, 'Your');

  // rival hand as fanned card backs
  const foeHand = $('#foeHand');
  foeHand.innerHTML = '';
  foeP.hand.forEach((_, i) => {
    const tilt = (i - (foeP.hand.length - 1) / 2) * 7;
    foeHand.appendChild(cardBackElement(tilt));
  });

  renderBoard($('#foeBoard'), 1);
  renderBoard($('#myBoard'), 0);

  // my hand, fanned, playable cards glowing
  const hand = $('#myHand');
  hand.innerHTML = '';
  me.hand.forEach((id, i) => {
    const card = cardElement(id, { key: i + 1 });
    const tilt = (i - (me.hand.length - 1) / 2) * 4.5;
    card.style.transform = `rotate(${tilt}deg) translateY(${Math.abs(i - (me.hand.length - 1) / 2) * 7}px)`;
    const playable = !busy && canPlay(state, 0, i);
    card.classList.add(playable ? 'playable' : 'unplayable');
    if (pendingSpell?.handIndex === i) card.classList.add('selected');
    card.addEventListener('click', () => onHandCard(i));
    hand.appendChild(card);
  });

  const endBtn = $('#endTurn');
  endBtn.disabled = busy || state.active !== 0 || state.winner !== null;
  endBtn.textContent = busy ? 'Rival’s turn…' : 'End Turn ⏎';

  const hint = $('#hintBar');
  if (pendingSpell) {
    hint.textContent = `Choose a target for ${CARDS[me.hand[pendingSpell.handIndex]].name} — Esc to cancel`;
    hint.style.display = 'block';
  } else if (selectedAttacker) {
    hint.textContent = 'Choose who to attack — red outlines are legal targets · Esc to cancel';
    hint.style.display = 'block';
  } else {
    hint.style.display = 'none';
  }
  bornUids = new Set();
}

function renderBoard(node, who) {
  node.innerHTML = '';
  const p = state.players[who];
  const myTurn = !busy && state.active === 0 && state.winner === null;
  const attackTargets = selectedAttacker ? legalAttackTargets(state, 0) : [];
  for (const creature of p.board) {
    const ready = who === 0 && myTurn && creature.ready && creature.atk > 0;
    const minion = minionElement(creature, {
      ready, sick: creature.sick && who === state.active, born: bornUids.has(creature.uid),
    });
    if (creature.uid === selectedAttacker) minion.classList.add('selected');
    if (who === 1 && attackTargets.some(t => t.uid === creature.uid)) minion.classList.add('targetable');
    if (pendingSpell) {
      const kind = CARDS[state.players[0].hand[pendingSpell.handIndex]]?.target;
      if (kind === 'creature' || kind === 'any') minion.classList.add('targetable');
      if (kind === 'friendly' && who === 0) minion.classList.add('friendly-target');
    }
    minion.addEventListener('click', () => onMinion(who, creature.uid));
    node.appendChild(minion);
  }
}

// ---- event animation -----------------------------------------------------

function captureRects() {
  const rects = new Map();
  document.querySelectorAll('.minion').forEach(n => rects.set(`m${n.dataset.uid}`, n.getBoundingClientRect()));
  rects.set('plate0', plateNode(0).getBoundingClientRect());
  rects.set('plate1', plateNode(1).getBoundingClientRect());
  return rects;
}

function floaterAt(rect, text, kind) {
  if (!rect) return;
  const stage = $('#stage').getBoundingClientRect();
  const burst = el('div', 'burst');
  burst.style.left = `${rect.left - stage.left + rect.width / 2}px`;
  burst.style.top = `${rect.top - stage.top + rect.height / 2}px`;
  $('#stage').appendChild(burst);
  setTimeout(() => burst.remove(), 600);
  const node = el('div', `floater ${kind}`, text);
  node.style.left = burst.style.left;
  node.style.top = burst.style.top;
  $('#stage').appendChild(node);
  setTimeout(() => node.remove(), 1200);
}

function describe(events) {
  for (const e of events) {
    if (e.type === 'play') lastLog = `${e.who === 0 ? 'You play' : OPPONENTS[round].name + ' plays'} ${CARDS[e.id].name} ${CARDS[e.id].cn}.`;
    if (e.type === 'attack') lastLog = e.target.hero
      ? `${e.who === 0 ? 'Your creature strikes' : 'A creature strikes you'} directly!`
      : 'Creatures clash under the lanterns!';
    if (e.type === 'death') lastLog = `${CARDS[e.id].name} fades like a spent wick.`;
    if (e.type === 'fatigue') lastLog = 'The deck is empty — the dark closes in.';
  }
}

// Apply floaters/sound for events after a render, using pre-action rects
// for anything that died or was removed.
function animateEvents(events, rectsBefore) {
  describe(events);
  for (const e of events) {
    if (e.type === 'summon') bornUids.add(e.uid);
    if (e.type === 'play') { CARDS[e.id].kind === 'spell' ? sfx.spell() : sfx.play(); if (e.who === 0) stats.played++; }
    if (e.type === 'draw' && e.who === 0) sfx.draw();
    if (e.type === 'attack') {
      sfx.attack();
      const node = findMinionNode(e.who, e.uid);
      if (node) node.classList.add(e.who === 0 ? 'lunge-up' : 'lunge-down');
    }
    if (e.type === 'creatureDamage' && e.amount < 90) {
      floaterAt(rectsBefore.get(`m${e.uid}`) || findMinionNode(e.who, e.uid)?.getBoundingClientRect(), `-${e.amount}`, 'dmg');
      if (e.who === 1) stats.damage += e.amount;
    }
    if (e.type === 'heroDamage') {
      floaterAt(rectsBefore.get(`plate${e.who}`), `-${e.amount}`, 'dmg');
      plateNode(e.who).classList.add('shake');
      setTimeout(() => plateNode(e.who).classList.remove('shake'), 500);
      sfx.hurt();
      if (e.who === 1) stats.damage += e.amount;
    }
    if (e.type === 'heroHeal') { floaterOver(plateNode(e.who), `+${e.amount}`, 'heal'); sfx.heal(); }
    if (e.type === 'creatureHeal') floaterOver(findMinionNode(e.who, e.uid), `+${e.amount}`, 'heal');
    if (e.type === 'buff') floaterOver(findMinionNode(e.who, e.uid), '+2/+2', 'buff');
    if (e.type === 'death') { sfx.death(); if (e.who === 1) stats.slain++; }
    if (e.type === 'turnStart' && e.who === 0) { sfx.turn(); stats.turns = e.turn; }
  }
}

// Run one engine action: snapshot rects, mutate, render, animate.
function act(actionFn) {
  const rects = captureRects();
  const events = actionFn();
  render();
  animateEvents(events, rects);
  render(); // refresh log/banner after describe()
  if (state.winner !== null) setTimeout(showEnd, 1100);
  return events;
}

// ---- player input --------------------------------------------------------

function clearSelection() {
  selectedAttacker = null;
  pendingSpell = null;
}

function onHandCard(i) {
  if (busy || !state || state.active !== 0 || state.winner !== null) return;
  if (!canPlay(state, 0, i)) { sfx.error(); toast('Not enough lantern-light, or no room on the table.'); return; }
  const card = CARDS[state.players[0].hand[i]];
  clearSelection();
  if (card.target) {
    pendingSpell = { handIndex: i };
    render();
    return;
  }
  act(() => playCard(state, 0, i, null));
}

function onMinion(who, uid) {
  if (busy || !state || state.active !== 0 || state.winner !== null) return;
  if (pendingSpell) {
    const kind = CARDS[state.players[0].hand[pendingSpell.handIndex]].target;
    const ok = kind === 'creature' || kind === 'any' || (kind === 'friendly' && who === 0);
    if (!ok) { sfx.error(); return; }
    const { handIndex } = pendingSpell;
    clearSelection();
    act(() => playCard(state, 0, handIndex, { who, uid }));
    return;
  }
  if (who === 0) {
    const creature = state.players[0].board.find(c => c.uid === uid);
    if (creature?.ready && creature.atk > 0) {
      selectedAttacker = selectedAttacker === uid ? null : uid;
      render();
    } else if (creature?.sick) {
      toast(`${CARDS[creature.id].name} just arrived — it attacks next turn (Swift aside).`);
    }
    return;
  }
  if (selectedAttacker) {
    const attacker = selectedAttacker;
    clearSelection();
    act(() => attack(state, 0, attacker, { who: 1, uid }));
  }
}

function onPlate(who) {
  if (busy || !state || state.active !== 0 || state.winner !== null) return;
  if (pendingSpell && CARDS[state.players[0].hand[pendingSpell.handIndex]].target === 'any') {
    const { handIndex } = pendingSpell;
    clearSelection();
    act(() => playCard(state, 0, handIndex, { who, hero: true }));
    return;
  }
  if (who === 1 && selectedAttacker) {
    const attacker = selectedAttacker;
    clearSelection();
    act(() => attack(state, 0, attacker, { who: 1, hero: true }));
  }
}

async function onEndTurn() {
  if (busy || !state || state.active !== 0 || state.winner !== null) return;
  clearSelection();
  busy = true;
  act(() => endTurn(state, 0));
  await sleep(750);
  let guard = 0;
  while (state.winner === null && state.active === 1 && guard++ < 40) {
    act(() => aiStep(state, 1) || []);
    await sleep(820);
  }
  busy = false;
  render();
}

// ---- screens & flow ------------------------------------------------------

function startDuel(nextRound, seed) {
  round = nextRound;
  stats = { turns: 1, played: 0, damage: 0, slain: 0 };
  clearSelection();
  busy = false;
  state = newDuel(round, seed);
  const foe = OPPONENTS[round];
  lastLog = `${foe.title}. You hold the first light.`;
  $('#titleScreen').classList.remove('show');
  $('#endScreen').classList.remove('show');
  render();
  if (!new URLSearchParams(location.search).has('shot')) toast(`${foe.name} ${foe.cn} — ${foe.title}`, 3000);
}

function showEnd() {
  const won = state.winner === 0;
  const foe = OPPONENTS[round];
  const finalRound = round === OPPONENTS.length - 1;
  $('#endTitle').innerHTML = won
    ? (finalRound ? '🏮 Festival Lit!<span class="cn">万家灯火</span>' : 'Victory<span class="cn">胜</span>')
    : 'Snuffed Out<span class="cn">熄</span>';
  $('#endText').textContent = won
    ? (finalRound
        ? 'The Night Watchman bows and hangs his lantern beside yours. Every street in the festival glows — because you kept the light.'
        : `${foe.name} bows across the table. “Another round, Keeper — the night is young.”`)
    : `${foe.name} trims the last wick and the table goes dark. Shuffle up and relight.`;
  $('#endStats').innerHTML = `
    <div><b>${stats.turns}</b>turns</div>
    <div><b>${stats.played}</b>cards played</div>
    <div><b>${stats.damage}</b>damage dealt</div>
    <div><b>${stats.slain}</b>creatures felled</div>
    <div><b>${Math.max(0, state.players[0].hp)}</b>health left</div>`;
  $('#nextBtn').textContent = won && !finalRound ? `Next: ${OPPONENTS[round + 1].name} ▶` : 'Play the festival again ▶';
  $('#endScreen').classList.add('show');
  won ? sfx.victory() : sfx.defeat();
}

// ---- keyboard ------------------------------------------------------------

function onKey(e) {
  if (e.key === 'm' || e.key === 'M') { toggleSound(); return; }
  if ($('#helpScreen').classList.contains('show')) {
    if (e.key === 'Escape' || e.key === 'Enter') $('#helpScreen').classList.remove('show');
    return;
  }
  if (!state || busy || state.active !== 0 || state.winner !== null) return;
  if (e.key >= '1' && e.key <= '9') { onHandCard(Number(e.key) - 1); return; }
  if (e.key === 'Escape') { clearSelection(); render(); return; }
  if (e.key === 'e' || e.key === 'E') { onEndTurn(); return; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const ready = state.players[0].board.filter(c => c.ready && c.atk > 0);
    if (!ready.length) return;
    const idx = ready.findIndex(c => c.uid === selectedAttacker);
    const next = e.key === 'ArrowRight'
      ? ready[(idx + 1) % ready.length]
      : ready[(idx - 1 + ready.length) % ready.length];
    selectedAttacker = next.uid;
    pendingSpell = null;
    render();
    e.preventDefault();
    return;
  }
  if ((e.key === 'Tab' || e.key === 'Enter') && selectedAttacker) {
    const targets = legalAttackTargets(state, 0);
    if (!targets.length) return;
    if (e.key === 'Enter') {
      const attacker = selectedAttacker;
      const target = targets[0];
      clearSelection();
      act(() => attack(state, 0, attacker, target));
    } else {
      // Tab rotates the legal target list by re-selecting: attack the
      // highlighted-first target on Enter; Tab just pulses the outlines.
      document.querySelectorAll('.targetable').forEach(n => {
        n.style.outlineWidth = '5px';
        setTimeout(() => { n.style.outlineWidth = ''; }, 260);
      });
    }
    e.preventDefault();
  }
}

function toggleSound() {
  setMuted(!isMuted());
  $('#soundBtn').textContent = isMuted() ? '♪ Sound off' : '♪ Sound on';
}

// ---- screenshot staging --------------------------------------------------
// ?shot=title|duel|victory|defeat&seed=n builds a deterministic scene so
// screenshots are real renders of the game's own code.

function stageDuel(seed) {
  startDuel(1, seed);
  const [me, foeP] = state.players;
  const put = (p, id, ready, hurt = 0) => {
    const card = CARDS[id];
    p.board.push({
      uid: 9000 + p.board.length * 7 + (p === foeP ? 3 : 0) + id.length,
      id, atk: card.atk, hp: card.hp - hurt, maxHp: card.hp, ready, sick: !ready,
    });
  };
  me.board = []; foeP.board = [];
  put(me, 'bamboo', true); put(me, 'teafox', true, 1); put(me, 'koiking', true); put(me, 'crane', false);
  put(foeP, 'turtle', true, 3); put(foeP, 'nightcat', true); put(foeP, 'imp', true);
  me.hp = 24; foeP.hp = 17;
  me.maxEnergy = 7; me.energy = 5;
  foeP.maxEnergy = 7; foeP.energy = 2;
  me.hand = ['spark', 'witch', 'oil', 'phoenix', 'tea'];
  foeP.hand = ['snuff', 'festival', 'rabbit', 'dragon'];
  me.deck = me.deck.slice(0, 13); foeP.deck = foeP.deck.slice(0, 12);
  state.turn = 7; state.active = 0;
  stats = { turns: 7, played: 11, damage: 23, slain: 4 };
  lastLog = 'Tea-Smoke Fox singes the Lantern Turtle. Your move, Keeper.';
  selectedAttacker = me.board[2].uid; // Koi King ready, Guard must be answered
  render();
  // a breath of drama for the cover shot: fresh damage + a heal tick
  setTimeout(() => {
    floaterOver(findMinionNode(1, foeP.board[0].uid), '-3', 'dmg');
    floaterOver(findMinionNode(0, me.board[0].uid), '+4', 'heal');
  }, 320);
}

function stageEnd(won, seed) {
  startDuel(won ? 2 : 1, seed);
  const [me, foeP] = state.players;
  me.board = []; foeP.board = [];
  const put = (p, id, hurt = 0) => {
    const card = CARDS[id];
    p.board.push({ uid: 9500 + p.board.length * 11 + id.length, id, atk: card.atk, hp: card.hp - hurt, maxHp: card.hp, ready: false, sick: false });
  };
  if (won) {
    put(me, 'dragon'); put(me, 'witch'); put(me, 'phoenix', 2); put(me, 'imp'); put(me, 'imp');
    put(foeP, 'bamboo', 4);
    me.hp = 14; foeP.hp = 0; state.winner = 0;
    stats = { turns: 11, played: 19, damage: 41, slain: 9 };
  } else {
    put(foeP, 'dragon'); put(foeP, 'nightcat'); put(foeP, 'turtle', 2);
    put(me, 'koi', 2);
    me.hp = 0; foeP.hp = 19; state.winner = 1;
    stats = { turns: 9, played: 14, damage: 18, slain: 3 };
  }
  me.hand = ['spark', 'tea']; foeP.hand = ['oil', 'crane', 'imp'];
  me.maxEnergy = 9; me.energy = 3; foeP.maxEnergy = 9; foeP.energy = 1;
  state.turn = stats.turns;
  render();
  showEnd();
}

// ---- boot ----------------------------------------------------------------

function boot() {
  hangLanterns();
  fanPreview();
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 7);

  $('#startBtn').addEventListener('click', () => { sfx.play(); startDuel(0); });
  $('#titleHelpBtn').addEventListener('click', () => $('#helpScreen').classList.add('show'));
  $('#helpBtn').addEventListener('click', () => $('#helpScreen').classList.add('show'));
  $('#helpCloseBtn').addEventListener('click', () => $('#helpScreen').classList.remove('show'));
  $('#soundBtn').addEventListener('click', toggleSound);
  $('#restartBtn').addEventListener('click', () => { if (state) startDuel(round); });
  $('#endTurn').addEventListener('click', onEndTurn);
  $('#foePlate').addEventListener('click', () => onPlate(1));
  $('#myPlate').addEventListener('click', () => onPlate(0));
  $('#nextBtn').addEventListener('click', () => {
    const won = state.winner === 0;
    startDuel(won && round < OPPONENTS.length - 1 ? round + 1 : 0);
  });
  $('#againBtn').addEventListener('click', () => startDuel(0));
  document.addEventListener('keydown', onKey);

  if (shot === 'duel') stageDuel(seed);
  else if (shot === 'victory') stageEnd(true, seed);
  else if (shot === 'defeat') stageEnd(false, seed);
  else {
    // title over a quietly staged table so the backdrop is alive
    stageDuel(seed);
    selectedAttacker = null;
    render();
    $('#titleScreen').classList.add('show');
  }
  // hooks for the smoke test
  window.__lanternfall = { get state() { return state; }, startDuel, onEndTurn, onHandCard, onMinion };
}

boot();
