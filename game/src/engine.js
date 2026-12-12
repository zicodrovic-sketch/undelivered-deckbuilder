// The run engine for UNDELIVERED: map generation, turn-based card combat,
// rewards, shops, rests and events. Pure logic with no DOM access, so the
// same code that runs in the browser is driven headlessly by an autopilot
// to prove runs can be won, can be lost, and never soft-lock.
//
// Every mutating call returns a list of effect events ({kind, ...}) that the
// renderer turns into floating numbers, shakes and sounds.

import { makeRng } from './random.js';
import {
  CARDS, STARTER_DECK, REWARD_POOL, ENEMIES, RELICS, EVENTS,
  PLAYER_MAX_HP, MAP_ROWS, BOSS_ROW,
} from './data.js';

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.up) return { ...base, fx: base.fx, cost: base.cost, text: base.text };
  return {
    ...base,
    fx: { ...base.fx, ...(base.up || {}) },
    cost: base.upCost ?? base.cost,
    text: base.upText || base.text,
    name: base.name + '+',
  };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed: String(seed),
    rng,
    screen: 'title',
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    gold: 45,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    map: generateMap(rng),
    nodeId: null,
    floor: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    restDone: false,
    message: '',
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    removeCost: 60,
    seenEvents: [],
  };
  return state;
}

// ---- the branching map of misfiled districts ----

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    const cols = rng.sample([0, 1, 2, 3, 4, 5, 6], count).sort((a, b) => a - b);
    rows.push(cols.map((col, i) => ({
      id: `r${row}n${i}`, row, col, type: nodeType(rng, row), next: [], visited: false,
    })));
  }
  const boss = { id: 'boss', row: BOSS_ROW, col: 3, type: 'boss', next: [], visited: false };
  const all = [...rows.flat(), boss];
  const byId = Object.fromEntries(all.map((n) => [n.id, n]));
  for (let row = 0; row < MAP_ROWS; row++) {
    const nextRow = row === MAP_ROWS - 1 ? [boss] : rows[row + 1];
    for (const node of rows[row]) {
      const sorted = nextRow.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
      if (sorted[2] && rng.chance(0.18)) node.next.push(sorted[2].id);
    }
    // every node in the next row must be reachable from somewhere
    for (const target of nextRow) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = rows[row].slice()
          .sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, boss, byId };
}

function nodeType(rng, row) {
  if (row === 0) return 'combat';
  if (row === MAP_ROWS - 1) return 'rest'; // breathe before the Engine
  const roll = rng.next();
  if (row >= 4 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (row >= 2 && roll < 0.42) return 'shop';
  if (row >= 3 && roll < 0.52) return 'rest';
  return 'combat';
}

export function availableNodes(state) {
  if (!state.nodeId) return state.map.rows[0];
  const here = state.map.byId[state.nodeId];
  return here.next.map((id) => state.map.byId[id]);
}

// ---- entering rooms ----

export function enterNode(state, node) {
  node.visited = true;
  state.nodeId = node.id;
  state.floor = node.row + 1;
  state.restDone = false;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(state, encounterFor(state, node));
    state.screen = 'combat';
  } else if (node.type === 'shop') {
    state.shop = makeShop(state);
    state.screen = 'shop';
  } else if (node.type === 'event') {
    const fresh = EVENTS.filter((e) => !state.seenEvents.includes(e.id));
    const ev = state.rng.pick(fresh.length ? fresh : EVENTS);
    state.seenEvents.push(ev.id);
    state.event = { def: ev, resolved: null };
    state.screen = 'event';
  } else {
    state.screen = 'rest';
  }
}

function encounterFor(state, node) {
  const rng = state.rng;
  if (node.type === 'boss') return { kind: 'boss', enemies: ['census_engine'] };
  if (node.type === 'elite') {
    return { kind: 'elite', enemies: [rng.pick(['auditor', 'post_hound'])] };
  }
  const row = node.row;
  const early = ['ink_imp', 'parcel_mimic', 'queue_wraith', 'pigeon'];
  const mid = ['filing_golem', 'tape_serpent', 'lost_luggage', 'parcel_mimic', 'queue_wraith'];
  const late = ['stamp_brute', 'filing_golem', 'tape_serpent', 'lost_luggage'];
  const pool = row < 4 ? early : row < 9 ? mid : late;
  const enemies = [rng.pick(pool)];
  if (row >= 5 && rng.chance(row >= 9 ? 0.4 : 0.25)) {
    enemies.push(rng.pick(row < 9 ? early : mid));
  }
  return { kind: 'combat', enemies };
}

