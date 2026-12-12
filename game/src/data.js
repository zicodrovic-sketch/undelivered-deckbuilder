// Every card, enemy, relic and event in UNDELIVERED, as plain data.
// Card effects are declarative fields the engine interprets:
//   dmg/hits  attack damage per hit      block   block gained
//   draw      cards drawn                energy  energy gained
//   poison    poison stacks on target    weak    Weak on target
//   vuln      Vulnerable on target       mark    Mark stacks on target
//   strength  permanent Strength         dex     permanent Dexterity
//   heal      HP restored                gold    gold gained
//   aoe       hits every enemy           exhaust card leaves the combat
//   power     stays in play all combat   bonusVsIntent  extra dmg if the
//             target intends to attack   blockPerHand   block per hand card
// `up` overrides fields when the card is upgraded at a rest site.

export const CARDS = {
  // ---- starter deck ----
  parcel_slam: { name: 'Parcel Slam', cost: 1, type: 'attack', rarity: 'starter', icon: 'parcel',
    text: 'Deal 7 damage.', fx: { dmg: 7 }, up: { dmg: 10 }, upText: 'Deal 10 damage.' },
  cardboard_guard: { name: 'Cardboard Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield',
    text: 'Gain 6 Block.', fx: { block: 6 }, up: { block: 9 }, upText: 'Gain 9 Block.' },
  quick_sort: { name: 'Quick Sort', cost: 1, type: 'skill', rarity: 'starter', icon: 'sort',
    text: 'Draw 2 cards.', fx: { draw: 2 }, up: { draw: 3 }, upText: 'Draw 3 cards.' },

  // ---- common attacks ----
  postmark_punch: { name: 'Postmark Punch', cost: 0, type: 'attack', rarity: 'common', icon: 'stamp',
    text: 'Deal 4 damage.', fx: { dmg: 4 }, up: { dmg: 6 }, upText: 'Deal 6 damage.' },
  twin_stamps: { name: 'Twin Stamps', cost: 1, type: 'attack', rarity: 'common', icon: 'stamp',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { dmg: 5 }, upText: 'Deal 5 damage twice.' },
  red_tape_lash: { name: 'Red Tape Lash', cost: 1, type: 'attack', rarity: 'common', icon: 'tape',
    text: 'Deal 5 damage. Apply 2 Weak.', fx: { dmg: 5, weak: 2 }, up: { dmg: 7, weak: 3 },
    upText: 'Deal 7 damage. Apply 3 Weak.' },
  heavy_parcel: { name: 'Heavy Parcel', cost: 2, type: 'attack', rarity: 'common', icon: 'parcel',
    text: 'Deal 15 damage.', fx: { dmg: 15 }, up: { dmg: 20 }, upText: 'Deal 20 damage.' },
  fragile_crate: { name: 'Fragile Crate', cost: 1, type: 'attack', rarity: 'common', icon: 'crate',
    text: 'Deal 9 damage.', fx: { dmg: 9 }, up: { dmg: 12 }, upText: 'Deal 12 damage.' },
  return_sender: { name: 'Return to Sender', cost: 1, type: 'attack', rarity: 'common', icon: 'return',
    text: 'Deal 7 damage. If the enemy intends to attack, deal 7 more.',
    fx: { dmg: 7, bonusVsIntent: 7 }, up: { dmg: 9, bonusVsIntent: 9 },
    upText: 'Deal 9 damage. If the enemy intends to attack, deal 9 more.' },

  // ---- common skills ----
  padded_envelope: { name: 'Padded Envelope', cost: 1, type: 'skill', rarity: 'common', icon: 'envelope',
    text: 'Gain 8 Block.', fx: { block: 8 }, up: { block: 11 }, upText: 'Gain 11 Block.' },
  filing_shield: { name: 'Filing Shield', cost: 1, type: 'skill', rarity: 'common', icon: 'shield',
    text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 }, up: { block: 9 },
    upText: 'Gain 9 Block. Draw 1 card.' },
  change_address: { name: 'Change of Address', cost: 0, type: 'skill', rarity: 'common', icon: 'sort',
    text: 'Draw 1 card. Gain 3 Block.', fx: { draw: 1, block: 3 }, up: { block: 5 },
    upText: 'Draw 1 card. Gain 5 Block.' },
  hold_mail: { name: 'Hold the Mail', cost: 1, type: 'skill', rarity: 'common', icon: 'tape',
    text: 'Apply 2 Weak and 2 Vulnerable.', fx: { weak: 2, vuln: 2 }, up: { weak: 3, vuln: 3 },
    upText: 'Apply 3 Weak and 3 Vulnerable.' },
  ink_splash: { name: 'Ink Splash', cost: 1, type: 'skill', rarity: 'common', icon: 'ink',
    text: 'Apply 5 Poison.', fx: { poison: 5 }, up: { poison: 7 }, upText: 'Apply 7 Poison.' },
  bubble_wrap: { name: 'Bubble Wrap', cost: 2, type: 'skill', rarity: 'common', icon: 'shield',
    text: 'Gain 15 Block.', fx: { block: 15 }, up: { block: 19 }, upText: 'Gain 19 Block.' },

  // ---- uncommon ----
  bulk_barrage: { name: 'Bulk Mail Barrage', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'parcel',
    text: 'Deal 3 damage 4 times.', fx: { dmg: 3, hits: 4 }, up: { dmg: 4 },
    upText: 'Deal 4 damage 4 times.' },
  registered_strike: { name: 'Registered Strike', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'stamp',
    text: 'Deal 8 damage. Apply 1 Mark.', fx: { dmg: 8, mark: 1 }, up: { dmg: 11 },
    upText: 'Deal 11 damage. Apply 1 Mark.' },
  ink_bomb: { name: 'Ink Bomb', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'ink',
    text: 'Deal 6 damage. Apply 4 Poison.', fx: { dmg: 6, poison: 4 }, up: { dmg: 8, poison: 6 },
    upText: 'Deal 8 damage. Apply 6 Poison.' },
  signature_required: { name: 'Signature Required', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'pen',
    text: 'Deal 13 damage. Apply 1 Weak and 1 Vulnerable.',
    fx: { dmg: 13, weak: 1, vuln: 1 }, up: { dmg: 17, weak: 2, vuln: 2 },
    upText: 'Deal 17 damage. Apply 2 Weak and 2 Vulnerable.' },
  deadline_rush: { name: 'Deadline Rush', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'clock',
    text: 'Deal 7 damage. If the enemy is Vulnerable, deal 6 more.',
    fx: { dmg: 7, bonusVsVuln: 6 }, up: { dmg: 9, bonusVsVuln: 8 },
    upText: 'Deal 9 damage. If the enemy is Vulnerable, deal 8 more.' },
  stampede: { name: 'Stampede', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'stamp',
    text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, aoe: true }, up: { dmg: 11 },
    upText: 'Deal 11 damage to ALL enemies.' },
  express_lane: { name: 'Express Lane', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'bolt',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true }, up: { energy: 2 },
    upText: 'Gain 2 Energy. Exhaust.' },
  tea_break: { name: 'Tea Break', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'tea',
    text: 'Heal 5 HP. Exhaust.', fx: { heal: 5, exhaust: true }, up: { heal: 8 },
    upText: 'Heal 8 HP. Exhaust.' },
  sorting_frenzy: { name: 'Sorting Frenzy', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'sort',
    text: 'Draw 3 cards.', fx: { draw: 3 }, up: { draw: 4 }, upText: 'Draw 4 cards.' },
  carbon_copy: { name: 'Carbon Copy', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'envelope',
    text: 'Gain 3 Block for each card in your hand.', fx: { blockPerHand: 3 },
    up: { blockPerHand: 4 }, upText: 'Gain 4 Block for each card in your hand.' },
  priority_handling: { name: 'Priority Handling', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'bolt',
    text: 'Gain 2 Strength.', fx: { strength: 2 }, up: { strength: 3 }, upText: 'Gain 3 Strength.' },
  sealed_poison: { name: 'Sealed in Ink', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'ink',
    text: 'Apply 8 Poison.', fx: { poison: 8 }, up: { poison: 11 }, upText: 'Apply 11 Poison.' },
  insurance_policy: { name: 'Insurance Policy', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'shield',
    text: 'Gain 9 Block. Gain 12 gold.', fx: { block: 9, gold: 12 }, up: { block: 12, gold: 18 },
    upText: 'Gain 12 Block. Gain 18 gold.' },

  // ---- rare ----
  union_card: { name: 'Union Card', cost: 1, type: 'power', rarity: 'rare', icon: 'card',
    text: 'Gain 2 Strength. Draw 1 card each turn.', fx: { strength: 2, power: 'draw1' },
    up: { strength: 3 }, upText: 'Gain 3 Strength. Draw 1 card each turn.' },
  night_shift: { name: 'Night Shift', cost: 2, type: 'power', rarity: 'rare', icon: 'moon',
    text: 'Draw 1 extra card each turn. Gain 1 Strength.',
    fx: { strength: 1, power: 'draw1' }, up: { strength: 2 },
    upText: 'Draw 1 extra card each turn. Gain 2 Strength.' },
  brass_stamp: { name: 'Brass Stamp', cost: 1, type: 'power', rarity: 'rare', icon: 'stamp',
    text: 'Your attacks apply 1 Mark.', fx: { power: 'markOnHit' },
    up: { strength: 1 }, upText: 'Gain 1 Strength. Your attacks apply 1 Mark.' },
  sorting_machine: { name: 'Sorting Machine', cost: 2, type: 'power', rarity: 'rare', icon: 'gear',
    text: 'At the start of your turn, gain 5 Block.', fx: { power: 'block5' },
    up: {}, upCost: 1, upText: 'At the start of your turn, gain 5 Block.' },
  overtime: { name: 'Overtime', cost: 2, type: 'power', rarity: 'rare', icon: 'clock',
    text: 'Gain 1 extra Energy each turn.', fx: { power: 'energy1' },
    up: {}, upCost: 1, upText: 'Gain 1 extra Energy each turn.' },
  rubber_soles: { name: 'Rubber Soles', cost: 1, type: 'power', rarity: 'rare', icon: 'boot',
    text: 'Gain 2 Dexterity. Block cards give more Block.', fx: { dex: 2, power: 'none' },
    up: { dex: 3 }, upText: 'Gain 3 Dexterity. Block cards give more Block.' },
  final_notice: { name: 'Final Notice', cost: 3, type: 'attack', rarity: 'rare', icon: 'envelope',
    text: 'Deal 26 damage. Apply 2 Vulnerable.', fx: { dmg: 26, vuln: 2 },
    up: { dmg: 34 }, upText: 'Deal 34 damage. Apply 2 Vulnerable.' },
  dead_letter: { name: 'Dead Letter', cost: 2, type: 'attack', rarity: 'rare', icon: 'ink',
    text: 'Deal 10 damage. Apply 8 Poison.', fx: { dmg: 10, poison: 8 },
    up: { dmg: 13, poison: 11 }, upText: 'Deal 13 damage. Apply 11 Poison.' },
};

