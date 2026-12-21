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











