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
  frame.src = openFrame.href = thumb.href
  frame.alt = thumb.querySelector('img').alt
  if (viewer.open) enlarge()
  gallery.querySelector('figcaption small').textContent =
    [index + 1, thumbs.length].map(n => String(n).padStart(2, '0')).join(' / ')
  gallery.querySelector('figcaption span').textContent = thumb.dataset.caption
}
function enlarge() {
  large.src = frame.src
  large.alt = frame.alt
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
  })
}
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

const divider = document.querySelector('#divider')
const comparison = divider.parentElement
function compareLevels() {
  const first = Number(divider.value)
  comparison.style.setProperty('--split', first + '%')
  comparison.classList.toggle('first', first > 82)
  comparison.classList.toggle('last', first < 18)
  divider.setAttribute('aria-valuetext', 'Уровень 1 — ' + first + ' %, уровень 12 — ' + (100 - first) + ' %')
}
divider.addEventListener('input', compareLevels)
compareLevels()
