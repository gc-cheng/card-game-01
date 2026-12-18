// render.js — builds the DOM for cards, board creatures, hero plates and
// side clusters, and plays the floating combat numbers. The engine owns
// the truth; this file only paints it.

import { CARDS, ELEMENTS, RARITY_COLORS, cardArt, faceArt } from './cards.js';

const $ = sel => document.querySelector(sel);

export function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

function statBadges(atk, hp, maxHp) {
  return `<div class="stat atk" title="Attack">${atk}</div>
          <div class="stat hpstat${hp < maxHp ? ' hurt' : ''}" title="Health">${hp}</div>`;
}

// A full card face, as seen in hand and on the title screen.
export function cardElement(id, opts = {}) {
  const card = CARDS[id];
  const element = ELEMENTS[card.el];
  const node = el('div', `card${card.kind === 'spell' ? ' spell' : ''}`);
  node.dataset.cardId = id;
  node.innerHTML = `
    <div class="cost" title="Lantern-light cost">${card.cost}</div>
    <div class="elchip" title="${element.label}" style="background:${element.mid}">${element.glyph}</div>
    <div class="name">${card.name}<small>${card.cn}</small></div>
    <div class="art">${cardArt(id)}</div>
    <div class="text">${card.text}</div>
    ${card.kind === 'creature' ? statBadges(card.atk, card.hp, card.hp) : ''}
    <div class="rarity" title="${card.rarity}" style="background:${RARITY_COLORS[card.rarity]}"></div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}`;
  return node;
}

// A creature standing on the table.
export function minionElement(creature, opts = {}) {
  const card = CARDS[creature.id];
  const node = el('div', 'minion');
  node.dataset.uid = creature.uid;
  if (card.kw.includes('guard')) node.classList.add('guard');
  if (opts.ready) node.classList.add('ready');
  if (opts.sick) node.classList.add('sick');
  if (opts.born) node.classList.add('born');
  node.title = `${card.name} ${card.cn} — ${card.text}`;
  node.innerHTML = `
    <div class="art">${cardArt(creature.id)}</div>
    <div class="mname">${card.name}</div>
    <div class="kw">${card.kw.join(' · ') || ELEMENTS[card.el].label}</div>
    ${statBadges(creature.atk, creature.hp, creature.maxHp)}`;
  return node;
}

export function cardBackElement(tilt) {
  const node = el('div', 'back', '灯');
  node.style.transform = `rotate(${tilt}deg) translateY(${Math.abs(tilt) * 0.9}px)`;
  return node;
}

export function renderPlate(node, { face, name, cn, hp, maxHp, targetable }) {
  node.classList.toggle('targetable', !!targetable);
  node.innerHTML = `
    <div class="face">${faceArt(face)}</div>
    <div>
      <div class="who">${name}<small>${cn}</small></div>
      <div class="hp${hp <= 10 ? ' low' : ''}"><span class="heart">♥</span>${hp}<span style="font-size:16px;color:#c9b98a">/${maxHp}</span></div>
    </div>`;
}

export function renderSide(node, player, label) {
  const pips = Array.from({ length: player.maxEnergy }, (_, i) =>
    `<i class="${i < player.energy ? 'on' : ''}"></i>`).join('');
  node.innerHTML = `
    <div class="deckpile" title="${label} deck">灯<b>${player.deck.length}</b></div>
    <div class="energyLabel">🏮 ${player.energy}/${player.maxEnergy}</div>
    <div class="energy">${pips}</div>`;
}

// Floating damage / heal numbers and a lantern burst over a DOM node.
export function floaterOver(targetNode, text, kind) {
  if (!targetNode) return;
  const stage = $('#stage').getBoundingClientRect();
  const r = targetNode.getBoundingClientRect();
  const x = r.left - stage.left + r.width / 2;
  const y = r.top - stage.top + r.height / 2;
  const burst = el('div', 'burst');
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  $('#stage').appendChild(burst);
  setTimeout(() => burst.remove(), 600);
  const node = el('div', `floater ${kind}`, text);
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  $('#stage').appendChild(node);
  setTimeout(() => node.remove(), 1200);
}

export function findMinionNode(who, uid) {
  const board = who === 0 ? $('#myBoard') : $('#foeBoard');
  return board.querySelector(`[data-uid="${uid}"]`);
}

export function plateNode(who) {
  return who === 0 ? $('#myPlate') : $('#foePlate');
}

let toastTimer = null;
export function toast(message, ms = 2400) {
  const node = $('#toast');
  node.textContent = message;
  node.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.style.display = 'none'; }, ms);
}
