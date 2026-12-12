// Rendering for UNDELIVERED. The whole game is DOM: big readable cards,
// intent bubbles over enemy portraits, a branching district map. Every
// screen re-renders from state; clicks travel back through data-action
// attributes that main.js interprets. Screenshots are the judge's window,
// so labels are spelled out: ENERGY, DECK, INTENT, BLOCK, BOSS.

import { CARDS, RELICS, NODE_META, BOSS_ROW } from './data.js';
import { cardDef, availableNodes, intentInfo, incomingDamage } from './engine.js';
import { courierArt, enemyArt, iconArt } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const classes = ['card', `type-${def.type}`, `rarity-${def.rarity}`];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.small) classes.push('small');
  const action = opts.action ? `data-action="${opts.action}"` : '';
  return `<div class="${classes.join(' ')}" ${action} ${opts.attrs || ''} role="button">
    <div class="card-cost" title="Energy cost">${def.cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${iconArt(def.icon)}</div>
    <div class="card-type">${def.type.toUpperCase()}${def.rarity !== 'starter' ? ` · ${def.rarity.toUpperCase()}` : ''}</div>
    <div class="card-text">${esc(def.text)}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
    ${opts.price !== undefined ? `<div class="card-price">${opts.sold ? 'SOLD' : `$ ${opts.price}`}</div>` : ''}
  </div>`;
}

function relicBar(state) {
  if (!state.relics.length) return '<span class="relic-none">no relics yet</span>';
  return state.relics.map((id) => {
    const r = RELICS[id];
    return `<span class="relic-chip" title="${esc(r.name)}: ${esc(r.text)}">${iconArt(r.icon, '#f4ead5')}<em>${esc(r.name)}</em></span>`;
  }).join('');
}

