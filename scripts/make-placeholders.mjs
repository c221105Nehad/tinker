import { mkdirSync, writeFileSync } from 'node:fs'

const dir = 'public/images/steps'
mkdirSync(dir, { recursive: true })

const titles = [
  'Unpack and identify parts',
  'Attach front legs',
  'Attach back legs',
  'Attach backrest',
  'Tighten all screws',
]

titles.forEach((title, i) => {
  const n = String(i + 1).padStart(2, '0')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#e9e9e6"/>
  <text x="640" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="120" font-weight="700" fill="#0b0b0c" fill-opacity="0.25">${n}</text>
  <text x="640" y="420" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#0b0b0c" fill-opacity="0.5">${title}</text>
</svg>`
  writeFileSync(`${dir}/chair-${n}.svg`, svg)
})