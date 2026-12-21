import test from 'node:test'
import assert from 'node:assert/strict'
import {footwork} from '../src/crown/actors-feet.js'
import {makeFighter} from '../src/crown/actors.js'
import {Campaign} from '../src/crown/simulation.js'

test('loaded soles stay in world space while stepping, strafing and pivoting', () => {
  for (const hz of [30, 60, 120]) {
    for (const [vx, vz, turn, minCadence, maxCadence] of [
      [0, -.45, 0, 70, 86],
      [0, -1.65, 0, 112, 134],
      [0, -3.75, 0, 160, 185],
      [1.29, 0, 0, 150, 175],
      [0, 0, 2.6, 150, 175]
    ]) {
      const root = {position: {x: 0, z: 0}, rotation: {y: 0}}
      const legs = [{}, {}]
      const solver = footwork(root, {x: 1.014, z: 1.014}, legs, true)
      const impacts = []
      let planted = 0
      for (let frame = 0; frame < 8 * hz; frame++) {
        root.position.x += vx / hz
        root.position.z += vz / hz
        root.rotation.y += turn / hz
        const pose = solver.step(1 / hz, {}, frame === 0, 0, 0)
        assert.ok(legs[1].x - legs[0].x > .16)
        if (frame < hz) continue
        if (pose.contact) {
          assert.ok(pose.impact > 0 && pose.impact <= 1)
          if (impacts.length) assert.equal(Math.sign(impacts.at(-1)), -pose.contact)
          impacts.push(frame * pose.contact)
        } else assert.equal(pose.impact, 0)
        const c = Math.cos(root.rotation.y), s = Math.sin(root.rotation.y)
        for (const leg of legs) {
          const x = root.position.x + 1.014 * (c * leg.x + s * leg.z)
          const z = root.position.z + 1.014 * (c * leg.z - s * leg.x)
          if (leg.y < .100001 && leg.previousHeight < .100001) {
            planted++
            assert.ok(Math.hypot(x - leg.previousX, z - leg.previousZ) < .0001)
          }
          leg.previousHeight = leg.y
          leg.previousX = x
          leg.previousZ = z
        }
      }
      assert.ok(planted > hz)
      const duration = (Math.abs(impacts.at(-1)) - Math.abs(impacts[0])) / hz
      const cadence = 60 * (impacts.length - 1) / duration
      assert.ok(cadence >= minCadence && cadence <= maxCadence, `${cadence} steps/min at ${hz} Hz`)
    }
  }
})

test('a cut lands on one step, an evasion gathers the second foot, and pooling resets contacts', () => {
  const actor = makeFighter('hero')
  for (const [input, expected] of [
    [{attack: true}, [1]],
    [{x: -1, dodge: true}, [-1, 1]],
    [{x: 1, dodge: true}, [1, -1]],
    [{dodge: true}, [-1, 1]]
  ]) {
    const game = new Campaign()
    for (const enemy of game.stage) enemy.hidden = true
    const contacts = []
    for (let i = 0; i < 92; i++) {
      if (i) game.step(1 / 60, i === 1 ? input : {})
      const p = game.p
      actor.root.position.set(p.x, 0, p.z)
      actor.root.rotation.y = p.yaw
      actor.update(1 / 60, game.time, p)
      if (actor.contact) {
        assert.ok(i > 0)
        contacts.push(actor.contact)
      }
    }
    assert.deepEqual(contacts, expected)
  }
})
