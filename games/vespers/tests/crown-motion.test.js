import test from 'node:test'
import assert from 'node:assert/strict'
import { Campaign, coffers } from '../src/crown/simulation.js'

const dt = 1 / 60
function trainingGround() {
  const game = new Campaign()
  for (const enemy of game.stage) enemy.hidden = true
  return game
}

test('walking, accelerating into a run, reversing and braking respect inertia', () => {
  const game = trainingGround()
  const p = game.p
  for (const [input, speed] of [
    [{z: -1}, 1.65],
    [{z: -1, sprint: true}, 3.75],
    [{z: 1, sprint: true}, 1.03],
    [{x: 1}, 1.29],
    [{}, 0],
  ]) {
    for (let frame = 0; frame < 90; frame++) {
      const {vx, vz} = p
      game.step(dt, input)
      assert.ok(Math.hypot(p.vx - vx, p.vz - vz) <= 8 * dt + 1e-9)
      assert.ok(p.speed <= 3.75 + 1e-9)
      assert.equal(p.yaw, 0)
    }
    assert.ok(Math.abs(p.speed - speed) < .001)
  }
})

test('turns across the rear bearing and interactions never snap to a heading', () => {
  const game = trainingGround()
  const p = game.p
  const box = coffers[0]
  p.x = box.x
  p.z = box.z - 1.7
  assert.ok(game.interact())
  assert.equal(p.yaw, 0)
  for (let frame = 0; frame < 160; frame++) {
    const {yaw, turnRate} = p
    const heading = frame < 55 ? Math.PI : frame < 80 ? -Math.PI + .08 : 0
    game.step(dt, {yaw: heading, z: -Math.cos(heading), x: -Math.sin(heading)})
    assert.ok(Math.abs(p.yaw - yaw) <= 3.45 * dt + 1e-8)
    assert.ok(Math.abs(p.turnRate - turnRate) <= 16 * dt)
    if (frame === 78) assert.ok(Math.abs(p.yaw - Math.PI) < .2)
  }
})

test('cuts and evasive footwork travel a fixed distance at different tick rates', () => {
  for (const hz of [30, 60, 120]) {
    // Cubic steps reach 1.5 times their average speed at the midpoint.
    // A sword step occupies phases .045 to .54 of the faster attack.
    for (const [input, length, duration] of [
      [{attack: true}, .35, .54 * (.54 - .045)],
      [{attack: true, line: 'thrust'}, .35, .48 * (.54 - .045)],
      [{dodge: true, x: -1}, 1.65, .68],
      [{dodge: true}, 1.65, .68]
    ]) {
      const game = trainingGround()
      const p = game.p
      const peak = 1.5 * length / duration
      let measured = 0
      for (let j = 0; j < hz; j++) {
        game.step(1 / hz, j ? {} : input)
        measured = Math.max(measured, p.speed)
        assert.ok(p.speed <= peak + 1e-8)
        assert.ok(p.distance <= length + .00001)
      }
      assert.ok(measured >= .96 * peak)
      assert.ok(Math.abs(p.distance - length) < .00001)
      assert.ok(p.speed < .001)
      assert.equal(p.yaw, 0)
    }
  }
})

test('a planted sword cut can miss a foe outside its physical reach', () => {
  const game = trainingGround()
  const target = game.stage[0]
  Object.assign(target, {x: 0, z: game.p.z - 2.67, hidden: false})
  game.step(dt, {attack: true})
  for (let i = 0; i < 31; i++) {
    target.x = 0
    target.z = 6 - 2.67
    game.step(dt)
  }
  assert.equal(target.hp, target.maxHp)
})

test('the guard closes with one measured step and lands on phase .64', () => {
  const game = trainingGround()
  const guard = game.stage[0]
  Object.assign(guard, {x: 0, z: game.p.z - 1.88, hidden: false, alert: true, cooldown: 0})
  game.step(dt)
  assert.equal(guard.action, 'attack')
  assert.equal(guard.period, 1.15)
  const contacts = []
  game.emit = type => { if (type === 'hurt') contacts.push(guard.phase) }
  // Measure only the committed step. Once free, the guard can strafe.
  for (let i = 1; i < Math.ceil(1.15 / dt); i++) game.step(dt)
  assert.equal(contacts.length, 1)
  assert.ok(contacts[0] >= .64 && contacts[0] < .64 + dt / guard.period)
  assert.ok(Math.abs(guard.distance - .35) < .001)
  assert.ok(game.p.distance > 0 && game.p.distance < .2)
})
