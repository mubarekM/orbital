import { planets } from './planets.js'
import { position, prepare } from './globe.js'
import { starfield } from './stars.js'
import { asset } from './assets.js'

const $ = selector => document.querySelector(selector)
const scene = $('.scene')
const sphere = $('.sphere')
const canvas = $('#surface')
const preview = $('#preview')
const markers = $('#landmarks')
const dialog = $('dialog')
const panel = $('#panel-content')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const globe = (planet, small = false) => asset(`/globes/${planet.name.toLowerCase()}${small ? '-small' : ''}.webp`)
const diameter = planet => `${planet.diameter.toLocaleString('en-US')} km`
const count = planets.length
let index, current, longitude
let render, pending, frame, drag
let revision = 0

starfield($('#stars'))

const sizes = [49, 68, 72, 66, 84, 96, 65, 64]
const choices = planets.map((planet, i) => {
  const btn = document.createElement('button')
  btn.className = 'choice'
  btn.style.setProperty('--width', `${sizes[i]}%`)
  btn.innerHTML = `<span class="icon"><img alt="" draggable="false" src="${globe(planet, true)}"></span>${planet.name}`
  btn.onclick = () => selectPlanet(i)
  $('#planets').append(btn)
  return btn
})

function selectPlanet(next) {
  index = (next + count) % count
  current = planets[index]
  longitude = current.lon
  const id = ++revision
  cancelAnimationFrame(frame)
  render = pending = drag = null
  const planet = current
  const {name, intro, title, rotation, moons, color, places} = planet
  document.documentElement.style.setProperty('--planet', color)
  $('.copy').style.setProperty('--title-size', [8.3,10.8,11.5,11.8,10,10,9.6,8.1][index] + 'vw')
  $('#name').textContent = name
  $('#epithet').textContent = title
  $('#intro').textContent = intro
  $('#diameter').textContent = diameter(planet)
  $('#day').textContent = rotation
  $('#moons').textContent = moons
  $('#details span').textContent = 'Explore ' + name
  scene.classList.toggle('ringed', name === 'Saturn')
  sphere.setAttribute('aria-label', `Rotate ${name}`)
  canvas.hidden = true
  preview.hidden = false
  preview.src = globe(planet)
  $('.drag-hint').hidden = false
  $('#reset').hidden = true
  $('.drag-hint span').textContent = 'Drag to rotate'
  markers.replaceChildren(...places.map((place, i) => {
    const pin = document.createElement('button')
    pin.className = 'pin'
    pin.innerHTML = `<i></i><span>${place[0]}</span>`
    pin.onclick = () => showPlace(i)
    return pin
  }))
  updatePins()
  choices.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
  const strip = $('#planets')
  strip.scrollTo({left: choices[index].offsetLeft - (strip.clientWidth - choices[index].offsetWidth)/2, behavior: reduced.matches ? 'instant' : 'smooth'})
  if (!reduced.matches && id > 1) {
    $('.world').animate([{opacity: .1,transform: 'scale(.89) rotate(-6deg)'}, {opacity: 1, transform: 'none'}],
      {duration: 620, easing: 'cubic-bezier(.16,.7,.22,1)'})
    $('.copy').animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}],
      {duration: 420, easing: 'ease-out'})
  }
}

function updatePins() {
  const radius = current.name === 'Saturn' ? 100/4.55 : 50
  const angle = Math.round((longitude - current.lon + 720) % 360)
  sphere.setAttribute('aria-valuenow', angle)
  sphere.setAttribute('aria-valuetext', `${angle} degrees`)
  const rect = scene.getBoundingClientRect()
  const small = innerWidth <= 760
  const points = current.places.map(place => position(current, place, longitude))
  points.forEach(([x,y,z], i) => {
    const pin = markers.children[i]
    pin.hidden = z < .12
    pin.style.left = `${50+x*radius}%`
    pin.style.top = `${50+y*radius}%`
    const screenX = rect.x + rect.width * (.5 + x * radius/100 * (current.name === 'Saturn' ? 1.32 : 1))
    const limit = Math.max(small ? 116 : 129, pin.querySelector('span').offsetWidth + Math.max(36, innerWidth * .03) + 9)
    const leftEdge = small ? 0 : innerWidth * .41
    pin.classList.toggle('upper', y < points[1-i][1])
    pin.classList.toggle('left', screenX > innerWidth - limit || (x < 0 && screenX > leftEdge + limit))
  })
}

