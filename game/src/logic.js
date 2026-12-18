// Emberfall Duels — core rules. Pure logic, no DOM, no network.
// Loaded as a classic script by game/index.html (works from file://) and
// required by tests/logic.test.mjs in Node. One source of truth for rules.

const CARD_POOL = [
  { id: 'ember-imp',    name: 'Ember Imp',    suit: 'Flame', glyph: '♠', type: 'creature', cost: 1, atk: 2, hp: 1, rarity: 'common',    text: 'Quick and spiteful.' },
  { id: 'thorn-sprite', name: 'Thorn Sprite', suit: 'Bloom', glyph: '♣', type: 'creature', cost: 1, atk: 1, hp: 3, rarity: 'common',    text: 'Small thorns, long grudges.' },
  { id: 'tide-acolyte', name: 'Tide Acolyte', suit: 'Tide',  glyph: '♥', type: 'creature', cost: 2, atk: 2, hp: 3, rarity: 'common',    text: 'The sea remembers every name.' },
  { id: 'ash-wolf',     name: 'Ash Wolf',     suit: 'Flame', glyph: '♠', type: 'creature', cost: 2, atk: 3, hp: 2, rarity: 'common',    text: 'It hunts by the smell of smoke.' },
  { id: 'stone-warden', name: 'Stone Warden', suit: 'Bloom', glyph: '♣', type: 'creature', cost: 3, atk: 2, hp: 6, rarity: 'rare',      text: 'A wall that learned to walk.', guard: true },
  { id: 'storm-dancer', name: 'Storm Dancer', suit: 'Tide',  glyph: '♥', type: 'creature', cost: 3, atk: 4, hp: 3, rarity: 'rare',      text: 'Every step is a thunderclap.' },
  { id: 'void-revenant',name: 'Void Revenant',suit: 'Void',  glyph: '♦', type: 'creature', cost: 4, atk: 5, hp: 4, rarity: 'rare',      text: 'It came back for the other half.' },
  { id: 'sun-paladin',  name: 'Sun Paladin',  suit: 'Bloom', glyph: '♣', type: 'creature', cost: 4, atk: 4, hp: 6, rarity: 'epic',      text: 'Dawn, with a sword.', guard: true },
  { id: 'magma-titan',  name: 'Magma Titan',  suit: 'Flame', glyph: '♠', type: 'creature', cost: 6, atk: 8, hp: 8, rarity: 'epic',      text: 'Mountains move aside for it.' },
  { id: 'abyss-serpent',name: 'Abyss Serpent',suit: 'Tide',  glyph: '♥', type: 'creature', cost: 5, atk: 6, hp: 6, rarity: 'epic',      text: 'The deep sends its regards.' },
  { id: 'cinder-bolt',  name: 'Cinder Bolt',  suit: 'Flame', glyph: '♠', type: 'spell',    cost: 2, dmg: 3, rarity: 'common',    text: 'Deal 3 damage to the strongest enemy.' },
  { id: 'frost-lance',  name: 'Frost Lance',  suit: 'Tide',  glyph: '♥', type: 'spell',    cost: 3, dmg: 5, rarity: 'rare',      text: 'Deal 5 damage to the strongest enemy.' },
  { id: 'verdant-mend', name: 'Verdant Mend', suit: 'Bloom', glyph: '♣', type: 'spell',    cost: 2, heal: 6, rarity: 'common',   text: 'Restore 6 Health to your hero.' },
  { id: 'void-surge',   name: 'Void Surge',   suit: 'Void',  glyph: '♦', type: 'spell',    cost: 4, dmg: 4, draw: 1, rarity: 'epic', text: 'Deal 4 damage to the enemy hero. Draw a card.' },
];

const BOARD_MAX = 4;
const HAND_MAX = 7;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function buildDeck(rand) {
  const deck = [];
  for (const c of CARD_POOL) deck.push(c, c);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // Guarantee a playable opening: one cheap creature near the top.
  const cheap = deck.findIndex(c => c.type === 'creature' && c.cost <= 2);
  if (cheap > 3) [deck[1], deck[cheap]] = [deck[cheap], deck[1]];
  return deck.map(c => ({ ...c }));
}

function hero(name, title) {
  return { name, title, hp: 30, maxHp: 30, energy: 1, maxEnergy: 1, hand: [], board: [], deck: [], fatigue: 0 };
}

function createGame(seed = 1) {
  const rand = rng(seed);
  const g = {
    player: hero('You', 'Ember Champion'),
    enemy: hero('Vex', 'Ashen Warlord'),
    turn: 'player', round: 1, winner: null, log: [], rand,
  };
  g.player.deck = buildDeck(rand);
  g.enemy.deck = buildDeck(rand);
  for (let i = 0; i < 4; i++) { draw(g, 'player'); draw(g, 'enemy'); }
  g.player.energy = g.player.maxEnergy = 1;
  g.enemy.energy = g.enemy.maxEnergy = 1;
  log(g, 'The duel begins. Spend energy, summon creatures, break Vex before he breaks you.');
  return g;
}

function log(g, msg) { g.log.push(msg); if (g.log.length > 40) g.log.shift(); }
const other = side => (side === 'player' ? 'enemy' : 'player');

function draw(g, side) {
  const h = g[side];
  if (h.deck.length === 0) {
    h.fatigue += 1;
    h.hp -= h.fatigue;
    log(g, `${h.name} is out of cards and takes ${h.fatigue} fatigue damage.`);
    checkWinner(g);
    return null;
  }
  const card = h.deck.pop();
  if (h.hand.length < HAND_MAX) h.hand.push(card);
  return card;
}

