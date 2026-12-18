import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { createGame, playCard, attack, endTurn, aiTakeTurn, CARD_POOL } = createRequire(import.meta.url)('../game/src/logic.js');

// Setup: both heroes, hands, energy
let g = createGame(42);
assert.equal(g.player.hp, 30);
assert.equal(g.enemy.hp, 30);
assert.equal(g.player.hand.length, 4);
assert.equal(g.enemy.hand.length, 4);
assert.ok(g.player.energy >= 1);
assert.equal(g.turn, 'player');
assert.equal(g.winner, null);
assert.ok(CARD_POOL.length >= 12, 'card pool has variety');
for (const c of CARD_POOL) {
  assert.ok(c.cost >= 0 && c.name && c.suit, `card ${c.id} readable cost/suit`);
}

// Playing a creature spends energy and puts it on board
g = createGame(7);
g.player.energy = 10; g.player.maxEnergy = 10;
const creatureIdx = g.player.hand.findIndex(c => c.type === 'creature');
assert.ok(creatureIdx >= 0, 'opening hand has a creature (seeded)');
const before = g.player.energy;
const played = playCard(g, 'player', creatureIdx);
assert.equal(played.ok, true);
assert.equal(g.player.board.length, 1);
assert.equal(g.player.energy, before - played.card.cost);

// Cannot play a card you cannot afford
g = createGame(7);
g.player.energy = 0;
const pricey = g.player.hand.findIndex(c => c.cost > 0);
assert.equal(playCard(g, 'player', pricey).ok, false);
assert.equal(g.player.board.length, 0);

// Summoning sickness: a fresh creature cannot attack this turn
g = createGame(7);
g.player.energy = 10;
playCard(g, 'player', g.player.hand.findIndex(c => c.type === 'creature'));
assert.equal(attack(g, 'player', 0, 'hero').ok, false, 'fresh creature is exhausted');

// Combat: ready creature damages enemy hero; win at 0 hp
g = createGame(7);
g.player.energy = 10;
playCard(g, 'player', g.player.hand.findIndex(c => c.type === 'creature'));
g.player.board[0].ready = true;
g.enemy.hp = g.player.board[0].atk;
assert.equal(attack(g, 'player', 0, 'hero').ok, true);
assert.equal(g.winner, 'player');

// Creature combat trades damage and removes the dead
g = createGame(7);
g.player.energy = 10; g.enemy.energy = 10;
playCard(g, 'player', g.player.hand.findIndex(c => c.type === 'creature'));
playCard(g, 'enemy', g.enemy.hand.findIndex(c => c.type === 'creature'));
g.player.board[0].atk = 99; g.player.board[0].ready = true;
assert.equal(attack(g, 'player', 0, 0).ok, true);
assert.equal(g.enemy.board.length, 0, 'dead defender removed');

// End turn: energy grows/refills, draw happens, AI acts and returns turn
g = createGame(11);
const handBefore = g.player.hand.length;
endTurn(g);
assert.equal(g.turn, 'enemy');
aiTakeTurn(g);
assert.equal(g.turn, 'player');
assert.ok(g.player.maxEnergy >= 2);
assert.equal(g.player.energy, g.player.maxEnergy);
assert.ok(g.player.hand.length >= handBefore, 'drew at turn start (or board plays net out)');

// Full simulated game terminates with a winner
g = createGame(123);
let guard = 0;
while (!g.winner && guard++ < 200) {
  // greedy player: play everything affordable, attack face, end turn
  let acted = true;
  while (acted && !g.winner) {
    acted = false;
    const i = g.player.hand.findIndex(c => c.cost <= g.player.energy && (c.type !== 'creature' || g.player.board.length < 4));
    if (i >= 0 && playCard(g, 'player', i).ok) acted = true;
    const a = g.player.board.findIndex(c => c.ready && c.atk > 0);
    if (a >= 0 && attack(g, 'player', a, 'hero').ok) acted = true;
  }
  if (g.winner) break;
  endTurn(g);
  aiTakeTurn(g);
}
assert.ok(g.winner === 'player' || g.winner === 'enemy', `game ended, winner=${g.winner} after ${guard} rounds`);

console.log('ALL LOGIC TESTS PASSED');
