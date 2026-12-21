const get = id => document.getElementById(id)
const modal = document.querySelector('dialog')
const make = (type, text) => {
  const el = document.createElement(type)
  if (text) el.textContent = text
  return el
}
let selected = 0
const posters = games.map((game, index) => {
  const button = make('button')
  button.className = 'card'
  const preview = make('img')
  preview.alt = ''
  preview.src = game.image
  const poster = make('span')
  poster.className = 'poster'
  poster.append(preview)
  button.append(poster,make('strong',game.title),make('small',game.genre))
  button.addEventListener('click', () => {
    selectGame(index)
    if (get('play').getBoundingClientRect().top < 0) window.scrollTo(0,0)
  })
  get('cards').append(button)
  const art = preview.cloneNode()
  get('art').append(art)
  return {button,art}
})

function selectGame(next) {
  selected = (next + games.length) % games.length
  const game = games[selected]
  for (const key of ['title','genre','description']) get(key).textContent = game[key]
  get('play').href = game.href
  get('play').setAttribute('aria-label','Play ' + game.title)
  get('position').textContent = [selected+1,games.length].map(n=>String(n).padStart(2,'0')).join(' / ')
  posters.forEach(({button,art},index) => {
    button.setAttribute('aria-pressed', String(index === selected))
    art.classList.toggle('active',index === selected)
  })
  location.replace('#' + game.id)
}
get('previous').onclick = () => selectGame(selected-1)
get('next').onclick = () => selectGame(selected+1)
document.querySelector('.pager').hidden = games.length === 1
document.addEventListener('keydown', e => {
  if (modal.open || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
  e.preventDefault()
  selectGame(selected + (e.key === 'ArrowRight' ? 1 : -1))
  if (e.target.closest('.card')) posters[selected].button.focus()
})
function openInfo(title,...nodes) {
  get('heading').textContent = title
  get('info').replaceChildren(...nodes)
  modal.showModal()
}
get('controls').onclick = () => {
  const list = make('dl')
  for (const [action, key] of games[selected].controls) {
    const row = make('div')
    row.append(make('dt',action),make('dd',key))
    list.append(row)
  }
  openInfo(games[selected].title,list)
}
get('about').onclick = () => openInfo('Open Games',
  make('p','An independent collection of playable worlds. Select a game below or use the left and right arrow keys to browse.'),
  make('p','Use a browser with WebGL 2 and hardware acceleration. Each game is a self-contained file. Keep a copy to play offline.'),
  make('p','Where available, saves stay in this browser. Use Back to return to the library.'))
get('close').onclick = () => modal.close()
modal.addEventListener('click', event => {
  if (event.target === modal && !modal.matches(':hover')) modal.close()
})
selectGame(Math.max(0,games.findIndex(game=>game.id === location.hash.slice(1))))
