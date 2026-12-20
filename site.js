// iPadOS Safari can request the desktop site and report MacIntel.
function isAppleMobile({ userAgent, platform, maxTouchPoints }) {
  if (/Android|Windows|CrOS/i.test(userAgent)) return false
  if (/iPhone|iPad|iPod/i.test(userAgent) || /^iPhone|^iPad|^iPod/.test(platform)) return true
  return platform === 'MacIntel' && /Macintosh/.test(userAgent) && maxTouchPoints > 1
}

if (isAppleMobile(navigator)) {
  const url = 'https://total-conqueror-ios.workertink-directory.workers.dev/'
  const launch = document.querySelector('.title .gold')
  launch.href = url
  launch.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg>Играть'
  const version = document.querySelector('.systems')
  version.replaceChildren(version.querySelector('a'), document.createElement('b'), 'iOS')
  document.title = 'Total Conqueror — играть на iOS'
  document.querySelector('.links a[href="#download"]').textContent = 'Установка'
  document.querySelector('#download h2').textContent = 'Играть на iOS'
  const ios = document.createElement('a')
  ios.className = 'gold'
  ios.href = url
  ios.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg><span>Играть<small>iPhone и iPad</small></span><svg aria-hidden="true"><use href="#next"/></svg>'
  document.querySelector('.files').prepend(ios)
  const tip = document.createElement('p')
  tip.textContent = 'На iPhone и iPad откройте игру в Safari. Чтобы запускать её с экрана «Домой», нажмите «Поделиться» и выберите «На экран Домой».'
  document.querySelector('#download details summary').after(tip)
}

const gallery = document.querySelector('#gallery')
const thumbs = Array.from(gallery.querySelectorAll('.thumbs a'))
const openFrame = gallery.querySelector('#open')
const frame = gallery.querySelector('#frame')
const viewer = document.querySelector('dialog')
const large = viewer.querySelector('img')
let index = 0

function show(position) {
  thumbs[index].removeAttribute('aria-current')
  index = (position + thumbs.length) % thumbs.length
  const thumb = thumbs[index]
  thumb.setAttribute('aria-current', 'true')
  openFrame.href = thumb.href
  frame.width = Number(thumb.dataset.width)
  frame.height = Number(thumb.dataset.height)
  frame.srcset = thumb.dataset.small + ' 960w, ' + thumb.href + ' ' + thumb.dataset.width + 'w'
  frame.src = thumb.href
  frame.alt = thumb.querySelector('img').alt
  if (viewer.open) enlarge()
  gallery.querySelector('figcaption small').textContent =
    [index + 1, thumbs.length].map(n => String(n).padStart(2, '0')).join(' / ')
  gallery.querySelector('figcaption span').textContent = thumb.dataset.caption
}
function enlarge() {
  large.src = openFrame.href
  large.alt = frame.alt
  viewer.querySelector('.viewer-caption').textContent =
    (index + 1) + ' / ' + thumbs.length + ' · ' + thumbs[index].dataset.caption
}
thumbs.forEach((thumb, n) => {
  thumb.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    show(n)
  })
})
if (viewer.showModal) {
  openFrame.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    enlarge()
    viewer.showModal()
    document.body.classList.add('viewing')
  })
}
viewer.addEventListener('close', () => document.body.classList.remove('viewing'))
viewer.querySelector('.close').onclick = () => viewer.close()
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close()
})
for (const area of [gallery, viewer]) {
  area.querySelector('.prev').onclick = () => show(index - 1)
  area.querySelector('.next').onclick = () => show(index + 1)
  area.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    show(index + (event.key === 'ArrowLeft' ? -1 : 1))
    if (thumbs.includes(event.target)) thumbs[index].focus()
  })
  let touch
  area.addEventListener('touchstart', event => { touch = event.touches.length === 1 ? event.touches[0] : null }, { passive: true })
  area.addEventListener('touchcancel', () => { touch = null }, { passive: true })
  area.addEventListener('touchend', event => {
    if (!touch) return
    const end = event.changedTouches[0]
    const dx = end.screenX - touch.screenX
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(end.screenY - touch.screenY)) show(index + (dx < 0 ? 1 : -1))
    touch = null
  }, { passive: true })
}

const music = document.querySelector('audio')
const toggle = document.querySelector('#music')
if (music.canPlayType('audio/ogg')) toggle.hidden = false
music.volume = 0.4
toggle.onclick = async () => {
  if (!music.paused) return music.pause()
  try { await music.play() } catch { toggle.hidden = true }
}
music.onplay = () => toggle.setAttribute('aria-pressed', 'true')
music.onpause = () => toggle.setAttribute('aria-pressed', 'false')

for (const comparison of document.querySelectorAll('.compare')) {
  const divider = comparison.querySelector('input')
  const [left, right] = Array.from(comparison.querySelectorAll('.tags span'), node => node.textContent)
  function compare() {
    const first = Number(divider.value)
    comparison.style.setProperty('--split', first + '%')
    comparison.classList.toggle('first', first > 82)
    comparison.classList.toggle('last', first < 18)
    divider.setAttribute('aria-valuetext', left + ' — ' + first + ' %, ' + right + ' — ' + (100 - first) + ' %')
  }
  divider.addEventListener('input', compare)
  compare()
}

const tabs = document.querySelectorAll('.build-switch button')
function chooseBuilding(id) {
  tabs.forEach(tab => {
    const section = document.getElementById(tab.getAttribute('aria-controls'))
    tab.setAttribute('aria-pressed', String(section.id === id))
    section.hidden = section.id !== id
  })
}
tabs.forEach(tab => tab.onclick = () => chooseBuilding(tab.getAttribute('aria-controls')))
function followBuildingLink() {
  const id = location.hash.slice(1)
  if (id === 'citadel' || id === 'walls') {
    chooseBuilding(id)
    document.querySelector('#levels').scrollIntoView()
  }
}
window.addEventListener('hashchange', followBuildingLink)
followBuildingLink()

const stageLinks = document.querySelectorAll('.stages a')
const frontView = document.getElementById('front-screen')
for (const stage of stageLinks) {
  stage.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    stageLinks.forEach(link => link.removeAttribute('aria-current'))
    stage.setAttribute('aria-current', 'step')
    const scene = frontView.querySelector('img')
    scene.src = frontView.href = stage.href
    scene.alt = stage.dataset.alt
  })
}
