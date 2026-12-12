// UNDELIVERED — boot, input and stage direction. The engine decides what
// happens; this file turns clicks and keys into engine calls, then turns
// the engine's effect events into floating numbers, shakes and sounds.
// Screenshot scenes (?shot=map|combat|reward|boss&seed=N) build fixed,
// honest mid-run states so the game's own renders can be captured.

import {
  newRun, enterNode, availableNodes, playCard, endTurn, cardDef,
  chooseRewardCard, chooseRewardRelic, leaveReward, buyShopCard,
  buyShopRelic, removeCardAt, restHeal, restUpgrade, resolveEventChoice,
  startCombat,
} from './engine.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const app = document.getElementById('app');
const stage = document.getElementById('stage');

let state = newRun(params.get('seed') || 'tomorrow-1');
const ui = { selectedCard: null, deckOpen: false, deckMode: 'view', pileView: null, message: '', muted: false };

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function render() {
  app.innerHTML = renderApp(state, ui);
}

// ---- floating combat text and sounds, from engine effect events ----

function anchorPoint(selector) {
  const el = app.querySelector(selector);
  if (!el) return { x: 640, y: 320 };
  const appRect = app.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const scale = appRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - appRect.left) / scale,
    y: (rect.top + rect.height / 3 - appRect.top) / scale,
  };
}

