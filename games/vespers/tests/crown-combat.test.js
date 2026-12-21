import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  Campaign, validSave, goals, thresholds, coffers, throne, distance, inObstacle
} from '../src/crown/simulation.js'
import { Champion } from '../src/crown/champion.js'
import { buildKeep } from '../src/crown/keep.js'

const dt = 1 / 120
function runFor(game, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds / dt); i++) game.step(dt, input)
}

// Isolate a single target at sword range for timing and direction checks.
function duel(obstacles = []) {
  const events = []
  const game = new Campaign(obstacles, null, (type, actor, amount) => {
    events.push({ type, actor, amount, phase: game.p.phase })
  })
  const [foe, ...others] = game.stage
  for (const enemy of others) enemy.hidden = true
  Object.assign(foe, { x: 0, z: 4.3, alert: true, cooldown: 30 })
  return { game, p: game.p, foe, events }
}

test('sprint spends stamina, then idle recovers it without drifting through a prop', () => {
  const block = { x: 0, z: 2, w: 2.2, d: 1 }
  const game = new Campaign([block])
  runFor(game, .8, { z: -1, sprint: true })
  assert.ok(game.p.speed > 3.7 && game.p.speed <= 3.75 && game.p.stamina < 100)
  runFor(game, .65, { z: -1, sprint: true })
  assert.ok(game.p.z >= block.z + block.d / 2 + game.p.r - 1e-8)
  assert.equal(game.clearLine(game.p, { x: 0, z: 0 }), false)
  assert.ok(game.detour(game.p, { x: 0, z: 0 }).some(p => Math.abs(p.x) >= 2))
  runFor(game, 1.4)
  assert.equal(game.p.stamina, 100)
  assert.ok(game.p.speed < .001)
})

test('lock follows a strafing opponent and releases when that opponent dies', () => {
  const { game, p, foe } = duel()
  game.step(dt, { lock: true })
  assert.equal(game.lock, foe)
  runFor(game, .33, { x: 1 })
  assert.ok(p.x > .2 && Math.abs(p.moveAngle) > .5)
  game.wound(foe, 1000, p)
  assert.equal(game.lock, null)
  assert.equal(game.nearest(), undefined)
  assert.equal(foe.action, 'dead')
})

test('all three cuts register once, only after crossing the contact phase', () => {
  for (const [combo, damage] of [23, 26, 38].entries()) {
    const { game, p, foe, events } = duel()
    game.comboTime = combo ? 1 : 0
    game.chain = combo - 1
    game.step(dt, { attack: true })
    assert.equal(p.combo, combo)
    const period = [.54, .57, .73][combo]
    assert.equal(p.period, period)
    assert.equal(p.stamina, 88)
    // Stop on the final step before impact, then cross it by exactly one tick.
    const contact = period * .44
    runFor(game, (Math.ceil(contact / dt) - 1) * dt)
    assert.equal(foe.hp, foe.maxHp)
    game.step(dt)
    assert.equal(foe.hp, foe.maxHp - damage)
    runFor(game, period - contact + .05)
    const hits = events.filter(e => e.type === 'hit')
    assert.equal(hits.length, 1)
    assert.ok(hits[0].phase >= .44 && hits[0].phase < .44 + dt / period)
    assert.equal(foe.hp, foe.maxHp - damage)
    assert.equal(p.focus, 34)
  }
})

test('walls interrupt strikes, and a timed parry stuns only a frontal attacker', () => {
  const wall = { x: 0, z: 5.11, w: 3.1, d: .28 }
  const blocked = duel([wall])
  blocked.game.step(dt, { attack: true })
  runFor(blocked.game, .54)
  assert.equal(blocked.foe.hp, blocked.foe.maxHp)

  const { game, p, foe, events } = duel()
  game.step(dt, { block: true })
  foe.action = 'attack'
  game.wound(p, foe.damage, foe)
  assert.equal(p.hp, p.maxHp)
  assert.equal(foe.action, 'stun')
  assert.equal(game.run.parries, 1)
  assert.equal(p.focus, 60)
  assert.equal(events.at(-1).type, 'parry')
  game.wound(foe, 20, p)
  assert.equal(foe.hp, foe.maxHp - Math.round(20 * 1.48))

  const behind = duel()
  behind.game.step(dt, { block: true })
  behind.foe.z = behind.p.z + 1
  behind.foe.action = 'attack'
  behind.game.wound(behind.p, 17, behind.foe)
  assert.equal(behind.game.run.parries, 0)
  assert.equal(behind.p.hp, behind.p.maxHp - 17)
})

test('holding the shield beyond the parry window costs stamina and cannot guard when depleted', () => {
  const { game, p, foe } = duel()
  runFor(game, .35, { block: true })
  foe.action = 'attack'
  game.wound(p, 21, foe)
  assert.equal(p.hp, p.maxHp)
  assert.equal(p.stamina, 85)
  assert.equal(game.run.parries, 0)
  p.stamina = 10
  game.wound(p, 21, foe)
  assert.equal(p.hp, p.maxHp - 21)
})

test('a dodge buffered in hit stop resolves once and grants temporary protection', () => {
  const { game, p, foe } = duel()
  game.hitStop = .032
  game.step(dt, { dodge: true })
  assert.equal(p.action, 'idle')
  runFor(game, .07)
  assert.equal(p.action, 'dodge')
  assert.equal(p.stamina, 79)
  game.wound(p, 13, foe)
  assert.equal(p.hp, p.maxHp)
  runFor(game, .68)
  assert.equal(p.action, 'idle')
  assert.ok(Math.abs(p.z - 7.65) < 1e-6)
  assert.equal(p.yaw, 0)
  game.wound(p, 13, foe)
  assert.equal(p.hp, p.maxHp - 13)
})

