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

test('unlit stations block traversal, with the guide waiting opposite the taper', () => {
  const p = new Procession()
  p.update(20, 2)
  near(p.player.z, -15)
  near(p.heading, 0)
  near(p.guide.z, -17.05)
  assert.ok(p.guide.x < 0)
  near(p.remaining, 0)
  assert.ok(p.canLight && p.light())
  assert.equal(p.light(), false)

  p.update(25, 2)
  near(p.player.x, 9)
  near(p.heading, -Math.PI / 2)
  near(p.guide.x, 11.05)
  assert.ok(p.guide.z > -27)
  assert.ok(p.canLight && p.light())

  p.update(30, 2)
  near(p.player.z, -44)
  near(p.guide.x, 22.8)
  near(p.guide.z, -44.27)
  near(p.progress, p.length)
  near(p.player.speed, 0)
  near(p.guide.speed, 0)
  assert.ok(p.canLight && p.light())
  p.update(10, 2)
  assert.equal(p.litCount, 3)
  assert.equal(p.canLight, false)
  assert.equal(p.light(), false)
  assert.equal(p.remaining, 0)
  near(p.progress, p.length)
})

test('can light in motion only inside the approach to the next altar', () => {
  const p = new Procession()
  for (let i = 0; i < 3; i++) {
    for (let frame = 0; frame < 2000 && !p.canLight; frame++) {
      assert.ok(p.remaining > 1.65)
      assert.equal(p.light(), false)
      p.update(1 / 60, 2.25)
    }
    assert.ok(p.remaining > 1.60 && p.remaining <= 1.65)
    assert.ok(p.player.speed > 2)
    assert.ok(p.light())
    assert.equal(p.litCount, i + 1)
    assert.equal(p.canLight, false)
  }
})

test('signed strafe is local right and the return trip is bounded', () => {
  const p = new Procession()
  p.update(4, 0, 1.4)
  near(p.player.x, 1.22)
  near(p.progress, 0)
  p.update(4, 0, -1.4)
  near(p.player.x, -1.22)
  p.update(20, 2)
  assert.ok(p.light())
  p.update(20, 2, 1.4)
  near(p.player.z, -25.78)
  near(p.player.x, 9)
  const distance = p.player.distance
  p.update(40, -2, -1.5)
  near(p.player.x, -1.22)
  near(p.player.z, 2.6)
  near(p.progress, -1)
  assert.ok(p.player.distance > distance + 35)
  assert.equal(p.litCount, 1)
  assert.equal(p.canLight, false)
})

test('both bends are tangent, reversible and clear of the guide across the lane', () => {
  for (const side of [-1, 0, 1]) {
    const p = new Procession()
    let distance = 0, bends = 0
    for (const direction of [1, -1]) {
      for (let i = 0; i < 3500; i++) {
        const previous = p.heading
        p.update(1 / 120, 3 * direction, 1.7 * side)
        if (p.canLight) p.light()
        assert.ok(Math.abs(p.heading - previous) < .028)
        if (p.heading !== previous) bends++
        if ((p.progress > 25 && p.progress < 31) || (p.progress > 48 && p.progress < 54)) {
          near(p.player.speed, 3, .001)
          assert.ok(p.guide.speed < 4.2)
        }
        assert.ok(p.heading <= 0 && p.heading >= -Math.PI / 2)
        assert.ok(p.player.distance >= distance)
        distance = p.player.distance
        assert.ok(separation(p) > 1.1)
        assert.ok(Math.abs(p.player.turnRate) <= 5.41)
        assert.ok(Number.isFinite(p.guide.turnRate))
      }
      near(p.progress, direction === 1 ? p.length : -1)
    }
    assert.ok(bends > 300)
  }
})

test('equal inputs give equal motion at 30, 60 and 120 Hz', () => {
  function simulate(hz) {
    const p = new Procession()
    for (let i = 0; i < hz * 21; i++) {
      if (i === 10 * hz) assert.ok(p.light())
      p.update(1 / hz, i / hz < 18 ? 1.9 : -1.25, i / hz < 13 ? .5 : -.2)
    }
    return p
  }
  assert.deepEqual(simulate(30), simulate(60))
  assert.deepEqual(simulate(60), simulate(120))
})

test('a ritual stops momentum even if triggered at a run',()=>{
  const p=new Procession()
  while(!p.canLight)p.update(1/60,2.74)
  const at=p.progress
  assert.ok(p.light())
  p.update(.25)
  near(p.progress,at)
  near(p.player.speed,0)
})