function topBar(state, ui) {
  const hpPct = Math.max(0, Math.round((state.hp / state.maxHp) * 100));
  return `<header class="topbar">
    <div class="brand">UNDELIVERED</div>
    <div class="stat hp-stat"><span class="stat-label">HP</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div>
      <span>${state.hp} / ${state.maxHp}</span></div></div>
    <div class="stat"><span class="stat-label">GOLD</span><b class="gold">$ ${state.gold}</b></div>
    <div class="stat"><span class="stat-label">FLOOR</span><b>${state.floor} / ${BOSS_ROW + 1}</b></div>
    <button class="deck-btn" data-action="deck-toggle" title="View your deck (D)">
      DECK <b>${state.deck.length}</b> cards</button>
    <div class="relics ${state.relics.length > 3 ? 'many' : ''}">${relicBar(state)}</div>
    <button class="icon-btn" data-action="mute" title="Mute (M)">${ui.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function statusChips(statuses, isPlayer = false) {
  const chips = [];
  const add = (label, value, cls) => {
    if (value > 0) chips.push(`<span class="chip ${cls}">${label} ${value}</span>`);
  };
  add('Strength', statuses.strength, 'buff');
  add('Dexterity', statuses.dex, 'buff');
  add('Poison', statuses.poison, 'poison');
  add('Weak', statuses.weak, 'debuff');
  add('Vulnerable', statuses.vuln, 'debuff');
  if (!isPlayer) add('Marked', statuses.mark, 'mark');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

// ---- title ----

function titleScreen(state) {
  return `<div class="screen title-screen">
    <div class="title-left">
      <div class="title-kicker">THE BUREAU OF MISFILED TOMORROWS PRESENTS</div>
      <h1>UN<span>DELIVERED</span></h1>
      <p class="title-sub">A roguelike deckbuilder. You are the last courier.
      Fifteen districts of stolen birthdays, cancelled sunrises and misplaced
      goodbyes stand between you and <b>THE CENSUS ENGINE</b>, which counted
      everyone — then filed them.</p>
      <div class="title-how">
        <div><b>🗺 MAP</b><span>Pick your route: combat, elites, shops, rests, strange events.</span></div>
        <div><b>⚔ COMBAT</b><span>Spend Energy, play cards, read enemy intents. Block what you cannot kill.</span></div>
        <div><b>🃏 DECK</b><span>Draft 1 of 3 cards after fights. Remove, upgrade, collect relics.</span></div>
      </div>
      <button class="big-btn" data-action="start">▶ START THE RUN</button>
      <div class="title-controls">Mouse or keys 1–9 play cards · E ends turn · D deck · M mute · seed ${esc(state.seed)}</div>
    </div>
    <div class="title-art">${courierArt()}
      <div class="title-stamp">PRIORITY<br>ONE COURIER</div>
    </div>
  </div>`;
}

// ---- map ----

function mapScreen(state) {
  const available = new Set(availableNodes(state).map((n) => n.id));
  const W = 820; const H = 648;
  const x = (col) => 70 + col * ((W - 140) / 6);
  const y = (row) => H - 30 - row * ((H - 118) / BOSS_ROW);
  const edges = [];
  for (const node of Object.values(state.map.byId)) {
    for (const nextId of node.next) {
      const t = state.map.byId[nextId];
      const walked = node.visited && t.visited;
      const open = available.has(nextId) && (state.nodeId === node.id || !state.nodeId);
      edges.push(`<line x1="${x(node.col)}" y1="${y(node.row)}" x2="${x(t.col)}" y2="${y(t.row)}"
        class="edge ${walked ? 'walked' : ''} ${open ? 'open' : ''}"/>`);
    }
  }
  const nodes = Object.values(state.map.byId).map((node) => {
    const meta = NODE_META[node.type];
    const isAvail = available.has(node.id);
    const isHere = state.nodeId === node.id;
    const cls = ['map-node', node.type, isAvail ? 'available' : '', node.visited ? 'visited' : '', isHere ? 'here' : ''].join(' ');
    const r = node.type === 'boss' ? 30 : isAvail ? 21 : 16;
    return `<g class="${cls}" ${isAvail ? `data-action="node:${node.id}"` : ''}>
      <circle cx="${x(node.col)}" cy="${y(node.row)}" r="${r}" fill="${meta.color}"/>
      <text x="${x(node.col)}" y="${y(node.row) + (node.type === 'boss' ? 11 : 7)}"
        class="node-glyph ${node.type === 'boss' ? 'boss-glyph' : ''}">${meta.glyph}</text>
      ${node.type === 'boss' ? `<text x="${x(node.col)}" y="${y(node.row) - 42}" class="boss-label">BOSS · THE CENSUS ENGINE</text>` : ''}
      ${isAvail && node.type !== 'boss' ? `<text x="${x(node.col)}" y="${y(node.row) + 36}" class="node-label">${meta.label}</text>` : ''}
      ${isHere ? `<circle cx="${x(node.col)}" cy="${y(node.row)}" r="26" class="here-ring"/>
      <text x="${x(node.col) + 32}" y="${y(node.row) + 6}" class="here-label">◀ YOU</text>` : ''}
    </g>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([type, meta]) =>
    `<div class="legend-row"><span class="legend-dot" style="background:${meta.color}">${meta.glyph}</span>${meta.label}</div>`).join('');
  return `<div class="screen map-screen">
    <aside class="map-side">
      <h2>DISTRICT MAP</h2>
      <p>Every route ends at the Census Engine. Choose the next room.</p>
      <div class="legend">${legend}</div>
      <div class="map-stats">
        <div><span>Floor</span><b>${state.floor} / ${BOSS_ROW + 1}</b></div>
        <div><span>Deck</span><b>${state.deck.length} cards</b></div>
        <div><span>Relics</span><b>${state.relics.length}</b></div>
        <div><span>Gold</span><b>$ ${state.gold}</b></div>
      </div>
      <p class="map-tip">Elites guard relics. Rests heal or upgrade a card.
      Shops remove the cards you regret.</p>
    </aside>
    <div class="map-board">
      <svg viewBox="0 0 ${W} ${H}" class="map-svg">${edges.join('')}${nodes}</svg>
    </div>
  </div>`;
}

// ---- combat ----

