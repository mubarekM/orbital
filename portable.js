import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'

const types = { '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const text = path => readFileSync(`dist${path}`, 'utf8')
const dataURL = path => `data:${types[extname(path)]};base64,${readFileSync(`dist${path}`, 'base64')}`
const files = {}
for (const dir of ['globes', 'maps']) {
  for (const name of readdirSync(`dist/${dir}`)) {
    const path = `/${dir}/${name}`
    files[path] = dataURL(path)
  }
}

const source = text('/index.html')
const css = text(source.match(/href="(\/assets\/[^"]+\.css)"/)[1])
  .replaceAll(/\/fonts\/[\w-]+\.woff2/g, path => dataURL(path))
const js = text(source.match(/src="(\/assets\/[^"]+\.js)"/)[1])
const html = source
  .replaceAll(/<link rel="preload"[^>]+>/g, '')
  .replaceAll('/orbital.svg', dataURL('/orbital.svg'))
  .replace('href="./"', 'href=""')
  .replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css}</style>`)
  .replace(/<script type="module".*?<\/script>/, () =>
    `<script type="module">window.orbitalFiles=${JSON.stringify(files)};\n${js}</script>`)
  .replace('</body>', () => `<!-- ${['inter', 'manrope', 'ibm-plex-mono']
    .map(font => text(`/fonts/${font}-LICENSE.txt`)).join('\n').replaceAll('--', '–')} -->\n</body>`)
writeFileSync('Orbital.html', html)
console.log('Created Orbital.html for offline use.')