// Use the high-resolution still until the first rotation, and retain just one
// interactive map. A late decode cannot overwrite a newly selected planet.
function loadGlobe() {
  if (pending || render) return
  const id = revision
  pending = prepare(canvas, current).then(draw => {
    if (id !== revision) return
    render = draw
    if (longitude !== current.lon) rotate(0)
  }).catch(() => {
    if (id !== revision) return
    pending = null
    longitude = current.lon
    $('.drag-hint span').textContent = 'Drag to retry'
  })
}

function rotate(delta) {
  longitude = (longitude + delta) % 360
  if (!render) {
    loadGlobe()
    return
  }
  render(longitude)
  canvas.hidden = false
  preview.hidden = true
  $('.drag-hint').hidden = true
  $('#reset').hidden = false
  updatePins()
}

function resetView() {
  cancelAnimationFrame(frame)
  drag = null
  longitude = current.lon
  canvas.hidden = true
  preview.hidden = false
  $('.drag-hint').hidden = false
  $('#reset').hidden = true
  updatePins()
}
$('#reset').onclick = resetView
sphere.addEventListener('pointerenter', loadGlobe)
sphere.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return
  cancelAnimationFrame(frame)
  sphere.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, speed: 0, delta: 0 }
  loadGlobe()
}
sphere.onpointermove = event => {
  if (event.pointerId !== drag?.id) return
  const delta = (drag.x - event.clientX) * 150 / scene.clientWidth
  drag.speed = Math.min(1, Math.max(-1, delta / Math.max(8, event.timeStamp - drag.time)))
  drag.x = event.clientX
  drag.time = event.timeStamp
  drag.delta += delta
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    rotate(drag.delta)
    drag.delta = 0
  })
}
sphere.onlostpointercapture = event => {
  if (event.pointerId !== drag?.id) return
  cancelAnimationFrame(frame)
  if (drag.delta) rotate(drag.delta)
  let {speed, time} = drag
  drag = null
  if (reduced.matches || event.timeStamp - time > 85) return
  function coast(t) {
    const dt = Math.max(0, Math.min(t-time, 34))
    time = t
    speed *= Math.exp(-dt / 175)
    rotate(dt * speed)
    if (Math.abs(speed) > .005) frame = requestAnimationFrame(coast)
  }
  frame = requestAnimationFrame(coast)
}
sphere.onkeydown = event => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  event.stopPropagation()
  cancelAnimationFrame(frame)
  if (['Home','End'].includes(event.key)) resetView()
  else rotate(['ArrowRight','ArrowUp'].includes(event.key) ? 10 : -10)
}
window.addEventListener('resize', updatePins)
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    selectPlanet(index + (event.key === 'ArrowLeft' ? -1 : 1))
    if (choices.includes(document.activeElement)) choices[index].focus({preventScroll:true})
  }
})
$('#next').onclick = () => selectPlanet(index + 1)
$('#prev').onclick = () => selectPlanet(index - 1)
$('#explorer').onclick = resetView
$('#labels').onclick = () => {
  markers.hidden = !markers.hidden
  $('#labels').setAttribute('aria-checked', !markers.hidden)
  if (!markers.hidden) updatePins()
}
const fullscreen = $('#fullscreen')
fullscreen.hidden = !document.fullscreenEnabled
fullscreen.onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
document.onfullscreenchange = () => {
  fullscreen.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreen.setAttribute('aria-label', fullscreen.title)
}

function showPanel(kicker, title, content, type = '') {
  cancelAnimationFrame(frame)
  dialog.className = type
  panel.innerHTML = `<div class="eyebrow">${kicker}</div><h2 id="panel-title">${title}</h2>${content}`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('.close').focus({preventScroll:true})
}
$('.close').onclick = () => dialog.close()
dialog.onclick = e => { if (e.target === dialog) dialog.close() }

