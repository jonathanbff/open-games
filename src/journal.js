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
function section(stop) {
  const early = stop.year === 537
  const crown = early ? 40 : 20
  return `<path d="M51 174H469M71 174V104H104V91H122Q148 61 190 61H197
    M449 174V104H416V91H398Q372 61 330 61H323"/>
    <path d="M183 174V119Q183 60 260 60Q337 60 337 119V174M191 174V119Q191 68 260 68Q329 68 329 119V174"/>
    <path d="M197 61V53Q260 ${(early?20:40)*2-53} 323 53V61" stroke-dasharray="3 4" opacity=".58"/>
    <g stroke="#ffd697"><path d="M197 61V53Q260 ${crown*2-53} 323 53V61" stroke-width="2"/>
    ${repeat(15, i=>`<path d="M${204+8*i} 53v7"/>`)}
    <path d="M260 ${crown}H375M371 ${crown-4}V${crown+4}"/>
    <text x="381" y="${crown+4}">${early ? '537' : 'Today'}</text></g>
    ${[-1,1].map(dir=>`<g transform="translate(260) scale(${dir} 1)">
      <path d="M77 130H189M77 136H189M77 103H156M91 103V174M139 103V174"/>
      ${repeat(4,i=>`<path transform="translate(${91+i*12})" d="M0 174V148A6 9 0 0 1 12 148V174M0 130V116A6 9 0 0 1 12 116V130"/>`)}
      <path d="M77 65Q130 65 139 103M0 101H61M0 128H69M0 134H69M69 116Q60 105 0 105"/>
      ${repeat(3,i=>`<path transform="translate(${i*23})" d="M0 174V151Q11.5 130 23 151V174M0 128V116Q11.5 101 23 116V128"/>`)}
      <path d="M189 104V174M177 104V174M187 129H140M156 92V174"/>
    </g>`).join('')}
    <path d="M260 8V185" stroke-dasharray="2 3" opacity=".6"/>
    <text x="146" y="36" text-anchor="end">Dome profiles</text>`
}
function artwork(stop) {
  if (['plan','section'].includes(stop.plate)) {
    return `<svg class="fj-plate" viewBox="0 0 520 202" aria-hidden="true">${stop.plate === 'plan' ? plan(stop.place) : section(stop)}</svg>`
  }
  if (['icons','inlay','portable','donors'].includes(stop.plate)) {
    return '<div class="fj-cut"><img alt=""></div>'
  }
  return '<img alt="">'
}
function caption(stop) {
  if (stop.caption) return stop.caption
  if (stop.plate === 'section') return 'Schematic section · Two crowns'
  if (stop.plate === 'plan') return 'Schematic plan · ' + (stop.place[2] ? 'Upper gallery' : 'Ground floor')
  if (stop.plate.startsWith('surviving-')) return 'Photograph · Myrabella · CC0'
  return 'View from the reconstruction'
}