function playCard(g, side, handIndex) {
  if (g.winner) return { ok: false, why: 'game over' };
  const h = g[side], foe = g[other(side)];
  const card = h.hand[handIndex];
  if (!card) return { ok: false, why: 'no such card' };
  if (card.cost > h.energy) return { ok: false, why: 'not enough energy' };
  if (card.type === 'creature' && h.board.length >= BOARD_MAX) return { ok: false, why: 'board is full' };
  h.energy -= card.cost;
  h.hand.splice(handIndex, 1);
  if (card.type === 'creature') {
    h.board.push({ ...card, curHp: card.hp, ready: false });
    log(g, `${h.name} summoned ${card.name} (${card.atk}/${card.hp}).`);
  } else {
    log(g, `${h.name} cast ${card.name}.`);
    if (card.heal) { h.hp = Math.min(h.maxHp, h.hp + card.heal); log(g, `${h.name} restored ${card.heal} Health.`); }
    if (card.dmg && card.id === 'void-surge') { foe.hp -= card.dmg; log(g, `${foe.name} took ${card.dmg} damage.`); }
    else if (card.dmg) {
      if (foe.board.length) {
        let t = 0;
        foe.board.forEach((c, i) => { if (c.atk + c.curHp > foe.board[t].atk + foe.board[t].curHp) t = i; });
        foe.board[t].curHp -= card.dmg;
        log(g, `${foe.board[t].name} took ${card.dmg} damage.`);
        cleanup(g, other(side));
      } else { foe.hp -= card.dmg; log(g, `${foe.name} took ${card.dmg} damage.`); }
    }
    if (card.draw) draw(g, side);
  }
  checkWinner(g);
  return { ok: true, card };
}

function cleanup(g, side) {
  const h = g[side];
  for (const c of h.board.filter(c => c.curHp <= 0)) log(g, `${c.name} was destroyed.`);
  h.board = h.board.filter(c => c.curHp > 0);
}

function attack(g, side, boardIndex, target) {
  if (g.winner) return { ok: false, why: 'game over' };
  const h = g[side], foe = g[other(side)];
  const atk = h.board[boardIndex];
  if (!atk) return { ok: false, why: 'no such creature' };
  if (!atk.ready) return { ok: false, why: 'creature is exhausted' };
  if (atk.atk <= 0) return { ok: false, why: 'cannot attack' };
  const guards = foe.board.map((c, i) => (c.guard ? i : -1)).filter(i => i >= 0);
  if (guards.length && (target === 'hero' || !guards.includes(target)))
    return { ok: false, why: 'a Guard creature must be attacked first' };
  atk.ready = false;
  if (target === 'hero') {
    foe.hp -= atk.atk;
    log(g, `${atk.name} struck ${foe.name} for ${atk.atk}.`);
  } else {
    const def = foe.board[target];
    if (!def) return { ok: false, why: 'no such target' };
    def.curHp -= atk.atk;
    atk.curHp -= def.atk;
    log(g, `${atk.name} traded blows with ${def.name}.`);
    cleanup(g, side); cleanup(g, other(side));
  }
  checkWinner(g);
  return { ok: true };
}

function checkWinner(g) {
  if (g.enemy.hp <= 0 && g.player.hp > 0) g.winner = 'player';
  else if (g.player.hp <= 0 && g.enemy.hp > 0) g.winner = 'enemy';
  else if (g.player.hp <= 0 && g.enemy.hp <= 0) g.winner = 'enemy';
  if (g.winner) log(g, g.winner === 'player' ? 'Victory! Vex crumbles into ash.' : 'Defeat. The embers go dark.');
}

function startTurn(g, side) {
  const h = g[side];
  h.maxEnergy = Math.min(10, h.maxEnergy + 1);
  h.energy = h.maxEnergy;
  for (const c of h.board) c.ready = true;
  draw(g, side);
}

function endTurn(g) {
  if (g.winner) return;
  g.turn = other(g.turn);
  if (g.turn === 'player') g.round += 1;
  startTurn(g, g.turn);
  log(g, `— ${g[g.turn].name}'s turn (round ${g.round}) —`);
}

// Simple greedy AI: play the most expensive affordable cards, trade into
// guards / lethal threats, otherwise hit the hero.
function aiTakeTurn(g) {
  if (g.winner || g.turn !== 'enemy') return;
  let guard = 0;
  while (guard++ < 30 && !g.winner) {
    const affordable = g.enemy.hand
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.cost <= g.enemy.energy && (c.type !== 'creature' || g.enemy.board.length < BOARD_MAX))
      .sort((a, b) => b.c.cost - a.c.cost);
    if (!affordable.length) break;
    if (!playCard(g, 'enemy', affordable[0].i).ok) break;
  }
  guard = 0;
  while (guard++ < 30 && !g.winner) {
    const i = g.enemy.board.findIndex(c => c.ready && c.atk > 0);
    if (i < 0) break;
    const guards = g.player.board.map((c, j) => (c.guard ? j : -1)).filter(j => j >= 0);
    let target = 'hero';
    if (guards.length) target = guards[0];
    else {
      const threat = g.player.board.findIndex(c => c.atk >= 5 && c.curHp <= g.enemy.board[i].atk);
      if (threat >= 0) target = threat;
    }
    if (!attack(g, 'enemy', i, target).ok) break;
  }
  if (!g.winner) endTurn(g);
}

const EmberLogic = { CARD_POOL, createGame, playCard, attack, endTurn, aiTakeTurn, draw };
if (typeof module !== 'undefined' && module.exports) module.exports = EmberLogic;
if (typeof window !== 'undefined') window.EmberLogic = EmberLogic;