const metrics = [
  ['Diameter', diameter],
  ['Day length', p => p.rotation],
  ['Moons', p => p.moons],
  ['Orbit time', p => p.orbit],
  ['Distance to Sun', p => p.distance],
  ['Gravity', p => `${p.gravity} m/s²`]
]
function showDetails() {
  const {name, kind, story, places} = current
  showPanel(`0${index+1} / ${kind}`, name, `
    <p>${story}</p>
    <dl class="data">${metrics.map(([label, get]) => `<div><dt>${label}</dt><dd>${get(current)}</dd></div>`).join('')}</dl>
    <h3>Places of interest</h3>
    ${places.map(p => `<button class="feature">${p[0]}</button>`).join('')}
  `)
  panel.querySelectorAll('.feature').forEach((btn,i) => btn.onclick = () => showPlace(i))
}
function showPlace(i) {
  const [place,,,info] = current.places[i]
  showPanel(current.name + ' / Feature 0' + (i+1), place, `
    <p>${info}</p><button class="link">Explore ${current.name} →</button>
  `)
  $('.link').onclick = showDetails
}
$('#details').onclick = showDetails
$('#about').onclick = () => {
  showPanel('About Orbital', 'Eight worlds, one star.', `
    <p>Drag a globe to turn it, or select a marker to explore a feature. Use the left and right arrow keys to switch planets. When the globe has focus, the arrows rotate it and Home resets the view.</p>
    <h3>Reading the numbers</h3>
    <p class="small">Day length measures one rotation relative to the stars. Distances are orbital averages in millions (M) or billions (B) of kilometers. Diameters are mean values. Moon counts reflect a 2026 snapshot and change with new discoveries.</p>
    <h3>Maps &amp; data</h3>
    <p class="small">Adapted from <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope textures</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) with custom color, lighting, and projection. Views are illustrative; atmospheric features can move. Sizes and paths are not to scale.</p>
    <p class="small">Planet facts: <a href="https://science.nasa.gov/solar-system/planets/" target="_blank" rel="noopener">NASA Solar System Exploration ↗</a></p>
  `)
}

$('#compare').onclick = () => {
  const pair = [index, index === 2 ? 3 : 2]
  showPanel('Side by side', 'Compare planets', '<div class="pair"></div><div id="rows" aria-live="polite"></div>', 'compare')
  function update() {
    const [a,b] = pair.map(i => planets[i])
    const width = p => p.diameter * (p.name === 'Saturn' ? 2.275 : 1)
    const largest = Math.max(width(a), width(b))
    const selector = (p, i) => `
      <div>
        <img src="${globe(p)}" alt="" style="--scale:${width(p)/largest}">
        <select aria-label="${i === 0 ? 'First' : 'Second'} planet">
          ${planets.map((q,j) => `<option value="${j}" ${p===q?'selected':''} ${pair[1-i]===j?'disabled':''}>${q.name}</option>`).join('')}
        </select>
      </div>`
    $('.pair').innerHTML = `${selector(a,0)}
      <button id="scale" aria-pressed="${$('.pair').classList.contains('scaled')}">
        <svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="7"/><circle cx="20" cy="16" r="3"/></svg>
        True scale
      </button>${selector(b,1)}`
    $('#scale').onclick = () => $('#scale').setAttribute('aria-pressed', $('.pair').classList.toggle('scaled'))
    $('#rows').innerHTML = [['Type',p=>p.kind], ...metrics].map(([label, get]) => `
      <div class="row">${get(a)}<span>${label}</span>${get(b)}</div>
    `).join('')
    panel.querySelectorAll('select').forEach((select,i) => {
      select.onchange = () => {
        pair[i] = Number(select.value)
        update()
        panel.querySelectorAll('select')[i].focus({preventScroll:true})
      }
    })
  }
  update()
}
selectPlanet(3)