test('flask healing and the focus burst apply at their own release frames', () => {
  const { game, p, foe } = duel()
  game.step(dt, { heal: true, nova: true })
  assert.equal(p.action, 'idle')
  p.hp = 24
  game.step(dt, { heal: true })
  runFor(game, .3)
  assert.equal(p.hp, 24)
  runFor(game, .88)
  assert.equal(p.hp, 24 + p.potion)
  assert.equal(p.flasks, p.maxFlasks - 1)
  p.focus = 100
  game.step(dt, { nova: true })
  assert.equal(p.focus, 0)
  runFor(game, .34)
  assert.equal(foe.hp, foe.maxHp)
  runFor(game, .27)
  assert.equal(foe.hp, foe.maxHp - 65)
  assert.equal(p.focus, 12)
})

test('gate, hero upgrades and relics survive a checkpoint, while the gate collider waits for opening', () => {
  const game = new Campaign()
  const { p } = game
  function approach(item) {
    p.x = item.x
    p.z = item.z + 1.6
  }
  approach(thresholds[0])
  assert.equal(game.interact(), false)
  for (const foe of game.stage) game.wound(foe, 1000, p)
  approach(coffers[0])
  assert.ok(game.interact())
  assert.equal(game.interact(), false)
  for (const goal of goals.slice(0, 2)) {
    approach(goal)
    assert.ok(game.interact())
    assert.equal(game.interact(), false)
  }
  approach(thresholds[0])
  assert.ok(game.interact())
  assert.equal(game.mode, 'gifts')
  game.choose(1)
  assert.equal(p.maxHp, 145)
  assert.equal(p.armor, .85)
  const blocked = () => game.colliders.some(o => inObstacle(0, -12, p.r, o))
  runFor(game, 1)
  assert.equal(blocked(), true)
  runFor(game, .6)
  assert.equal(blocked(), false)
  assert.equal(validSave(game.run), true)
  assert.equal(validSave({ ...game.run, version: -1 }), false)
  const restored = new Campaign([], game.run)
  assert.equal(restored.p.maxHp, 145)
  assert.deepEqual(restored.run.relics, [0])
  assert.deepEqual(restored.run.lit, [0, 1])
  assert.ok(restored.stage.every(e => e.absent && e.hp === 0))
  assert.equal(restored.open[0], 1)
  assert.notEqual(restored.run.gifts, game.run.gifts)
})

test('death settles once, and higher difficulty and later cycles strengthen opponents', () => {
  const { game, p, foe } = duel()
  game.wound(p, 999, foe)
  assert.equal(p.action, 'dead')
  game.wound(p, 999, foe)
  assert.equal(game.run.downs, 1)
  runFor(game, 2)
  assert.equal(game.mode, 'dead')
  game.newGame(0)
  const story = game.boss.hp
  game.newGame(2)
  const dread = game.boss.hp
  game.newGame(2, 1)
  assert.ok(game.boss.hp > dread && dread > story)
  assert.equal(game.run.downs, 0)
  assert.equal(game.p.hp, game.p.maxHp)
})

test('the king summons guards once, and the third ending requires all keepsakes', () => {
  const game = new Campaign()
  game.restore({ ...game.run, zone: 2, gifts: [0, 2] })
  assert.equal(game.p.power, 1.3)
  assert.equal(game.p.maxFlasks, 4)
  assert.equal(game.p.potion, 75)
  assert.ok(game.stage.slice(1).every(a => a.hidden))
  game.boss.hp = game.boss.maxHp / 2
  game.step(dt)
  assert.ok(game.bossRage)
  assert.ok(game.stage.slice(1).every(a => a.alert && !a.hidden))
  game.wound(game.boss, 999, game.p)
  assert.ok(game.stage.every(a => a.hp === 0))
  game.p.z = throne.z + 1.7
  assert.ok(game.interact())
  game.choose(2)
  assert.equal(game.mode, 'fate')
  game.choose(0)
  assert.equal(game.mode, 'won')
  assert.equal(game.ending, 0)
})

test('the demonstration can complete every objective through the actual keep geometry', () => {
  const materials = Object.fromEntries(['trim', 'stone', 'dark', 'gold', 'wood', 'marble']
    .map(key => [key, new T.MeshStandardMaterial()]))
  const { obstacles } = buildKeep(new T.Scene(), materials)
  assert.ok(obstacles.length > 0)
  const game = new Campaign(obstacles)
  const champion = new Champion()
  const visited = new Set()
  const liveStep = 1 / 60
  let runningTime = 0
  for (let frame = 0; frame < 150 / liveStep; frame++) {
    visited.add(game.zone)
    if (game.mode === 'gifts') game.choose(game.zone)
    if (game.mode === 'fate') game.choose(2)
    if (game.mode !== 'play') break
    game.step(liveStep, champion.input(game, liveStep))
    if (game.p.speed > 2) runningTime += liveStep
  }
  assert.ok(runningTime < game.time * .25)
  assert.ok(game.run.parries > 0)
  assert.deepEqual([...visited], [0, 1, 2])
  assert.equal(game.mode, 'won')
  assert.equal(game.ending, 2)
  assert.ok(distance(game.p, throne) < 2.56)
  assert.equal(game.run.lit.length, goals.length)
  assert.equal(game.run.relics.length, coffers.length)
  assert.equal(game.run.gifts.length, thresholds.length)
  assert.equal(game.boss.hp, 0)
})