export const STARTER_DECK = [
  'parcel_slam', 'parcel_slam', 'parcel_slam', 'parcel_slam', 'parcel_slam',
  'cardboard_guard', 'cardboard_guard', 'cardboard_guard', 'cardboard_guard',
  'quick_sort',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Enemy moves: {kind:'attack',dmg,hits} {kind:'block',amt} {kind:'buff',str}
// {kind:'debuff',weak,vuln,poison} {kind:'charge'} (telegraphs the next move)
// Patterns cycle in order, so every intent shown is honest.
export const ENEMIES = {
  ink_imp: { name: 'Ink Imp', hp: [22, 26], art: 'imp', blurb: 'It drinks from the inkwells.',
    pattern: [{ kind: 'attack', dmg: 5 }, { kind: 'debuff', poison: 3 }, { kind: 'attack', dmg: 7 }] },
  parcel_mimic: { name: 'Parcel Mimic', hp: [28, 33], art: 'mimic', blurb: 'Fragile. Do not shake.',
    pattern: [{ kind: 'attack', dmg: 7 }, { kind: 'block', amt: 9 }, { kind: 'attack', dmg: 10 }] },
  queue_wraith: { name: 'Queue Wraith', hp: [25, 30], art: 'wraith', blurb: 'Still holding ticket 000.',
    pattern: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  pigeon: { name: 'Pigeon of Doom', hp: [23, 28], art: 'pigeon', blurb: 'It has seen your address.',
    pattern: [{ kind: 'attack', dmg: 3, hits: 3 }, { kind: 'block', amt: 8 }, { kind: 'attack', dmg: 8 }] },
  filing_golem: { name: 'Filing Golem', hp: [42, 50], art: 'golem', blurb: 'Drawers full of yesterdays.',
    pattern: [{ kind: 'attack', dmg: 11 }, { kind: 'block', amt: 12 }, { kind: 'charge' }, { kind: 'attack', dmg: 16 }] },
  tape_serpent: { name: 'Red-Tape Serpent', hp: [38, 45], art: 'serpent', blurb: 'It constricts in triplicate.',
    pattern: [{ kind: 'debuff', weak: 1, vuln: 1 }, { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  stamp_brute: { name: 'Stamp Brute', hp: [48, 56], art: 'brute', blurb: 'DENIED. DENIED. DENIED.',
    pattern: [{ kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 9 }, { kind: 'charge' }, { kind: 'attack', dmg: 17 }] },
  lost_luggage: { name: 'Lost Luggage', hp: [36, 43], art: 'luggage', blurb: 'Nobody claimed it. It noticed.',
    pattern: [{ kind: 'attack', dmg: 5, hits: 2 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 11 }] },
  // elites
  auditor: { name: 'The Auditor', hp: [90, 98], art: 'auditor', elite: true,
    blurb: 'Every tomorrow must balance.',
    pattern: [{ kind: 'debuff', weak: 2, vuln: 2 }, { kind: 'attack', dmg: 15 },
      { kind: 'attack', dmg: 7, hits: 2 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 17 }] },
  post_hound: { name: 'Postmaster\u2019s Hound', hp: [80, 88], art: 'hound', elite: true,
    blurb: 'It fetches. It does not return.',
    pattern: [{ kind: 'attack', dmg: 8, hits: 2 }, { kind: 'buff', str: 3 },
      { kind: 'charge' }, { kind: 'attack', dmg: 20 }] },
  // boss
  census_engine: { name: 'THE CENSUS ENGINE', hp: [205, 205], art: 'engine', boss: true,
    blurb: 'It counted everyone. Then it filed them.',
    pattern: [{ kind: 'attack', dmg: 18 }, { kind: 'debuff', weak: 2, vuln: 1, poison: 3 },
      { kind: 'block', amt: 22 }, { kind: 'attack', dmg: 10, hits: 2 },
      { kind: 'charge' }, { kind: 'attack', dmg: 30 }, { kind: 'buff', str: 2 }] },
};

export const RELICS = {
  brass_key: { name: 'Brass Key', icon: 'key', text: 'Gain 1 Energy on the first turn of each combat.' },
  lucky_stamp: { name: 'Lucky Stamp', icon: 'stamp', text: 'Combat gold rewards are 50% larger.' },
  thermos: { name: 'Battered Thermos', icon: 'tea', text: 'Heal 3 HP after each combat.' },
  carbon_paper: { name: 'Carbon Paper', icon: 'envelope', text: 'Start each combat with 7 Block.' },
  red_string: { name: 'Red String', icon: 'tape', text: 'Draw 2 extra cards on the first turn of each combat.' },
  pocket_watch: { name: 'Pocket Watch', icon: 'clock', text: 'Resting heals 15 extra HP.' },
  spare_satchel: { name: 'Spare Satchel', icon: 'parcel', text: 'Shop prices are 25% lower.' },
  inkwell: { name: 'Bottomless Inkwell', icon: 'ink', text: 'Your Poison applies 2 extra stacks.' },
  union_pin: { name: 'Union Pin', icon: 'card', text: '+8 Max HP, and heal 8 HP now.' },
  wax_seal: { name: 'Wax Seal', icon: 'stamp', text: 'Start each combat with 1 Strength.' },
  glass_eye: { name: 'Glass Eye', icon: 'eye', text: 'Enemies start combat with 1 Vulnerable.' },
  iron_sole: { name: 'Iron Sole', icon: 'boot', text: 'Gain 1 Dexterity in every combat.' },
};

export const EVENTS = [
  { id: 'lost_birthday', title: 'A Lost Birthday', art: 'envelope',
    body: 'A parcel hums with party horns. The label reads: FOR SOMEONE, TOMORROW, WHOEVER THEY ARE NOW.',
    choices: [
      { label: 'Deliver it to yourself', detail: 'Heal 12 HP.', fx: { heal: 12 } },
      { label: 'Sell the contents', detail: 'Gain 55 gold. Lose 4 HP to guilt and glitter.', fx: { gold: 55, hp: -4 } },
    ] },
  { id: 'pigeon_union', title: 'The Pigeon Union', art: 'pigeon',
    body: 'Three hundred pigeons stare at you from the rafters. Their shop steward coos a list of demands.',
    choices: [
      { label: 'Pay the crumb tax', detail: 'Lose 30 gold. Gain a random relic.', fx: { gold: -30, relic: true } },
      { label: 'Negotiate hard', detail: 'Upgrade a random card.', fx: { upgradeRandom: true } },
      { label: 'Walk away slowly', detail: 'Nothing happens. The cooing follows you.', fx: {} },
    ] },
  { id: 'cancelled_sunrise', title: 'Cancelled Sunrise', art: 'moon',
    body: 'A sunrise sits in a crate marked RETURNED: RECIPIENT MOVED. It is warm. It is patient.',
    choices: [
      { label: 'Open the crate', detail: '+6 Max HP.', fx: { maxHp: 6 } },
      { label: 'Ship it onward', detail: 'Gain 70 gold.', fx: { gold: 70 } },
    ] },
  { id: 'misfiled_goodbye', title: 'A Misfiled Goodbye', art: 'wraith',
    body: 'An envelope whispers a goodbye meant for someone else, years ago. It only wants to be read once.',
    choices: [
      { label: 'Read it aloud', detail: 'Remove a random card from your deck. Heal 6 HP.', fx: { removeRandom: true, heal: 6 } },
      { label: 'File it under F', detail: 'Gain 40 gold from the lost-and-found bounty.', fx: { gold: 40 } },
    ] },
  { id: 'sorting_shrine', title: 'Shrine of the First Sorter', art: 'gear',
    body: 'Brass hands sort invisible letters forever. A slot accepts offerings of card stock.',
    choices: [
      { label: 'Offer a card', detail: 'Remove a random card. Gain a random relic.', fx: { removeRandom: true, relic: true } },
      { label: 'Offer gold', detail: 'Lose 45 gold. Upgrade a random card.', fx: { gold: -45, upgradeRandom: true } },
      { label: 'Bow and leave', detail: 'Heal 5 HP.', fx: { heal: 5 } },
    ] },
  { id: 'night_counter', title: 'The Night Counter', art: 'clock',
    body: 'A clerk with no shadow stamps forms in the dark. "One miracle per customer," she says.',
    choices: [
      { label: 'Ask for health', detail: 'Heal 18 HP.', fx: { heal: 18 } },
      { label: 'Ask for wealth', detail: 'Gain 85 gold. Lose 6 HP.', fx: { gold: 85, hp: -6 } },
    ] },
];

export const NODE_META = {
  combat: { glyph: '\u2694', label: 'Combat', color: '#e4572e' },
  elite: { glyph: '\u2605', label: 'Elite', color: '#f2b705' },
  rest: { glyph: '\u2615', label: 'Rest', color: '#2ec4b6' },
  shop: { glyph: '$', label: 'Shop', color: '#ffd166' },
  event: { glyph: '?', label: 'Event', color: '#c77dff' },
  boss: { glyph: '\u2620', label: 'BOSS', color: '#ff3355' },
};

export const PLAYER_MAX_HP = 80;
export const MAP_ROWS = 14; // rows 0..13, then the boss row
export const BOSS_ROW = 14;
