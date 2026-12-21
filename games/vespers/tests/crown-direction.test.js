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















