import test from 'node:test'
import assert from 'node:assert/strict'
import { Campaign } from '../src/crown/simulation.js'
import { axisLine, keyLine, weaponInput } from '../src/crown/duel-controls.js'
import { readDuel } from '../src/crown/duel-hud.js'

const dt = 1 / 60
const lines = ['right', 'left', 'high', 'thrust']
const opposite = { right: 'left', left: 'right', high: 'thrust', thrust: 'high' }

function duel(obstacles = []) {
  const events = []
  const game = new Campaign(obstacles, null, type => events.push(type))
  const [foe, ...rest] = game.stage
  for (const a of rest) a.hidden = true
  Object.assign(foe, { x: 0, z: 4.3, alert: true, strafe: 0, cooldown: 30 })
  return { game, p: game.p, foe, events }
}

function run(game, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds / dt); i++) game.step(dt, input)
}

function until(game, condition, input = {}) {
  for (let i = 0; i < 150 && !condition(); i++) game.step(dt, input)
  assert.ok(condition(), 'timed out during ' + game.p.action)
}

// Put an already committed blow at a known interval before contact. Use
// the real movement, reach checks and damage resolution from here on.
function windUp(foe, line, remaining = .14) {
  const phase = .64 - remaining / foe.duration
  Object.assign(foe, {
    action: 'attack', line, combo: lines.indexOf(line), pending: true,
    phase, period: foe.duration, elapsed: phase * foe.duration, stride: 0
  })
}

function readWeapon(game, weapon, input = {}) {
  weapon.read(dt, input)
  game.step(dt, input)
  return readDuel(game)
}

test('number keys, arrows, stick and swipe agree on each blade direction', () => {
  const weapon = weaponInput()
  for (const [n, arrow, x, y, line] of [
    [1, 'Left', -1, 0, 'left'], [2, 'Up', 0, -1, 'high'],
    [3, 'Right', 1, 0, 'right'], [4, 'Down', 0, 1, 'thrust']
  ]) {
    assert.equal(keyLine['Digit' + n], line)
    assert.equal(keyLine['Arrow' + arrow], line)
    assert.equal(axisLine(x, y), line)
    weapon.pick(opposite[line])
    weapon.deflect(4 * x, 4 * y)
    assert.equal(weapon.line, opposite[line], 'small movements should leave the stance alone')
    weapon.deflect(30 * x, 30 * y)
    assert.equal(weapon.line, line)
  }
})

test('guard cancels a drawn stroke and its later key-up cannot launch a cut', () => {
  const { game, p, events } = duel()
  const weapon = weaponInput()
  weapon.press()
  for (let i = 0; i < 25; i++) readWeapon(game, weapon)
  assert.equal(p.action, 'prepare')
  weapon.deflect(0, -36)
  const feint = readWeapon(game, weapon)
  assert.equal(feint.own, 'high')
  assert.equal(p.feint, true)
  assert.equal(readWeapon(game, weapon, { block: true }).signal, 'guard')
  weapon.release()
  for (let i = 0; i < 24; i++) readWeapon(game, weapon)
  assert.equal(p.action, 'idle')
  assert.ok(!events.includes('swing'))
})

test('the incoming and counter marks show opposite lines and a timed tap only fires once', () => {
  for (const line of lines) {
    const { game, p, foe, events } = duel()
    const weapon = weaponInput()
    weapon.pick(opposite[line])
    windUp(foe, line, .43)
    const early = readWeapon(game, weapon)
    assert.equal(early.incoming, line)
    assert.equal(early.own, opposite[line])
    assert.ok(!early.ready)
    until(game, () => readDuel(game).signal === 'counter')
    assert.equal(readDuel(game).ready, true)
    weapon.press(true)
    readWeapon(game, weapon)
    assert.equal(p.counter, true)
    weapon.release()
    for (let i = 0; i < 74; i++) readWeapon(game, weapon)
    assert.equal(events.filter(e => e === 'counter').length, 1)
    assert.equal(events.filter(e => e === 'hit').length, 1)
  }
})

test('the late block cue becomes a riposte cue and accepts a tap during impact freeze', () => {
  const { game, p, foe } = duel()
  const weapon = weaponInput()
  weapon.pick('left')
  windUp(foe, 'left')
  const cue = readWeapon(game, weapon)
  assert.equal(cue.signal, 'block')
  assert.equal(cue.defense, true)
  until(game, () => p.action === 'parry', { line: 'left', block: true })
  assert.equal(readDuel(game).signal, 'riposte')
  assert.ok(game.hitStop > 0)
  weapon.press(true)
  readWeapon(game, weapon)
  weapon.release()
  for (let i = 0; i < 15; i++) readWeapon(game, weapon)
  assert.equal(p.action, 'attack')
  assert.equal(p.riposte, true)
  assert.ok(!game.riposteTime)
})

