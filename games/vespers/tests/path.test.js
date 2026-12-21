import test from 'node:test'
import assert from 'node:assert/strict'
import { Procession } from '../src/path.js'

const near = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`)
const separation = ({ player: p, guide: g }) => Math.hypot(p.x - g.x, p.z - g.z)

test('spawn, acceleration, coast and reset preserve animation bindings', () => {
  const path = new Procession()
  const { player, guide } = path
  near(path.length, 67.7115038379)
  assert.equal(path.progress, 0)
  near(player.x, -.36)
  near(player.z, 1.6)
  near(guide.x, .48)
  near(guide.z, -1.6)
  assert.equal(path.light(), false)
  path.update(1 / 60, 2)
  assert.ok(player.speed > 0 && player.speed < 1)
  path.update(2, 2)
  near(player.speed, 2, 1e-5)
  path.update(1 / 60, 0)
  assert.ok(player.speed > 0 && player.speed < 2)
  path.update(2, 0)
  near(player.speed, 0)
  near(player.distance, path.progress)
  path.reset()
  assert.equal(path.player, player)
  assert.equal(path.guide, guide)
  assert.deepEqual(path, new Procession())
})