function floater(text, cls, selector, dy = 0) {
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const p = anchorPoint(selector);
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${p.x + (Math.random() * 44 - 22)}px`;
  el.style.top = `${p.y + dy}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function enemySelector(name) {
  if (!state.combat) return '[data-anchor="player"]';
  const idx = state.combat.enemies.findIndex((e) => e.name === name);
  return idx >= 0 ? `[data-anchor="enemy-${idx}"]` : '[data-anchor="player"]';
}

function shake(selector) {
  const el = app.querySelector(selector);
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function playFx(fx) {
  let delay = 0;
  for (const event of fx) {
    const at = delay;
    delay += 90;
    setTimeout(() => {
      if (event.kind === 'enemyHit') {
        if (event.amount > 0) {
          floater(`-${event.amount}`, event.amount >= 14 ? 'dmg big' : 'dmg', enemySelector(event.target));
          shake(enemySelector(event.target));
          if (event.amount >= 14) sfx.bigHit(); else sfx.hit();
        } else if (event.blocked > 0) {
          floater(`⛨ ${event.blocked} blocked`, 'blocked', enemySelector(event.target));
          sfx.block();
        }
      } else if (event.kind === 'playerHit') {
        if (event.amount > 0) {
          floater(`-${event.amount} HP`, 'hurt', '[data-anchor="player"]');
          shake('[data-anchor="player"]');
          sfx.hurt();
        } else if (event.blocked > 0) {
          floater(`⛨ ${event.blocked} blocked`, 'blocked', '[data-anchor="player"]');
          sfx.block();
        }
      } else if (event.kind === 'poisonTick') {
        floater(`☠ -${event.amount}`, 'status', enemySelector(event.target));
        sfx.poison();
      } else if (event.kind === 'markPop') {
        floater('MARKED! +5', 'status', enemySelector(event.target), -46);
        sfx.stamp();
      } else if (event.kind === 'status') {
        const sel = event.target === 'you' ? '[data-anchor="player"]' : enemySelector(event.target);
        floater(event.label, 'status', sel, -40);
      } else if (event.kind === 'block') {
        floater(`⛨ +${event.amount} BLOCK`, 'good', '[data-anchor="player"]', -30);
        sfx.block();
      } else if (event.kind === 'heal') {
        floater(`❤ +${event.amount}`, 'good', '[data-anchor="player"]', -30);
        sfx.heal();
      } else if (event.kind === 'gold') {
        floater(`$ +${event.amount}`, 'good', '[data-anchor="player"]', -60);
        sfx.gold();
      } else if (event.kind === 'energy') {
        floater(`⚡ +${event.amount} ENERGY`, 'good', '[data-anchor="player"]', -60);
      } else if (event.kind === 'charge') {
        floater('⚠ CHARGING!', 'hurt', enemySelector(event.target), -52);
        sfx.charge();
      } else if (event.kind === 'enemyDown') {
        floater('FILED AWAY ✓', 'good', enemySelector(event.target), -20);
        sfx.stamp();
      } else if (event.kind === 'combatWon') {
        sfx.win();
      } else if (event.kind === 'victory') {
        sfx.win();
      }
    }, at);
  }
  if (state.screen === 'defeat') setTimeout(() => sfx.lose(), 350);
}

// ---- playing cards ----

function needsTarget(def) {
  const f = def.fx;
  if (f.aoe) return false;
  return Boolean(f.dmg || f.poison || f.weak || f.vuln || f.mark);
}

function tryPlayCard(handIdx, targetIdx = null) {
  const c = state.combat;
  const instance = c.hand[handIdx];
  if (!instance) return;
  const def = cardDef(instance);
  if (def.cost > c.energy) {
    sfx.error();
    floater('NOT ENOUGH ENERGY', 'hurt', '[data-anchor="player"]', -70);
    return;
  }
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (needsTarget(def) && alive.length > 1 && targetIdx === null) {
    ui.selectedCard = ui.selectedCard === handIdx ? null : handIdx;
    sfx.click();
    render();
    return;
  }
  ui.selectedCard = null;
  sfx.playCard();
  const result = playCard(state, handIdx, targetIdx ?? c.enemies.findIndex((e) => e.hp > 0));
  render();
  playFx(result.fx);
}

function doEndTurn() {
  if (state.screen !== 'combat') return;
  ui.selectedCard = null;
  sfx.draw();
  const fx = endTurn(state);
  render();
  playFx(fx);
}

// ---- action routing ----

function handleAction(action) {
  const [verb, arg] = action.split(/:(.*)/s).filter((s) => s !== '');
  ui.message = '';
  if (verb === 'start') {
    state.screen = 'map';
    sfx.stamp();
  } else if (verb === 'restart') {
    state = newRun(`tomorrow-${Math.floor(Math.random() * 1e9)}`);
    state.screen = 'map';
    sfx.stamp();
  } else if (verb === 'mute') {
    ui.muted = !ui.muted;
    setMuted(ui.muted);
  } else if (verb === 'node') {
    const node = state.map.byId[arg];
    if (node && availableNodes(state).includes(node)) {
      enterNode(state, node);
      sfx.click();
    }
  } else if (verb === 'card') {
    tryPlayCard(Number(arg));
    return;
  } else if (verb === 'enemy') {
    if (ui.selectedCard !== null) {
      tryPlayCard(ui.selectedCard, Number(arg));
      return;
    }
    return;
  } else if (verb === 'endturn') {
    doEndTurn();
    return;
  } else if (verb === 'deck-toggle') {
    ui.deckOpen = true;
    ui.deckMode = 'view';
  } else if (verb === 'pile') {
    ui.pileView = arg;
  } else if (verb === 'close-overlay' || verb === 'overlay-bg') {
    ui.deckOpen = false;
    ui.pileView = null;
    ui.deckMode = 'view';
  } else if (verb === 'deck-pick') {
    const idx = Number(arg);
    if (ui.deckMode === 'upgrade') {
      restUpgrade(state, idx);
      sfx.heal();
    } else if (ui.deckMode === 'remove') {
      removeCardAt(state, idx, true);
      sfx.stamp();
    }
    ui.deckOpen = false;
    ui.deckMode = 'view';
  } else if (verb === 'reward-card') {
    chooseRewardCard(state, arg);
    state.reward.chosenCard = arg;
    sfx.draw();
  } else if (verb === 'reward-skip') {
    chooseRewardCard(state, null);
    state.reward.chosenCard = null;
  } else if (verb === 'reward-relic') {
    chooseRewardRelic(state, arg);
    state.reward.chosenRelic = arg;
    sfx.gold();
  } else if (verb === 'reward-leave') {
    leaveReward(state);
    sfx.click();
  } else if (verb === 'shop-card') {
    if (buyShopCard(state, Number(arg))) sfx.gold();
    else { ui.message = 'Not enough gold for that.'; sfx.error(); }
  } else if (verb === 'shop-relic') {
    if (buyShopRelic(state)) sfx.gold();
    else { ui.message = 'Not enough gold for that relic.'; sfx.error(); }
  } else if (verb === 'shop-remove') {
    ui.deckOpen = true;
    ui.deckMode = 'remove';
  } else if (verb === 'shop-leave' || verb === 'rest-leave' || verb === 'event-leave') {
    state.screen = 'map';
    sfx.click();
  } else if (verb === 'rest-heal') {
    restHeal(state);
    sfx.heal();
  } else if (verb === 'rest-upgrade') {
    ui.deckOpen = true;
    ui.deckMode = 'upgrade';
  } else if (verb === 'event-choice') {
    resolveEventChoice(state, Number(arg));
    sfx.stamp();
  }
  render();
}

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'overlay-bg' && event.target !== target) return;
  handleAction(action);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { handleAction('mute'); return; }
  if (key === 'escape') {
    ui.selectedCard = null;
    ui.deckOpen = false;
    ui.pileView = null;
    render();
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    handleAction('start');
    return;
  }
  if (key === 'd' && state.screen !== 'title') { handleAction('deck-toggle'); return; }
  if (state.screen !== 'combat' || ui.deckOpen || ui.pileView) return;
  if (key === 'e' || key === ' ') {
    event.preventDefault();
    doEndTurn();
  } else if (/^[1-9]$/.test(key)) {
    tryPlayCard(Number(key) - 1);
  }
});

