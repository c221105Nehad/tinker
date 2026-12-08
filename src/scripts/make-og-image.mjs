import sharp from 'sharp'

// The image shown when a link to the site is shared (1200x630 is the standard size).
// Most social sites do not accept SVG here, so we render a PNG.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f7f7f5"/>

  <!-- text -->
  <text x="80" y="290" font-family="Arial, Helvetica, sans-serif" font-size="132" font-weight="700" fill="#0b0b0c">Tinker</text>
  <text x="84" y="360" font-family="Arial, Helvetica, sans-serif" font-size="44" fill="#0b0b0c" fill-opacity="0.65">Repair guides, in 3D</text>
  <rect x="84" y="404" width="96" height="8" rx="4" fill="#ff5a1f"/>
  <text x="84" y="470" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#0b0b0c" fill-opacity="0.55">Rotate it. Explode it. Fix it.</text>

  <!-- an exploded chair -->
  <g stroke="#0b0b0c" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 8">
    <line x1="910" y1="250" x2="910" y2="296"/>
    <line x1="801" y1="326" x2="801" y2="400"/>
    <line x1="859" y1="326" x2="859" y2="400"/>
    <line x1="981" y1="326" x2="981" y2="400"/>
    <line x1="1039" y1="326" x2="1039" y2="400"/>
  </g>
  <rect x="800" y="96" width="220" height="150" rx="10" fill="#a47551"/>
  <rect x="780" y="296" width="260" height="30" rx="8" fill="#b08968"/>
  <rect x="790" y="400" width="22" height="170" rx="6" fill="#8c6a4a"/>
  <rect x="848" y="400" width="22" height="170" rx="6" fill="#8c6a4a"/>
  <rect x="970" y="400" width="22" height="170" rx="6" fill="#ff5a1f"/>
  <rect x="1028" y="400" width="22" height="170" rx="6" fill="#8c6a4a"/>
</svg>`

await sharp(Buffer.from(svg)).png().toFile('public/og.png')
console.log('Wrote public/og.png (1200x630)')