test('a selected attack line persists and commits to one cut or thrust', () => {
  for (const [combo, line] of lines.entries()) {
    const { game, p, foe, events } = duel()
    game.step(dt, { line })
    run(game, .12)
    assert.equal(p.guardLine, line)
    game.step(dt, { attack: true })
    assert.equal(p.action, 'attack')
    assert.equal(p.line, line)
    assert.equal(p.combo, combo)
    game.step(dt, { line: opposite[line] })
    assert.equal(p.line, line, 'a committed blow cannot be redirected')
    assert.equal(foe.hp, foe.maxHp)
    until(game, () => p.action === 'idle')
    assert.equal(events.filter(e => e === 'hit').length, 1)
    assert.ok(foe.hp < foe.maxHp)
  }
})

test('the thrust bypasses a nearer off-axis opponent while a lateral cut stops on that opponent', () => {
  for (const line of ['thrust', 'right']) {
    const { game, foe } = duel()
    foe.z = 3.7
    const other = game.stage[1]
    Object.assign(other, { hidden: false, x: 1.06, z: 4.63, alert: true, strafe: 0, cooldown: 30 })
    game.lock = foe
    game.step(dt, { attack: true, line })
    run(game, .56)
    assert.equal(foe.hp < foe.maxHp, line === 'thrust')
    assert.equal(other.hp < other.maxHp, line === 'right')
  }
})

test('preparation holds until release, adds force and can be cancelled by guarding', () => {
  const quick = duel()
  quick.game.step(dt, { line: 'right', attack: true })
  until(quick.game, () => quick.foe.hp < quick.foe.maxHp)
  const { game, p, foe, events } = duel()
  run(game, .8, { line: 'right', charge: true })
  assert.equal(p.action, 'prepare')
  assert.equal(p.charge, 1)
  assert.equal(foe.hp, foe.maxHp)
  assert.ok(!events.includes('swing'))
  game.step(dt)
  assert.equal(p.action, 'attack')
  assert.equal(p.line, 'right')
  until(game, () => p.action === 'idle')
  assert.ok(foe.hp < quick.foe.hp)
  assert.equal(events.filter(e => e === 'swing').length, 1)

  const cancel = duel()
  run(cancel.game, .32, { charge: true, line: 'high' })
  cancel.game.step(dt, { block: true })
  assert.equal(cancel.p.action, 'block')
  run(cancel.game, 1)
  assert.equal(cancel.foe.hp, cancel.foe.maxHp)
  assert.ok(!cancel.events.includes('swing'))
})

test('a guard learns repeated attacks and a late change of line defeats the read', () => {
  for (const strategy of ['repeat', 'change', 'feint']) {
    const { game, p, foe } = duel()
    game.step(dt, { line: 'right', attack: true })
    until(game, () => p.action === 'idle')
    const afterFirst = foe.hp
    assert.ok(afterFirst < foe.maxHp)
    if (strategy === 'feint') {
      run(game, .26, { line: 'left', charge: true })
      game.step(dt, { line: 'right', charge: true })
      assert.equal(p.feint, true)
      game.step(dt)
    } else {
      game.step(dt, { line: strategy === 'repeat' ? 'right' : 'left', attack: true })
    }
    assert.equal(p.action, 'attack')
    until(game, () => p.action === 'idle')
    if (strategy === 'repeat') assert.equal(foe.hp, afterFirst)
    else assert.ok(foe.hp < afterFirst, strategy)
  }
})

test('three distinct cuts build a sequence and switching back to automatic clears the stance', () => {
  const { game, p, foe } = duel()
  foe.maxHp = foe.hp = 200
  for (const [i, line] of ['right', 'high', 'left'].entries()) {
    const before = foe.hp
    game.step(dt, { attack: true, line })
    until(game, () => foe.hp < before)
    assert.equal(p.sequence, i + 1)
    until(game, () => p.action === 'idle')
  }
  game.step(dt, { line: 'auto' })
  assert.equal(p.guardLine, 'auto')
  run(game, 3)
  assert.ok(!p.sequence)
})

