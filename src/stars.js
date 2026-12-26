export function starfield(canvas) {
  const ctx = canvas.getContext('2d')
  const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
  window.addEventListener('pointermove', event => {
    if (!motion.matches || event.buttons) return
    const x = event.clientX / innerWidth - .5, y = event.clientY / innerHeight - .5
    canvas.style.transform = `translate(${-x * 14}px, ${-y * 10}px)`
  })
  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const dpr = Math.min(devicePixelRatio, 2)
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    let seed = 83972
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    const colors = ['#ffecda', '#ddeaff', '#fff', '#ffc6a8']
    for (let i = 0; i < w*h/510; i++) {
      const x = random()*w, y = random()*h
      const radius = .28 + random()**6 * .96
      const strength = (.14 + random()**2 * .71) * (.42 + .7*x/w)
      ctx.fillStyle = colors[Math.floor(random()*4)]
      ctx.globalAlpha = strength
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, 2*Math.PI)
      ctx.fill()
      if (radius > .98) {
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 6)
        glow.addColorStop(0, '#ffdabc55')
        glow.addColorStop(1, '#ffdabc00')
        ctx.fillStyle = glow
        ctx.fillRect(x-6, y-6, 12, 12)
      }
    }
  }
  new ResizeObserver(paint).observe(canvas)
}
