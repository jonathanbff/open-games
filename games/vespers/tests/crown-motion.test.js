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