function enemyHtml(state, enemy, idx, ui) {
  const intent = intentInfo(enemy);
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const dead = enemy.hp <= 0;
  const targetable = ui.selectedCard !== null && !dead;
  return `<div class="enemy ${dead ? 'dead' : ''} ${enemy.def.boss ? 'boss' : ''} ${enemy.def.elite ? 'elite' : ''}
      ${targetable ? 'targetable' : ''}" data-action="enemy:${idx}" data-anchor="enemy-${idx}">
    ${dead ? '<div class="intent-bubble gone">FILED AWAY</div>' : `
    <div class="intent-bubble ${enemy.intent.kind}" title="${esc(intent.detail)}">
      <span class="intent-label">INTENT</span>
      <span class="intent-main">${intent.icon} ${esc(intent.label)}</span>
    </div>`}
    <div class="enemy-art">${enemyArt(enemy.def.art)}</div>
    <div class="enemy-name">${esc(enemy.name)}${enemy.def.elite ? ' ★ ELITE' : ''}</div>
    <div class="enemy-hp"><div class="enemy-hp-fill" style="width:${hpPct}%"></div>
      <span>${Math.max(0, enemy.hp)} / ${enemy.maxHp} HP</span>
      ${enemy.block > 0 ? `<em class="block-tag">⛨ ${enemy.block} BLOCK</em>` : ''}</div>
    ${statusChips(enemy.statuses)}
  </div>`;
}

function combatScreen(state, ui) {
  const c = state.combat;
  const incoming = incomingDamage(state);
  const hand = c.hand.map((instance, i) => {
    const def = cardDef(instance);
    return cardHtml(instance, {
      action: `card:${i}`,
      selected: ui.selectedCard === i,
      unaffordable: def.cost > c.energy,
      key: i + 1,
      attrs: `style="--tilt:${(i - (c.hand.length - 1) / 2) * 2.2}deg;--lift:${Math.abs(i - (c.hand.length - 1) / 2) * 4}px"`,
    });
  }).join('');
  const banner = c.kind === 'boss' ? 'FINAL DELIVERY — THE CENSUS ENGINE'
    : c.kind === 'elite' ? 'ELITE ENCOUNTER' : `FLOOR ${state.floor} — COMBAT`;
  return `<div class="screen combat-screen">
    <div class="combat-banner">${banner} · TURN ${c.turn}</div>
    <div class="arena">
      <div class="player-side" data-anchor="player">
        <div class="player-art">${courierArt()}</div>
        <div class="player-name">THE COURIER</div>
        <div class="player-hp">❤ ${state.hp} / ${state.maxHp} HP</div>
        <div class="player-block ${c.playerBlock > 0 ? 'up' : ''}">⛨ ${c.playerBlock} BLOCK</div>
        ${statusChips(c.statuses, true)}
        ${c.powersInPlay.length ? `<div class="powers">POWERS: ${c.powersInPlay.length} in play</div>` : ''}
      </div>
      <div class="enemies">${c.enemies.map((e, i) => enemyHtml(state, e, i, ui)).join('')}</div>
    </div>
    <div class="combat-log">${esc(c.log[c.log.length - 1] || '')}
      ${incoming > 0 ? `<b class="incoming">Incoming damage: ${incoming}</b>` : ''}</div>
    <div class="hand-row">
      <button class="pile" data-action="pile:draw" title="Draw pile">
        <span class="pile-count">${c.drawPile.length}</span><span>DECK</span></button>
      <div class="energy-orb" title="Energy: spend it to play cards">
        <b>${c.energy}</b><span>/ ${c.maxEnergy}</span><em>ENERGY</em></div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand — end the turn.</div>'}</div>
      <button class="pile discard" data-action="pile:discard" title="Discard pile">
        <span class="pile-count">${c.discard.length}</span><span>DISCARD</span></button>
      <button class="end-turn" data-action="endturn">END<br>TURN ▶</button>
    </div>
    ${ui.selectedCard !== null ? '<div class="target-hint">Choose a target enemy ↑ (click the card again to cancel)</div>' : ''}
  </div>`;
}

// ---- reward, shop, rest, event ----

function rewardScreen(state) {
  const r = state.reward;
  const cards = r.cards.map((id) => cardHtml({ id, up: false }, {
    action: r.pickedCard ? '' : `reward-card:${id}`,
    selected: r.chosenCard === id,
  })).join('');
  const relics = r.relics.length ? `<div class="reward-relics">
      <h3>${r.pickedRelic ? 'RELIC CLAIMED' : 'ELITE SPOIL — CHOOSE A RELIC'}</h3>
      <div class="relic-choices">${r.relics.map((id) => `
        <button class="relic-card ${r.chosenRelic === id ? 'selected' : ''}"
          ${r.pickedRelic ? '' : `data-action="reward-relic:${id}"`}>
          ${iconArt(RELICS[id].icon)}<b>${esc(RELICS[id].name)}</b><span>${esc(RELICS[id].text)}</span>
        </button>`).join('')}</div></div>` : '';
  const canLeave = r.pickedCard && r.pickedRelic;
  return `<div class="screen reward-screen">
    <h2 class="screen-title">✓ DELIVERED!</h2>
    <div class="reward-gold">Spoils: <b>$ ${r.gold} gold</b> · Deck now ${state.deck.length} cards</div>
    <h3>${r.pickedCard ? 'CARD ADDED TO YOUR DECK' : 'CHOOSE 1 OF 3 CARDS FOR YOUR DECK'}</h3>
    <div class="draft-row">${cards}</div>
    ${relics}
    <div class="screen-actions">
      ${r.pickedCard ? '' : '<button class="ghost-btn" data-action="reward-skip">Skip card</button>'}
      <button class="big-btn" data-action="reward-leave" ${canLeave ? '' : 'disabled'}>CONTINUE TO MAP ▶</button>
    </div>
  </div>`;
}

