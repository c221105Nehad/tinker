import { mkdirSync, writeFileSync } from 'node:fs'

const dir = 'public/images/steps'
mkdirSync(dir, { recursive: true })

// One entry per guide: the file prefix and the step titles shown on each placeholder
const guides = [
  {
    prefix: 'chair',
    titles: [
      'Unpack and identify parts',
      'Attach front legs to seat',
      'Attach back legs to seat',
      'Attach backrest',
      'Tighten all screws',
    ],
  },
  {
    prefix: 'laptop',
    titles: [
      'Power off and prepare',
      'Remove the bottom cover',
      'Disconnect the battery',
      'Swap the SSD',
      'Reconnect and close up',
    ],
  },
  {
    prefix: 'bike',
    titles: [
      'Prepare the bike',
      'Loosen the front axle',
      'Lower the wheel out',
      'Fit the new wheel',
      'Check alignment and pressure',
    ],
  },
]

let count = 0
for (const { prefix, titles } of guides) {
  titles.forEach((title, i) => {
    const n = String(i + 1).padStart(2, '0')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#e9e9e6"/>
  <text x="640" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="120" font-weight="700" fill="#0b0b0c" fill-opacity="0.25">${n}</text>
  <text x="640" y="420" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#0b0b0c" fill-opacity="0.5">${title}</text>
</svg>`
    writeFileSync(`${dir}/${prefix}-${n}.svg`, svg)
    count++
  })
}
console.log(`Wrote ${count} placeholder images to ${dir}`)