test('a perfect block protects first, then offers one brief riposte', () => {
  for (const wait of [.46, 1]) {
    const { game, p, foe } = duel()
    windUp(foe, 'high')
    until(game, () => p.action === 'parry', { block: true })
    assert.equal(p.hp, p.maxHp)
    assert.equal(foe.hp, foe.maxHp)
    assert.equal(game.run.parries, 1)
    assert.ok(game.riposteTime > 0)
    run(game, wait)
    game.step(dt, { attack: true, line: 'thrust' })
    assert.equal(p.action, 'attack')
    assert.equal(p.riposte, wait < .82)
    assert.ok(game.riposteTime <= 0)
  }
})

test('a held directional guard prevents recovery and matching the blow saves stamina', () => {
  for (const line of ['high', 'thrust']) {
    const { game, p, foe } = duel()
    p.stamina = 60
    run(game, .38, { line, block: true })
    assert.ok(p.stamina <= 60)
    assert.ok(game.parryTime <= 0)
    const before = p.stamina
    windUp(foe, 'high')
    until(game, () => foe.blocked, { block: true })
    assert.equal(game.run.parries, 0)
    assert.equal(p.hp, p.maxHp)
    assert.equal(before - p.stamina, line === 'high' ? 9 : 15)
    const remaining = p.stamina
    run(game, 1)
    assert.ok(p.stamina > remaining)
  }
})

test('a sparring partner signals all four lines before the active counter window', () => {
  const game = new Campaign()
  game.startPractice()
  const foe = game.lock
  const seen = new Set()
  for (let frame = 0; frame < 60 * 15 && seen.size < 4; frame++) {
    game.step(dt)
    if (foe.action !== 'attack' || foe.phase !== 0) continue
    assert.equal(foe.line, lines[foe.combo])
    assert.equal(game.counterLine, null)
    const line = foe.line
    until(game, () => game.counterLine)
    assert.equal(foe.line, line)
    assert.equal(game.counterLine, opposite[line])
    seen.add(line)
  }
  assert.equal(seen.size, 4)
})

test('an opposite-line attack intercepts all four incoming lines at 30, 60 and 120 Hz', () => {
  for (const hz of [30, 60, 120]) for (const line of lines) {
    // Check both edges of the 190 ms window, including a blow that
    // will land during the same simulation step as the player's input.
    for (const remaining of [.189, .14, .008]) {
      const { game, p, foe, events } = duel()
      windUp(foe, line, remaining)
      assert.equal(game.counterLine, opposite[line])
      game.step(1 / hz, { attack: true, line: opposite[line] })
      assert.equal(p.counter, true)
      assert.ok(p.stamina <= 82)
      for (let i = 0; i < hz; i++) game.step(1 / hz)
      assert.equal(events.filter(e => e === 'counter').length, 1)
      assert.equal(p.hp, p.maxHp)
      assert.ok(foe.hp < foe.maxHp)
    }
  }
})

test('counters require timing, reach, facing, stamina and an unobstructed threat', () => {
  for (const issue of ['early', 'spent', 'wrong side', 'tired', 'far', 'behind', 'wall']) {
    const { game, p, foe } = duel(issue === 'wall' ? [{ x: 0, z: 5.11, w: 3.1, d: .28 }] : [])
    windUp(foe, 'left', issue === 'early' ? .191 : .14)
    if (issue === 'spent') foe.pending = false
    if (issue === 'tired') p.stamina = 17
    if (issue === 'far') foe.z = p.z - 4
    if (issue === 'behind') { foe.z = p.z + 1.7; foe.yaw = 0 }
    game.step(dt, { attack: true, line: issue === 'wrong side' ? 'left' : 'right' })
    assert.ok(!p.counter, issue)
    if (issue === 'wrong side' || issue === 'tired') {
      run(game, .22)
      assert.ok(p.hp < p.maxHp, issue)
    }
  }
})

test('a queued directional tap survives hit stop, and practice and siege honor stance input', () => {
  const { game, p } = duel()
  game.hitStop = .03
  game.step(dt, { attack: true, line: 'thrust' })
  assert.equal(p.action, 'idle')
  run(game, .06)
  assert.equal(p.action, 'attack')
  assert.equal(p.line, 'thrust')
  for (const mode of ['solo', 'spar', 'siege']) {
    if (mode === 'siege') game.startSiege()
    else game.startPractice(mode === 'solo')
    assert.equal(game.p.guardLine, 'auto')
    run(game, .22, { line: 'high', charge: true })
    assert.equal(game.p.action, 'prepare')
    game.step(dt)
    assert.equal(game.p.action, 'attack')
    assert.equal(game.p.line, 'high')
  }
})
