import { asset } from './assets.js'

const rad = Math.PI / 180
const clamp = (n) => Math.max(0, Math.min(1, n))
const smooth = n => n * n * (3 - 2 * n)

export function position(planet, place, longitude) {
  const a = (place[1] - longitude) * rad
  const b = place[2] * rad
  const pitch = planet.lat * rad, tilt = planet.tilt * rad
  const x = Math.cos(b) * Math.sin(a)
  const z = Math.cos(b) * Math.cos(a)
  const y = z * Math.sin(pitch) - Math.sin(b) * Math.cos(pitch)
  return [
    x * Math.cos(tilt) - y * Math.sin(tilt),
    x * Math.sin(tilt) + y * Math.cos(tilt),
    z * Math.cos(pitch) + Math.sin(b) * Math.sin(pitch)
  ]
}

// Inverse orthographic projection. Cache the lighting and the texture coordinates
// for every visible pixel; a rotation then costs just one texture lookup per pixel.
export function project(planet, size, texture, ring, output, miniature = false) {
  const {width, height, data} = texture
  const pitch = planet.lat * rad, tilt = planet.tilt * rad
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  const ct = Math.cos(tilt), st = Math.sin(tilt)
  const radius = size / (ring ? 4.55 : 2)
  const count = size * size
  const map = new Uint32Array(count)
  const shade = new Float32Array(count)
  const light = new Uint8ClampedArray(count * 3)
  const mars = planet.name === 'Mars', earth = planet.name === 'Earth'
  const rimColor = earth ? [90, 165, 255] : mars ? [255, 149, 87] : [220, 226, 255]
  const warmth = mars ? 0.12 : 0
  const ringIndex = distance => 4 * Math.floor(clamp((distance - 1.11) / 1.2) * (ring.width - 1))

  for (let j = 0; j < size; j++) {
    const y = (j + 0.5 - size / 2) / radius
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5 - size / 2) / radius
      const d = x * x + y * y
      if (d > 1 && !ring) continue
      const p = j * size + i
      const u = ct * x + st * y, v = ct * y - st * x
      let opacity = 0
      if (ring && (d > 1 || v > 0)) {
        const r = Math.sqrt(u*u + v*v/(sp*sp))
        if (r >= 1.11 && r < 2.31) {
          const idx = ringIndex(r)
          opacity = clamp(ring.data[idx+3] / 224)
          const shadow = Math.max(0, 0.78*u - 0.46*v/sp)
          const brightness = (r*r-shadow*shadow < 1 ? 0.22 : 1.65) * (d <= 1 ? opacity : 1)
          for (let c = 0; c < 3; c++) {
            light[3*p+c] = output[4*p+c] = ring.data[idx+c] * brightness
          }
          output[4*p+3] = opacity * 255
        }
      }
      if (d > 1) continue
      const z = Math.sqrt(1-d)
      const row = Math.min(height-1, Math.floor(height * (0.5 + Math.asin(v*cp - z*sp) / Math.PI)))
      const col = Math.floor(width * (0.5 + Math.atan2(u, z*cp + v*sp) / (2*Math.PI)))
      map[p] = row * width + col
      const sun = miniature ? -0.45*x - 0.42*y + 0.85*z : -0.77*x - 0.46*y + 0.455*z
      let diffusion = Math.pow(clamp((sun + 0.18) / 1.16), 0.78) * smooth(clamp((sun+0.34)*2.8))
      if (ring && v*cp > z*sp) {
        const ray = (v*cp - z*sp) / 0.824
        const dist = Math.hypot(u - ray*0.542, z*cp + v*sp + ray*0.20)
        if (dist > 1.11 && dist < 2.31) diffusion *= 1 - ring.data[ringIndex(dist)+3] / 360
      }
      shade[p] = ((miniature ? 0.12 : 0.022) + diffusion * (miniature ? 1.18 : 1.09)) * (1 - opacity)
      const atmosphere = (0.015 + clamp(sun+0.13)) * (
        0.43 * Math.exp(-z * 6) + 0.42 * Math.exp(-z * 18) + (earth ? 0.27 : 0.064) * (1-z)
      )
      for (let c = 0; c < 3; c++) {
        light[3*p+c] += (atmosphere * rimColor[c] + [3, 3, 5][c]) * (1-opacity)
      }
      output[4*p+3] = 255 * Math.max(opacity, clamp((1-d)*radius*0.5))
    }
  }

  return (longitude) => {
    const offset = Math.round(longitude / 360 * width)
    // The maps are all powers of two. Wrap longitude within the same latitude row.
    const mask = width - 1
    for (let p = 0; p < count; p++) {
      const factor = shade[p]
      if (!factor) continue
      const t = ((map[p] & ~mask) | ((map[p] + offset) & mask)) * 4
      output[4*p] = data[t] * factor * (1+warmth) + light[3*p]
      output[4*p+1] = data[t+1] * factor + light[3*p+1]
      output[4*p+2] = data[t+2] * factor * (1-warmth/2) + light[3*p+2]
    }
  }
}

async function loadTexture(name) {
  const image = new Image()
  image.src = asset(`/maps/${name}`)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, image.width, image.height)
}

export async function prepare(canvas, planet) {
  const [texture, rings] = await Promise.all([
    loadTexture(planet.name.toLowerCase() + '.webp'),
    planet.name === 'Saturn' && loadTexture('rings.png')
  ])
  const size = Math.max(512, Math.min(rings ? 1350 : 1024, Math.ceil(canvas.parentElement.clientWidth * 1.5)))
  const context = canvas.getContext('2d')
  const pixels = context.createImageData(size, size)
  const render = project(planet, size, texture, rings, pixels.data)
  return longitude => {
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size
    render(longitude)
    context.putImageData(pixels, 0, 0)
  }
}
