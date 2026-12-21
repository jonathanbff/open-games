// Centre-line arc length starts at the player's spawn. Negative progress is
// the metre of clear space behind it. Forward is local -Z, as in Three.js.
const R = 2.2
const quarter = Math.PI / 2
const turn1 = 1.6 + 27 - R
const east = turn1 + quarter * R
const turn2 = east + 24 - 2 * R
const choir = turn2 + quarter * R
const length = choir + 44 - (27 + R)
const lane = 1.22
const stations = [
  { s: 16.6, x: 2.23, z: -15, lead: 2.05 },
  { s: east + 9 - R, x: 9, z: -29.23, lead: 2.05 },
  { s: length, x: 24, z: -46.1, lead: .27 }
]

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
function ease(a, b, s) {
  const t = clamp((s - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

// A constant lateral offset follows a concentric arc through each bend.
function place(actor, s, offset) {
  if (s < turn1) {
    actor.x = offset
    actor.z = 1.6 - s
    return 0
  }
  if (s < east) {
    const t = (s - turn1) / R
    actor.x = R - (R - offset) * Math.cos(t)
    actor.z = R - 27 - (R - offset) * Math.sin(t)
    return -t
  }
  if (s < turn2) {
    actor.x = R + s - east
    actor.z = -27 + offset
    return -quarter
  }
  if (s < choir) {
    const t = (s - turn2) / R
    actor.x = 24 - R + (R + offset) * Math.sin(t)
    actor.z = -27 - R + (R + offset) * Math.cos(t)
    return t - quarter
  }
  actor.x = 24 + offset
  actor.z = -27 - R - (s - choir)
  return 0
}

// Keep the cantor opposite the side altars, then peel left to clear the
// player's approach to the high altar. This stays continuous after lighting.
function guideLane(s) {
  const first = ease(11.6, 18.1, s) - ease(19, 24.8, s)
  const second = ease(31, 38.2, s) - ease(39, 45, s)
  return .48 - 1.33 * first + .38 * second - 1.68 * ease(length - 7, length - 1.5, s)
}

// At constant lateral offset, distance along the offset curve equals s plus
// offset times heading. Invert that relation piecewise so a step that crosses
// a tangent point never jumps in speed, even in the tightest inside lane.
function advance(s, offset, step) {
  const yaw = s < turn2
    ? -clamp((s - turn1) / R, 0, quarter)
    : -clamp((choir - s) / R, 0, quarter)
  const d = s + offset * yaw + step
  if (d < turn1 || d >= choir) return d
  if (d < east - quarter * offset) return turn1 + (d - turn1) * R / (R - offset)
  if (d < turn2 - quarter * offset) return d + quarter * offset
  return choir - (choir - d) * R / (R + offset)
}

function move(actor, dt, s, offset, facing) {
  const x = actor.x, z = actor.z
  const heading = place(actor, s, offset)
  const dx = actor.x - x, dz = actor.z - z
  const step = Math.hypot(dx, dz)
  actor.distance += step
  actor.speed = step / dt
  let target = heading
  if (facing) target = Math.atan2(actor.x - facing.x, actor.z - facing.z)
  else if (actor.speed > .04) target = Math.atan2(-dx, -dz)
  const correction = target - actor.yaw
  const delta = Math.atan2(Math.sin(correction), Math.cos(correction))
  const turn = clamp(delta * (1 - Math.exp(-12 * dt)), -5.4 * dt, 5.4 * dt)
  actor.turnRate = turn / dt
  actor.yaw += turn
  return heading
}

// Follow input with a short acceleration lag, braking early enough to come
// to rest on a blocked station or lane edge without overshooting it.
function velocity(dt, old, input, back, ahead) {
  const v = old + (input - old) * (1 - Math.exp(-9.5 * dt))
  if (!input && Math.abs(v) < .00001) return 0
  return clamp(v, -Math.sqrt(11 * Math.max(0, back)), Math.sqrt(11 * Math.max(0, ahead)))
}

export class Procession {
  constructor() {
    this.length = length
    this.player = {}
    this.guide = {}
    this.reset()
  }

  reset() {
    this.progress = this.heading = this.litCount = 0
    this._forward = this._strafe = this._guideSpeed = 0
    this._offset = -.36
    this._lead = 3.2
    for (const actor of [this.player, this.guide]) {
      actor.yaw = actor.speed = actor.distance = actor.turnRate = 0
    }
    place(this.player, 0, this._offset)
    place(this.guide, this._lead, guideLane(this._lead))
  }

  get remaining() {
    const altar = stations[this.litCount]
    return altar ? Math.max(0, altar.s - this.progress) : 0
  }

  get canLight() {
    return this.litCount < stations.length && this.remaining <= 1.65
  }

  light() {
    if (!this.canLight) return false
    this.litCount++
    this._forward = this._strafe = this._guideSpeed = 0
    return true
  }

  // Inputs are signed metres per second. Substeps keep turns and acceleration
  // independent of display refresh rate, also during a long frame.
  update(dt, forward = 0, strafe = 0) {
    if (!Number.isFinite(dt) || dt <= 0) return
    const steps = Math.ceil(dt * 120)
    const h = dt / steps
    const station = stations[this.litCount] ?? stations[2]
    const stop = station.s + station.lead
    for (let i = 0; i < steps; i++) {
      const s = this.progress
      this._forward = velocity(h, this._forward, forward, s + 1, station.s - s)
      this.progress = clamp(advance(s, this._offset, this._forward * h), -1, station.s)
      // Protect the standing guide's space even with left strafe held down.
      const left = -lane * (1 - ease(length - 4, length - 1.2, this.progress))
      this._strafe = velocity(h, this._strafe, strafe, this._offset - left, lane - this._offset)
      this._offset = clamp(this._offset + this._strafe * h, left, lane)
      this.heading = move(this.player, h, this.progress, this._offset)

      // The guide follows a damped target, maintaining a minimum separation
      // along the route until the two knights stand abreast at the final stop.
      const gap = stop - this.progress - 3.2
      const brake = 3.2 - station.lead
      const goal = stop - (Math.abs(gap) < brake
        ? (gap + brake) ** 2 / (4 * brake)
        : Math.max(0, gap))
      const limit = Math.max(1.6, Math.abs(this._forward) * 1.28)
      const targetSpeed = clamp((goal - this._lead) * 5.5, -limit, limit)
      this._guideSpeed += (targetSpeed - this._guideSpeed) * (1 - Math.exp(-17 * h))
      const next = advance(this._lead, guideLane(this._lead), h * this._guideSpeed)
      const sideGap = Math.abs(this._offset - guideLane(this._lead))
      const clearance = 1.55 * (1 - ease(.36, 1.2, sideGap))
      this._lead = clamp(next, Math.min(stop, this.progress + clearance), stop)
      if (Math.abs(goal - this._lead) < .00001 && Math.abs(this._guideSpeed) < .0001) {
        this._lead = goal
        this._guideSpeed = 0
      }
      const waiting = Math.abs(this._lead - stop) < .036
      move(this.guide, h, this._lead, guideLane(this._lead), waiting ? station : null)
    }
  }
}