export function createJournal({ visit, close, notify, compare: openLens }) {
  let storage
  try { storage = window.localStorage } catch { /* session only */ }
  const record = createRecord(storage)
  window.addEventListener('blur', record.pause)
  let walk = walks[1], index = 0, lastVisit = null
  const selected = new Map()
  const dialog = document.createElement('dialog')
  dialog.id = 'fieldJournal'
  dialog.setAttribute('aria-labelledby', 'journalTitle')
  dialog.innerHTML = `
    <div class="fj-head">
      <h2 id="journalTitle">${icon('M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20')}Field journal</h2>
      <div class="fj-walks" role="group" aria-label="Choose a walk">
        ${walks.map(w=>`<button data-walk="${w.id}" aria-label="${w.label} · ${w.title}">${w.label}</button>`).join('')}
      </div>
      <button id="journalClose" aria-label="Close field journal" title="Close · Esc">${icon('M5 5L19 19M5 19L19 5')}</button>
    </div>
    <div class="fj-index">
      <div class="fj-intro"><span class="fj-label" id="journalCount"></span><h3 id="journalWalk"></h3></div>
      <div id="journalStops" role="group" aria-label="Walk stops"></div>
      <div class="fj-key">Pause at a view to mark it here.</div>
    </div>
    <div class="fj-sheet" tabindex="0" role="region" aria-labelledby="journalHeading">
      <div class="fj-illustration"></div>
      <div class="fj-body">
        <div class="fj-line"><span class="fj-label" id="journalLocation"></span><button id="journalCompare"></button></div>
        <h3 id="journalHeading" aria-live="polite"></h3>
        <p id="journalPrompt"></p>
        <p id="journalEvidence"></p>
        <button id="journalLens" disabled>Compare this view across eras ${arrow}</button>
        <details id="journalReferences">
          <summary>Sources &amp; further reading</summary>
          <div></div>
        </details>
      </div>
    </div>
    <div class="fj-save">
      <button id="journalAlerts" aria-pressed="false" title="Show a brief message when you discover a view"><span aria-hidden="true"></span>Discovery alerts</button>
      <span id="journalSave"></span>
    </div>
    <div class="fj-nav">
      <button id="journalPrev" aria-label="Previous stop" title="Previous stop · ←">${arrow}</button>
      <span id="journalPage"></span>
      <button id="journalNext" aria-label="Next stop" title="Next stop · →">${arrow}</button>
      <button id="journalVisit">Visit this stop ${arrow}</button>
    </div>`
  document.body.append(dialog)
  const find = selector => dialog.querySelector(selector)
  const tabs = [...dialog.querySelectorAll('[data-walk]')]
  const sheet = find('.fj-sheet'), list = find('#journalStops')
  function updateAlerts() {
    find('#journalAlerts').setAttribute('aria-pressed', record.alerts)
    find('#journalSave').textContent = record.local ? 'Visits saved on this device' : 'Visits kept for this session'
  }
  function show(nextIndex, focusStop = false) {
    index = (nextIndex + walk.stops.length) % walk.stops.length
    selected.set(walk.id, index)
    const stop = walk.stops[index]
    const known = record.visited.has(stop.id)
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.walk === walk.id))
    find('#journalWalk').textContent = walk.title
    const visited = walk.stops.filter(s => record.visited.has(s.id)).length
    find('#journalCount').textContent = `Walk ${count(walks.indexOf(walk) + 1)}  ·  ${visited} of ${walk.stops.length} visited`
    list.innerHTML = walk.stops.map((s,i) => `
      <button data-stop="${s.id}" aria-current="${i === index ? 'step' : 'false'}"
        data-visited="${record.visited.has(s.id)}" aria-label="${i+1}. ${s.title}${record.visited.has(s.id)?', visited':''}">
        <span>${count(i+1)}</span>${s.title}
      </button>`).join('')
    const active = list.children[index]
    if (focusStop) active.focus({preventScroll:true})
    active.scrollIntoView({block:'nearest',inline:'center'})
    const plate = find('.fj-illustration')
    plate.dataset.plate = stop.plate
    plate.innerHTML = artwork(stop) + `<span>${caption(stop)}</span>`
    const image = plate.querySelector('img')
    if (image) image.src = plateSource(stop)
    const place = stop.place[7]?.location ?? stop.place[0]
    const mode = stop.style ? (walk.year === 537 ? ' · Furnished' : ' · Imagined liturgy') : ''
    find('#journalLocation').textContent = (walk.year === 2026 ? 'Today' : walk.year) + ' · ' + place + mode
    find('#journalLens').hidden = stop.city || !openLens
    find('#journalLens').onclick = () => openLens(stop)
    find('#journalHeading').textContent = stop.title
    find('#journalPrompt').textContent = stop.prompt
    find('#journalEvidence').textContent = stop.evidence
    const pair = stops.find(s => s !== stop && s.note === stop.note)
    const compare = find('#journalCompare')
    compare.hidden = !pair
    if (pair) {
      compare.textContent = 'Compare ' + (pair.year === 2026 ? 'today' : pair.year)
      compare.onclick = () => selectWalk(pair.walk, pair)
    }
    const refs = find('#journalReferences')
    refs.open = false
    const keys = stop.extraSource ? [stop.extraSource,...stop.note.sources] : stop.note.sources
    refs.querySelector('div').replaceChildren(...keys.map(key => {
      const {title, url} = sources[key]
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = title + ' ↗'
      return link
    }))
    find('#journalPage').textContent = count(index + 1) + ' / ' + count(walk.stops.length)
    find('#journalVisit').innerHTML = (known ? 'Revisit' : 'Visit this stop') + arrow
    sheet.scrollTop = 0
  }
  function selectWalk(id, stop) {
    walk = walks.find(w => w.id === id)
    show(stop ? walk.stops.indexOf(stop) : selected.get(id) ?? 0)
  }
  function dismiss() {
    if (dialog.open) dialog.close()
  }
  function leave() { dismiss(); close() }
  tabs.forEach(b => b.onclick = () => selectWalk(b.dataset.walk))
  list.onclick = e => {
    const button = e.target.closest('[data-stop]')
    if (button) show(walk.stops.findIndex(s => s.id === button.dataset.stop), true)
  }
  find('#journalAlerts').onclick = () => { record.toggleAlerts(); updateAlerts() }
  find('#journalClose').onclick = leave
  find('#journalPrev').onclick = () => show(index - 1)
  find('#journalNext').onclick = () => show(index + 1)
  find('#journalVisit').onclick = () => {
    lastVisit = walk.stops[index]
    dismiss()
    visit(lastVisit.year, lastVisit.place, lastVisit.style)
  }
  find('#journalReferences').ontoggle = e => {
    if (e.target.open) e.target.scrollIntoView({block:'nearest'})
  }
  dialog.oncancel = e => { e.preventDefault(); leave() }
  dialog.onkeydown = e => {
    e.stopPropagation()
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Escape' || e.shiftKey && e.code === 'KeyJ') {
      e.preventDefault()
      if (!e.repeat) leave()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(index + (e.key === 'ArrowLeft' ? -1 : 1), list.contains(e.target))
    }
  }

  return {
    ready() { find('#journalLens').disabled = false },
    open(year, player) {
      record.pause()
      if (!dialog.open) dialog.showModal()
      const p = player?.p
      const nearby = nearStop(year, p) ?? (!p && lastVisit?.year === year ? lastVisit : null)
      const id = nearby?.walk ?? (year === 2026 ? 'today' : year === 537 ? '537' : p && outdoor(p) ? 'city' : '1453')
      selectWalk(id, nearby)
      updateAlerts()
      find('#journalVisit').focus({preventScroll:true})
    },
    sample(year, player, furnished = true) {
      if (!player || dialog.open) return
      const stop = record.sample(year, player.p, furnished, performance.now())
      if (stop && record.alerts) {
        const shortcut = matchMedia('(pointer:coarse)').matches ? '' : ' · Shift + J'
        notify?.('Field journal · ' + stop.title + shortcut, 3)
      }
    },
    isOpen: () => dialog.open,
    dismiss
  }
}