// ---- combat ----

export function startCombat(state, encounter) {
  const rng = state.rng;
  const enemies = encounter.enemies.map((id) => {
    const def = ENEMIES[id];
    const scale = def.boss || def.elite ? 1 : 1 + Math.max(0, state.floor - 6) * 0.03;
    const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
    return {
      id, def, name: def.name, hp, maxHp: hp, block: 0,
      statuses: { weak: 0, vuln: 0, poison: 0, mark: 0, strength: 0 },
      patternIdx: rng.int(0, def.pattern.length - 1),
      intent: null,
    };
  });
  for (const e of enemies) e.intent = e.def.pattern[e.patternIdx];
  if (state.relics.includes('glass_eye')) for (const e of enemies) e.statuses.vuln += 1;
  state.combat = {
    kind: encounter.kind,
    enemies,
    drawPile: rng.shuffle(state.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [], powersInPlay: [],
    energy: 3, maxEnergy: 3, turn: 0,
    playerBlock: state.relics.includes('carbon_paper') ? 7 : 0,
    statuses: {
      strength: state.relics.includes('wax_seal') ? 1 : 0,
      dex: state.relics.includes('iron_sole') ? 1 : 0,
      weak: 0, vuln: 0, poison: 0,
    },
    log: [`${enemies.map((e) => e.name).join(' and ')} block${enemies.length > 1 ? '' : 's'} the route!`],
  };
  beginPlayerTurn(state, true);
}

function beginPlayerTurn(state, first = false) {
  const c = state.combat;
  c.turn += 1;
  state.stats.turns += 1;
  c.playerBlock = first ? c.playerBlock : 0;
  c.maxEnergy = 3 + (hasPower(c, 'energy1') ? 1 : 0);
  c.energy = c.maxEnergy + (first && state.relics.includes('brass_key') ? 1 : 0);
  if (hasPower(c, 'block5') && !first) c.playerBlock += 5;
  if (c.statuses.poison > 0) {
    state.hp -= c.statuses.poison;
    c.log.push(`Poison ticks for ${c.statuses.poison}.`);
    c.statuses.poison -= 1;
  }
  let draw = 5 + (hasPower(c, 'draw1') ? 1 : 0);
  if (first && state.relics.includes('red_string')) draw += 2;
  drawCards(state, draw);
  if (state.hp <= 0) { state.hp = 0; state.screen = 'defeat'; }
}

function hasPower(combat, key) {
  return combat.powersInPlay.some((p) => p === key);
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = state.rng.shuffle(c.discard);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(state, enemy, raw, fx) {
  let dmg = raw;
  if (enemy.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (enemy.statuses.mark > 0) {
    enemy.statuses.mark -= 1;
    dmg += 5;
    fx.push({ kind: 'markPop', target: enemy.name });
  }
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  state.stats.damageDealt += dealt;
  fx.push({ kind: 'enemyHit', target: enemy.name, amount: dealt, blocked });
  if (enemy.hp <= 0) fx.push({ kind: 'enemyDown', target: enemy.name });
}

export function playCard(state, handIdx, targetIdx = 0) {
  const c = state.combat;
  const instance = c.hand[handIdx];
  if (!instance) return { ok: false, fx: [] };
  const def = cardDef(instance);
  if (def.cost > c.energy) return { ok: false, fx: [], reason: 'energy' };
  const alive = c.enemies.filter((e) => e.hp > 0);
  let target = c.enemies[targetIdx];
  if (!target || target.hp <= 0) target = alive[0];
  const fx = [];
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  state.stats.cardsPlayed += 1;
  const f = def.fx;

  if (f.dmg) {
    const targets = f.aoe ? alive : [target];
    for (const t of targets) {
      for (let hit = 0; hit < (f.hits || 1); hit++) {
        let raw = f.dmg + c.statuses.strength;
        if (c.statuses.weak > 0) raw = Math.floor(raw * 0.75);
        if (f.bonusVsIntent && t.intent && t.intent.kind === 'attack') raw += f.bonusVsIntent;
        if (f.bonusVsVuln && t.statuses.vuln > 0) raw += f.bonusVsVuln;
        damageEnemy(state, t, Math.max(0, raw), fx);
        if (hasPower(c, 'markOnHit') && t.hp > 0) t.statuses.mark += 1;
      }
    }
  }
  if (target && target.hp > 0) {
    const inkBonus = state.relics.includes('inkwell') ? 2 : 0;
    if (f.poison) { target.statuses.poison += f.poison + inkBonus; fx.push({ kind: 'status', target: target.name, label: `Poison ${target.statuses.poison}` }); }
    if (f.weak) { target.statuses.weak += f.weak; fx.push({ kind: 'status', target: target.name, label: 'Weak' }); }
    if (f.vuln) { target.statuses.vuln += f.vuln; fx.push({ kind: 'status', target: target.name, label: 'Vulnerable' }); }
    if (f.mark) { target.statuses.mark += f.mark; fx.push({ kind: 'status', target: target.name, label: 'Marked' }); }
  }
  if (f.block) { c.playerBlock += f.block + c.statuses.dex; fx.push({ kind: 'block', amount: f.block + c.statuses.dex }); }
  if (f.blockPerHand) {
    const amt = f.blockPerHand * c.hand.length + c.statuses.dex;
    c.playerBlock += amt;
    fx.push({ kind: 'block', amount: amt });
  }
  if (f.strength) { c.statuses.strength += f.strength; fx.push({ kind: 'status', target: 'you', label: `Strength ${c.statuses.strength}` }); }
  if (f.dex) { c.statuses.dex += f.dex; fx.push({ kind: 'status', target: 'you', label: `Dexterity ${c.statuses.dex}` }); }
  if (f.energy) { c.energy += f.energy; fx.push({ kind: 'energy', amount: f.energy }); }
  if (f.heal) { state.hp = Math.min(state.maxHp, state.hp + f.heal); fx.push({ kind: 'heal', amount: f.heal }); }
  if (f.gold) { state.gold += f.gold; state.stats.goldEarned += f.gold; fx.push({ kind: 'gold', amount: f.gold }); }
  if (f.power && f.power !== 'none') c.powersInPlay.push(f.power);
  if (f.draw) drawCards(state, f.draw);

  if (def.type === 'power') { /* stays in play */ }
  else if (f.exhaust) c.exhausted.push(instance);
  else c.discard.push(instance);

  c.log.push(`You play ${def.name}.`);
  checkCombatEnd(state, fx);
  return { ok: true, fx };
}

export function endTurn(state) {
  const c = state.combat;
  const fx = [];
  c.discard.push(...c.hand);
  c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.statuses.poison > 0) {
      enemy.hp -= enemy.statuses.poison;
      fx.push({ kind: 'poisonTick', target: enemy.name, amount: enemy.statuses.poison });
      enemy.statuses.poison -= 1;
      if (enemy.hp <= 0) { fx.push({ kind: 'enemyDown', target: enemy.name }); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (move.kind === 'attack') {
      for (let hit = 0; hit < (move.hits || 1); hit++) {
        let dmg = move.dmg + enemy.statuses.strength;
        if (enemy.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.statuses.vuln > 0) dmg = Math.floor(dmg * 1.5);
        const blocked = Math.min(c.playerBlock, dmg);
        c.playerBlock -= blocked;
        const dealt = dmg - blocked;
        state.hp -= dealt;
        fx.push({ kind: 'playerHit', source: enemy.name, amount: dealt, blocked });
      }
      c.log.push(`${enemy.name} attacks.`);
    } else if (move.kind === 'block') {
      enemy.block += move.amt;
      fx.push({ kind: 'enemyBlock', target: enemy.name, amount: move.amt });
      c.log.push(`${enemy.name} braces behind paperwork.`);
    } else if (move.kind === 'buff') {
      enemy.statuses.strength += move.str;
      fx.push({ kind: 'status', target: enemy.name, label: `Strength ${enemy.statuses.strength}` });
      c.log.push(`${enemy.name} grows stronger.`);
    } else if (move.kind === 'debuff') {
      if (move.weak) c.statuses.weak += move.weak;
      if (move.vuln) c.statuses.vuln += move.vuln;
      if (move.poison) c.statuses.poison += move.poison;
      fx.push({ kind: 'status', target: 'you', label: 'Debuffed' });
      c.log.push(`${enemy.name} misfiles something of yours.`);
    } else if (move.kind === 'charge') {
      fx.push({ kind: 'charge', target: enemy.name });
      c.log.push(`${enemy.name} is winding up something huge…`);
    }
    if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;
    if (enemy.statuses.vuln > 0) enemy.statuses.vuln -= 1;
    enemy.patternIdx = (enemy.patternIdx + 1) % enemy.def.pattern.length;
    enemy.intent = enemy.def.pattern[enemy.patternIdx];
    if (state.hp <= 0) break;
  }
  if (c.statuses.weak > 0) c.statuses.weak -= 1;
  if (c.statuses.vuln > 0) c.statuses.vuln -= 1;
  if (state.hp <= 0) {
    state.hp = 0;
    state.screen = 'defeat';
    return fx;
  }
  if (!checkCombatEnd(state, fx)) beginPlayerTurn(state);
  return fx;
}

function checkCombatEnd(state, fx) {
  const c = state.combat;
  if (!c.enemies.every((e) => e.hp <= 0)) return false;
  state.stats.combats += 1;
  if (c.kind === 'elite') state.stats.elites += 1;
  if (state.relics.includes('thermos')) {
    state.hp = Math.min(state.maxHp, state.hp + 3);
  }
  if (c.kind === 'boss') {
    state.screen = 'victory';
    fx.push({ kind: 'victory' });
    return true;
  }
  const base = c.kind === 'elite' ? state.rng.int(40, 55) : state.rng.int(20, 32);
  const gold = state.relics.includes('lucky_stamp') ? Math.round(base * 1.5) : base;
  state.gold += gold;
  state.stats.goldEarned += gold;
  state.reward = {
    gold,
    cards: draftCards(state, 3),
    relics: c.kind === 'elite' ? draftRelics(state, 2) : [],
    pickedCard: false,
    pickedRelic: c.kind !== 'elite',
  };
  state.screen = 'reward';
  fx.push({ kind: 'combatWon', gold });
  return true;
}

export function draftCards(state, n) {
  const rng = state.rng;
  const picks = [];
  let guard = 0;
  while (picks.length < n && guard++ < 60) {
    const roll = rng.next();
    const rarity = roll < 0.45 ? 'common' : roll < 0.83 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picks.includes(id));
    if (pool.length) picks.push(rng.pick(pool));
  }
  return picks;
}

export function draftRelics(state, n) {
  const pool = Object.keys(RELICS).filter((id) => !state.relics.includes(id));
  return state.rng.sample(pool, Math.min(n, pool.length));
}

export function gainRelic(state, id) {
  if (!id || state.relics.includes(id)) return;
  state.relics.push(id);
  if (id === 'union_pin') {
    state.maxHp += 8;
    state.hp = Math.min(state.maxHp, state.hp + 8);
  }
}

export function chooseRewardCard(state, cardId) {
  if (cardId) state.deck.push({ id: cardId, up: false });
  state.reward.pickedCard = true;
}

export function chooseRewardRelic(state, relicId) {
  gainRelic(state, relicId);
  state.reward.pickedRelic = true;
}

export function leaveReward(state) {
  state.reward = null;
  state.combat = null;
  state.screen = 'map';
}

// ---- shop, rest, events ----

function priceFor(state, base) {
  return state.relics.includes('spare_satchel') ? Math.round(base * 0.75) : base;
}

export function makeShop(state) {
  const rng = state.rng;
  const cardIds = draftCards(state, 4);
  const priceByRarity = { common: 50, uncommon: 80, rare: 140 };
  return {
    cards: cardIds.map((id) => ({
      id, price: priceFor(state, priceByRarity[CARDS[id].rarity] + rng.int(-8, 12)), sold: false,
    })),
    relic: (() => {
      const [id] = draftRelics(state, 1);
      return id ? { id, price: priceFor(state, 160), sold: false } : null;
    })(),
    removePrice: priceFor(state, state.removeCost),
    removed: false,
  };
}

export function buyShopCard(state, idx) {
  const item = state.shop.cards[idx];
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price;
  item.sold = true;
  state.deck.push({ id: item.id, up: false });
  return true;
}

export function buyShopRelic(state) {
  const item = state.shop.relic;
  if (!item || item.sold || state.gold < item.price) return false;
  state.gold -= item.price;
  item.sold = true;
  gainRelic(state, item.id);
  return true;
}

export function removeCardAt(state, deckIdx, payShop) {
  if (payShop) {
    if (state.shop.removed || state.gold < state.shop.removePrice) return false;
    state.gold -= state.shop.removePrice;
    state.shop.removed = true;
    state.removeCost += 25;
  }
  state.deck.splice(deckIdx, 1);
  return true;
}

export function restHeal(state) {
  const amt = Math.round(state.maxHp * 0.35) + (state.relics.includes('pocket_watch') ? 15 : 0);
  state.hp = Math.min(state.maxHp, state.hp + amt);
  state.restDone = true;
  return amt;
}

export function restUpgrade(state, deckIdx) {
  const card = state.deck[deckIdx];
  if (!card || card.up) return false;
  card.up = true;
  state.restDone = true;
  return true;
}

export function resolveEventChoice(state, choiceIdx) {
  const ev = state.event.def;
  const choice = ev.choices[choiceIdx];
  const fx = choice.fx || {};
  const notes = [];
  if (fx.gold) {
    state.gold = Math.max(0, state.gold + fx.gold);
    if (fx.gold > 0) state.stats.goldEarned += fx.gold;
    notes.push(fx.gold > 0 ? `+${fx.gold} gold` : `${fx.gold} gold`);
  }
  if (fx.hp) { state.hp = Math.max(1, state.hp + fx.hp); notes.push(`${fx.hp} HP`); }
  if (fx.heal) { state.hp = Math.min(state.maxHp, state.hp + fx.heal); notes.push(`healed ${fx.heal} HP`); }
  if (fx.maxHp) { state.maxHp += fx.maxHp; state.hp += fx.maxHp; notes.push(`+${fx.maxHp} Max HP`); }
  if (fx.relic) {
    const [id] = draftRelics(state, 1);
    if (id) { gainRelic(state, id); notes.push(`gained ${RELICS[id].name}`); }
  }
  if (fx.upgradeRandom) {
    const pool = state.deck.filter((c) => !c.up);
    if (pool.length) {
      const card = state.rng.pick(pool);
      card.up = true;
      notes.push(`upgraded ${CARDS[card.id].name}`);
    }
  }
  if (fx.removeRandom && state.deck.length > 5) {
    const idx = state.rng.int(0, state.deck.length - 1);
    notes.push(`removed ${CARDS[state.deck[idx].id].name}`);
    state.deck.splice(idx, 1);
  }
  state.event.resolved = { label: choice.label, notes };
  return notes;
}

export function intentInfo(enemy) {
  const move = enemy.intent;
  const str = enemy.statuses.strength;
  if (move.kind === 'attack') {
    let dmg = move.dmg + str;
    if (enemy.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
    return {
      icon: '\u2694', label: move.hits > 1 ? `${dmg} \u00d7 ${move.hits}` : `${dmg}`,
      detail: `Intends to attack for ${dmg}${move.hits > 1 ? `, ${move.hits} times` : ''}`,
      total: dmg * (move.hits || 1),
    };
  }
  if (move.kind === 'block') return { icon: '\u26e8', label: `${move.amt}`, detail: `Intends to gain ${move.amt} Block`, total: 0 };
  if (move.kind === 'buff') return { icon: '\u2191', label: `+${move.str} STR`, detail: 'Intends to grow stronger', total: 0 };
  if (move.kind === 'charge') return { icon: '!', label: 'CHARGING', detail: 'Winding up a huge attack next turn', total: 0 };
  const parts = [];
  if (move.weak) parts.push(`${move.weak} Weak`);
  if (move.vuln) parts.push(`${move.vuln} Vulnerable`);
  if (move.poison) parts.push(`${move.poison} Poison`);
  return { icon: '\u2620', label: parts.join(' + '), detail: `Intends to apply ${parts.join(', ')}`, total: 0 };
}

export function incomingDamage(state) {
  if (!state.combat) return 0;
  return state.combat.enemies
    .filter((e) => e.hp > 0)
    .reduce((sum, e) => sum + intentInfo(e).total, 0);
}