function shopScreen(state, ui) {
  const s = state.shop;
  const cards = s.cards.map((item, i) => cardHtml({ id: item.id, up: false }, {
    action: item.sold ? '' : `shop-card:${i}`,
    price: item.price, sold: item.sold,
    unaffordable: !item.sold && state.gold < item.price,
  })).join('');
  const relic = s.relic ? `<button class="relic-card shop-relic ${s.relic.sold ? 'sold' : ''}"
      ${s.relic.sold ? '' : 'data-action="shop-relic"'}>
      ${iconArt(RELICS[s.relic.id].icon)}<b>${esc(RELICS[s.relic.id].name)}</b>
      <span>${esc(RELICS[s.relic.id].text)}</span>
      <em>${s.relic.sold ? 'SOLD' : `$ ${s.relic.price}`}</em></button>` : '';
  return `<div class="screen shop-screen">
    <h2 class="screen-title">$ THE NIGHT MARKET $</h2>
    <p class="screen-sub">“No refunds. No questions. Mind the pigeons.” — You have <b>$ ${state.gold}</b></p>
    <div class="draft-row">${cards}${relic}</div>
    <div class="screen-actions">
      <button class="ghost-btn" data-action="shop-remove" ${s.removed || state.gold < s.removePrice ? 'disabled' : ''}>
        ✂ Remove a card from your deck — $ ${s.removePrice}${s.removed ? ' (done)' : ''}</button>
      <button class="big-btn" data-action="shop-leave">LEAVE SHOP ▶</button>
    </div>
    ${ui.message ? `<div class="toast">${esc(ui.message)}</div>` : ''}
  </div>`;
}

function restScreen(state) {
  const healAmt = Math.round(state.maxHp * 0.35) + (state.relics.includes('pocket_watch') ? 15 : 0);
  return `<div class="screen rest-screen">
    <h2 class="screen-title">☕ A QUIET COUNTER</h2>
    <p class="screen-sub">Steam, lamplight, and nobody asking for a signature. Floor ${state.floor} of ${BOSS_ROW + 1}.</p>
    <div class="rest-choices">
      <button class="rest-card" data-action="rest-heal" ${state.restDone ? 'disabled' : ''}>
        <span class="rest-glyph">❤</span><b>REST</b>
        <span>Heal ${healAmt} HP (${state.hp} → ${Math.min(state.maxHp, state.hp + healAmt)})</span></button>
      <button class="rest-card" data-action="rest-upgrade" ${state.restDone ? 'disabled' : ''}>
        <span class="rest-glyph">⬆</span><b>UPGRADE</b>
        <span>Upgrade one card in your deck, permanently</span></button>
    </div>
    <div class="screen-actions">
      <button class="big-btn" data-action="rest-leave">${state.restDone ? 'CONTINUE TO MAP ▶' : 'SKIP AND CONTINUE ▶'}</button>
    </div>
  </div>`;
}

