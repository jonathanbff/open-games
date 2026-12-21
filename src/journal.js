import './journal.css'
import { walks, stops, nearStop, createRecord } from './journalData.js'
import { sources } from './history.js'
import { outdoor } from './access.js'

const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const arrow = icon('M4 12H20 M14 6L20 12L14 18')
const count = n => String(n).padStart(2, '0')
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
const plateSource = stop => {
  const file = 'art/' + stop.plate + '.jpg'
  return window.dawnFiles?.[file] ?? './' + file
}

// Schematic plates use the same local axes as the walk. East is to the
// right of the sheet. These illustrate a viewpoint, not a measured survey.
function plan([, x, y, z, , yaw]) {
  return `<g transform="translate(260 103) rotate(90) scale(2.42)" stroke-width=".45">
    <path d="M-32 -30V44H32V-30H6Q0 -39 -6 -30ZM-32 30H32M-32 36H32M-32 42H32"/>
    <path d="M-32 30H-44V41H-32M-32 39H-39A3.4 3.4 0 1 1-35.6 35.6V39"/>
    <path d="M-16 -16V16Q0 47 16 16V-16Q0 -47 -16 -16ZM-16 -16H16M-16 16H16"/>
    <path d="M-32 -18H-16A8 8 0 0 0-8 -26V-30M32 -18H16A8 8 0 0 1 8 -26V-30
      M-32 18H-16A8 8 0 0 1-8 26V30M32 18H16A8 8 0 0 0 8 26V30"/>
    ${[-1,1].map(dir => `<g transform="scale(${dir} 1)">
      <path d="M25 -30V30M30 -30V30M16 -30V-18M16 18V30" opacity=".6"/>
      ${repeat(2, i=>`<rect x="14" y="${i ? 14 : -18}" width="4" height="4" fill="currentColor"/>`)}
      ${repeat(9, i=>`<circle cx="25" cy="${-24+6*i}" r=".9"/>`)}
      ${repeat(4, i=>`<circle cx="16" cy="${-9+6*i}" r="1.1" fill="currentColor"/>`)}
      ${repeat(4, i=>`<path d="M${4+i*8} 30v6m0 0v6"/>`)}
    </g>`).join('')}
    <circle r="15.94"/><circle r="14.6"/>
    ${repeat(40, i=>`<path transform="rotate(${i*9})" d="M0 14.6V15.94"/>`)}
    <path d="M-40 0H40M0 -50V49" opacity=".52" stroke-dasharray="1 1"/>
    <g transform="translate(${x} ${z}) rotate(${-yaw*180/Math.PI})" color="#ffd892">
      <path d="M0 0L-8 -13Q0 -18 8 -13Z" fill="currentColor" fill-opacity=".23"/>
      <circle r="4"/><circle r="1.6" fill="currentColor"/>
    </g>
  </g>
  <path d="M84 103H147M357 103H424" opacity=".6"/>
  <text x="78" y="107" text-anchor="end">West</text><text x="431" y="107">East</text>
  <text x="125" y="52" text-anchor="end">${y ? 'Gallery' : 'Narthex'}</text>
  <text x="375" y="52">Apse</text>
  <path d="M130 48H153L178 70M369 48H358L339 95" opacity=".65"/>`
}