// ---- deterministic screenshot scenes ----

function walkToFloor(run, targetRow) {
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  node.visited = true;
  run.nodeId = node.id;
  run.floor = 1;
  while (node.row < targetRow) {
    const next = run.map.byId[node.next[0]];
    next.visited = true;
    node = next;
    run.nodeId = node.id;
    run.floor = node.row + 1;
  }
  return node;
}

function veteranRun(seed) {
  const run = newRun(seed);
  run.deck = [
    'parcel_slam', 'parcel_slam', 'parcel_slam', 'cardboard_guard', 'cardboard_guard',
    'cardboard_guard', 'quick_sort', 'registered_strike', 'twin_stamps', 'padded_envelope',
    'ink_bomb', 'hold_mail', 'heavy_parcel', 'filing_shield', 'sorting_frenzy', 'deadline_rush',
  ].map((id, i) => ({ id, up: i === 7 || i === 12 }));
  run.relics = ['brass_key', 'carbon_paper', 'lucky_stamp'];
  run.gold = 132;
  run.hp = 54;
  return run;
}

function shotScene(name, seed) {
  if (name === 'map') {
    state = veteranRun(seed);
    walkToFloor(state, 6);
    state.screen = 'map';
  } else if (name === 'combat') {
    state = veteranRun(seed);
    walkToFloor(state, 5);
    startCombat(state, { kind: 'combat', enemies: ['filing_golem', 'ink_imp'] });
    const c = state.combat;
    c.turn = 3;
    c.hand = ['registered_strike', 'twin_stamps', 'padded_envelope', 'ink_bomb', 'quick_sort']
      .map((id) => ({ id, up: id === 'registered_strike' }));
    c.drawPile = state.deck.slice(0, 9).map((card) => ({ ...card }));
    c.discard = state.deck.slice(9, 13).map((card) => ({ ...card }));
    c.energy = 3;
    c.playerBlock = 8;
    c.enemies[0].hp = 31;
    c.enemies[0].statuses.mark = 1;
    c.enemies[0].statuses.vuln = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 12 };
    c.enemies[1].hp = 19;
    c.enemies[1].statuses.poison = 4;
    c.enemies[1].intent = { kind: 'attack', dmg: 8 };
    c.log = ['The Filing Golem is Marked — your next hit deals +5.'];
    state.screen = 'combat';
  } else if (name === 'reward') {
    state = veteranRun(seed);
    walkToFloor(state, 7);
    state.reward = {
      gold: 44,
      cards: ['bulk_barrage', 'brass_stamp', 'tea_break'],
      relics: ['red_string', 'inkwell'],
      pickedCard: false, pickedRelic: false, chosenCard: null, chosenRelic: null,
    };
    state.screen = 'reward';
  } else if (name === 'boss') {
    state = veteranRun(seed);
    state.deck.push({ id: 'final_notice', up: true }, { id: 'union_card', up: false },
      { id: 'bubble_wrap', up: true }, { id: 'stampede', up: false });
    state.relics.push('wax_seal', 'thermos');
    state.hp = 41;
    state.gold = 58;
    walkToFloor(state, 13);
    const boss = state.map.boss;
    boss.visited = true;
    state.nodeId = boss.id;
    state.floor = 15;
    startCombat(state, { kind: 'boss', enemies: ['census_engine'] });
    const c = state.combat;
    c.turn = 6;
    c.hand = ['final_notice', 'bubble_wrap', 'registered_strike', 'sorting_frenzy', 'twin_stamps']
      .map((id) => ({ id, up: id === 'final_notice' || id === 'bubble_wrap' }));
    c.drawPile = state.deck.slice(0, 11).map((card) => ({ ...card }));
    c.discard = state.deck.slice(11, 16).map((card) => ({ ...card }));
    c.energy = 3;
    c.playerBlock = 12;
    c.statuses.strength = 3;
    c.enemies[0].hp = 164;
    c.enemies[0].block = 24;
    c.enemies[0].statuses.poison = 6;
    c.enemies[0].statuses.vuln = 1;
    c.enemies[0].intent = { kind: 'attack', dmg: 18 };
    c.log = ['The Census Engine winds up a crushing stamp. Block, courier, block!'];
    state.screen = 'combat';
  }
}

const shot = params.get('shot');
if (shot) shotScene(shot, params.get('seed') || 'shot-seed');
render();

// Exposed for headless playtests: the same state the player sees.
window.__undelivered = { get state() { return state; }, ui, handleAction };