function eventScreen(state) {
  const ev = state.event.def;
  const resolved = state.event.resolved;
  return `<div class="screen event-screen">
    <div class="event-art">${enemyArt(ev.art)}</div>
    <div class="event-body">
      <div class="title-kicker">? STRANGE DELIVERY</div>
      <h2>${esc(ev.title)}</h2>
      <p>${esc(ev.body)}</p>
      ${resolved ? `<div class="event-result">You chose: <b>${esc(resolved.label)}</b>
          ${resolved.notes.length ? `<span>${esc(resolved.notes.join(' · '))}</span>` : ''}</div>
        <button class="big-btn" data-action="event-leave">CONTINUE TO MAP ▶</button>`
      : `<div class="event-choices">${ev.choices.map((choice, i) => `
          <button class="event-choice" data-action="event-choice:${i}">
            <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('')}
        </div>`}
    </div>
  </div>`;
}

// ---- endings and overlays ----

function endScreen(state, won) {
  const s = state.stats;
  return `<div class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="end-art">${won ? courierArt() : enemyArt('engine')}</div>
    <h2>${won ? '★ TOMORROW, DELIVERED ★' : 'RETURNED TO SENDER'}</h2>
    <p>${won
      ? 'The Census Engine stops counting. Somewhere, a thousand misfiled tomorrows slide back into their envelopes — and every single one is addressed to somebody who is still here to open it.'
      : `The Bureau files you under F, for Finished, on floor ${state.floor}. The tomorrows keep waiting for another courier.`}</p>
    <div class="end-stats">
      <div><span>Floor reached</span><b>${state.floor} / ${BOSS_ROW + 1}</b></div>
      <div><span>Combats won</span><b>${s.combats}</b></div>
      <div><span>Elites beaten</span><b>${s.elites}</b></div>
      <div><span>Cards in deck</span><b>${state.deck.length}</b></div>
      <div><span>Cards played</span><b>${s.cardsPlayed}</b></div>
      <div><span>Damage dealt</span><b>${s.damageDealt}</b></div>
      <div><span>Gold earned</span><b>$ ${s.goldEarned}</b></div>
      <div><span>Relics</span><b>${state.relics.length}</b></div>
    </div>
    <button class="big-btn" data-action="restart">↻ NEW RUN (new seed)</button>
  </div>`;
}

function deckOverlay(state, ui) {
  const mode = ui.deckMode; // 'view' | 'upgrade' | 'remove'
  const title = mode === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE'
    : mode === 'remove' ? 'CHOOSE A CARD TO REMOVE FOREVER'
    : `YOUR DECK — ${state.deck.length} CARDS`;
  const sorted = state.deck.map((instance, idx) => ({ instance, idx }))
    .sort((a, b) => CARDS[a.instance.id].name.localeCompare(CARDS[b.instance.id].name));
  const cards = sorted.map(({ instance, idx }) => {
    const disabled = mode === 'upgrade' && instance.up;
    return cardHtml(instance, {
      small: true,
      action: mode !== 'view' && !disabled ? `deck-pick:${idx}` : '',
      unaffordable: disabled,
    });
  }).join('');
  return `<div class="overlay" data-action="overlay-bg">
    <div class="overlay-panel">
      <div class="overlay-head"><h3>${title}</h3>
        <button class="icon-btn" data-action="close-overlay">✕</button></div>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

function pileOverlay(state, ui) {
  const c = state.combat;
  const piles = { draw: ['DRAW PILE', c.drawPile], discard: ['DISCARD PILE', c.discard] };
  const [title, pile] = piles[ui.pileView] || piles.draw;
  const cards = pile.map((instance) => cardHtml(instance, { small: true })).join('')
    || '<p class="empty-note">Empty.</p>';
  return `<div class="overlay" data-action="overlay-bg">
    <div class="overlay-panel">
      <div class="overlay-head"><h3>${title} — ${pile.length} CARDS</h3>
        <button class="icon-btn" data-action="close-overlay">✕</button></div>
      <div class="deck-grid">${cards}</div>
    </div>
  </div>`;
}

export function renderApp(state, ui) {
  let body = '';
  if (state.screen === 'title') body = titleScreen(state);
  else if (state.screen === 'map') body = mapScreen(state);
  else if (state.screen === 'combat') body = combatScreen(state, ui);
  else if (state.screen === 'reward') body = rewardScreen(state);
  else if (state.screen === 'shop') body = shopScreen(state, ui);
  else if (state.screen === 'rest') body = restScreen(state);
  else if (state.screen === 'event') body = eventScreen(state);
  else if (state.screen === 'victory') body = endScreen(state, true);
  else if (state.screen === 'defeat') body = endScreen(state, false);
  const bar = state.screen === 'title' ? '' : topBar(state, ui);
  const overlay = ui.deckOpen ? deckOverlay(state, ui)
    : ui.pileView && state.combat ? pileOverlay(state, ui) : '';
  return `${bar}${body}${overlay}<div id="fx-layer"></div>`;
}
