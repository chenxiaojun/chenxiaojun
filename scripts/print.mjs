import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'
import subsetFont from 'subset-font'
import { fromRoot } from './paths.mjs'

function latin(weight, style = 'normal') {
  return opentype.loadSync(fromRoot(`node_modules/@fontsource/crimson-pro/files/crimson-pro-latin-${weight}-${style}.woff`))
}

const chinese = readFileSync(fromRoot('fonts/NotoSerifSC-Regular.woff'))
const italic = latin(400, 'italic')
const faces = {
  signature: italic, title: latin(600), italic, roman: latin(400),
  zh: opentype.parse(Uint8Array.from(chinese).buffer)
}

export function escape(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

// Collect only rendered glyphs after wrapping. Mobile and desktop often share a subset.
const subsets = new Map()
export async function embedFont(markup) {
  const text = Array.from(markup.matchAll(/<text class="zh"[^>]*>([^<]*)<\/text>/g), m => m[1]).join('')
  const chars = [...new Set(text)].sort().join('')
  if (!chars) return markup
  if (!subsets.has(chars)) {
    // Glyphs are individually positioned in horizontal text.
    const font = await subsetFont(chinese, chars, {
      targetFormat: 'woff2', keepFeatures: [],
      dropTables: ['GPOS', 'GSUB', 'GDEF', 'BASE', 'vhea', 'vmtx', 'VORG']
    })
    subsets.set(chars, font.toString('base64'))
  }
  const url = 'data:font/woff2;base64,' + subsets.get(chars)
  return markup.replace('<style>', `<style>
@font-face{font-family:CoastalSC;src:url("${url}") format("woff2");font-weight:400}`)
}

export function svg(title, width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${escape(title)}</title>
<style>
svg{--ink:#1b3a4b;--text:#4b5563;--muted:#526d80;--caption:#94a3b8;--blue:#126f94;--red:#c34a31;--rule:#a9cbd4;--foam:#d5edf0;--water:#56b5c0;--paper:#ffffff}
.zh{font-family:CoastalSC,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;font-weight:400}
</style>
<rect x=".5" y=".5" width="${width-1}" height="${height-1}" rx="12" fill="#ffffff" stroke="#e5e7eb"/>
${body.trim().replace(/[ \t]+$/gm, '')}
</svg>
`
}

// Latin outlines and embedded CJK text use the same advance widths as the line breaker.
function typeset(value, face, size) {
  let width = 0
  const glyphs = []
  for (const ch of String(value)) {
    const font = faces[face].charToGlyphIndex(ch) ? faces[face] : faces.zh
    const glyph = font.charToGlyph(ch)
    glyphs.push({ch, glyph, font, x:width})
    width += glyph.index ? glyph.advanceWidth / font.unitsPerEm * size : size
  }
  return { width, glyphs }
}

export function measure(value, face, size) {
  return typeset(value, face, size).width
}

export function type(value, x, y, size, face = 'roman', color = 'ink', max = Infinity, anchor = 'start') {
  const { width, glyphs } = typeset(value, face, size)
  const scale = width > max ? max / width : 1
  const start = x - (anchor === 'end' ? width : anchor === 'middle' ? width / 2 : 0) * scale
  let path = '', text = ''
  for (const letter of glyphs) {
    if (letter.font === faces.zh) {
      text += `<text class="zh" x="${letter.x.toFixed(2)}" font-size="${size}">${escape(letter.ch)}</text>`
    } else {
      path += letter.glyph.getPath(letter.x, 0, size, {}, letter.font).toPathData(1)
    }
  }
  return `<g transform="translate(${start.toFixed(2)} ${y}) scale(${scale.toFixed(4)})" fill="var(--${color})">${path ? `<path d="${path}"/>` : ''}${text}</g>`
}

export function mono(value, x, y, size = 13, color = 'blue', anchor = 'start', spacing = 2) {
  return `<text x="${x}" y="${y}" fill="var(--${color})" font-family="ui-monospace, 'Courier New', monospace" font-size="${size}" font-weight="600" text-anchor="${anchor}" letter-spacing="${spacing}">${escape(value)}</text>`
}

export function lines(value, face, size, width, limit = 2) {
  const result = []
  const fits = s => measure(s, face, size) <= width
  let line = ''
  // Keep short words and punctuation together, break oversized identifiers by character.
  const tokens = value.trim().replace(/\s+/gu, ' ').match(/(?:[a-zA-Z0-9_]+|.)[，。！？、）》」：,!?]*/gu) ?? []
  for (const token of tokens) {
    for (const part of fits(token) ? [token] : Array.from(token)) {
      if (line && !fits(line + part)) {
        if (result.length === limit - 1) {
          const tail = Array.from(line.trimEnd())
          while (tail.length && !fits(tail.join('') + '…')) tail.pop()
          return result.concat(tail.join('').trimEnd() + '…')
        }
        result.push(line.trimEnd())
        line = ''
      }
      if (line || part !== ' ') line += part
    }
  }
  return line ? result.concat(line) : result
}

const photo = readFileSync(fromRoot('art/cape.jpg')).toString('base64')

function cancellation(x, y, scale) {
  return `<g transform="translate(${x} ${y}) rotate(-14) scale(${scale})" color="#d05338" opacity=".9">
    <g fill="none" stroke="currentColor" stroke-width="1.8">
      ${[0, 7, 14].map(i => `<path d="M-112 ${i-10} q12 -6 26 0t26 0t24 0"/>`).join('')}
      <circle r="41"/><circle r="37" stroke-width="1"/><circle r="24"/>
      <path d="M0 -11V15m-15 -12q15 23 30 0M-15 10V2l7 2m23 6V2l-7 2M-9 -6H9" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cy="-13" r="3.3"/>
    </g>
    <g fill="currentColor" font-family="monospace" font-weight="bold" font-size="13" text-anchor="middle">
      ${Array.from('COAST POST').map((c, i) => `<text transform="rotate(${(i - 4.5) * 16})" y="-26">${c}</text>`).join('')}
      ${Array.from('AIR MAIL').map((c, i) => `<text transform="rotate(${(3.5 - i) * 17})" y="35">${c}</text>`).join('')}
    </g></g>`
}

export function cover(profile, mobile) {
  const { name, login, intro, english } = profile
  const w = mobile ? 390 : 960, area = mobile ? 362 : 402
  const size = Math.min(mobile ? 82 : 112, area / measure(name, 'signature', 1))
  const length = measure(name, 'signature', size)
  const picW = mobile ? 364 : 517
  const nameY = mobile ? 101 : 146
  const lineY = nameY + 13
  const handle = login ? '@' + login : ''
  const alt = `${name} ${handle} · ${intro} ${english} · 戴红围巾的三花猫眺望海角灯塔`
  const caption = mobile ? 179 : 241
  return svg(alt, w, mobile ? 422 : 310, `
  <g transform="translate(${mobile ? 9 : 12} 0)">
    <g transform="translate(0 ${mobile ? 15 : 33})">
      <path d="M1 5H11M5 10H11M7 15H11M15 2H39V18H15ZM15 3L27 12L39 3" stroke="var(--red)" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      ${mono('PAR AVION', 51, 15, 14, 'red', 'start', 2.6)}
      ${Array.from({length: 7}, (_, i) => `<path d="M${158+i*11} 15l6 -10" stroke="var(--${i%2 ? 'red' : 'blue'})" stroke-width="4"/>`).join('')}
    </g>
    ${type(name, 0, nameY, size, 'signature')}
    ${handle && area - length > 100 ? type(handle, length + 18, nameY - 2, mobile ? 19 : 21, 'italic', 'blue', area - length - 20) : ''}
    <path d="M0 ${lineY+4}q${length*.38} -12 ${length} -1q${-length*.52} -5 ${-length} 1" fill="var(--water)"/>
    ${type(intro, 0, caption - (mobile ? 30 : 34), mobile ? 21 : 23.5, 'roman', 'text', area+4)}
    ${type(english, 0, caption, mobile ? 19.5 : 21.5, 'italic', 'muted', area)}
  </g>
  <g transform="translate(${mobile ? 13 : 428} ${mobile ? 207 : 24}) rotate(1.1 ${picW/2} ${picW/4})">
    <rect x="-6" y="-6" width="${picW+12}" height="${picW/2+12}" fill="#fffdf7" stroke="#aac1c8"/>
    <image width="${picW}" height="${picW/2}" xlink:href="data:image/jpeg;base64,${photo}"/>
  </g>
  ${mobile ? cancellation(324, 377, 1.04) : cancellation(437, 256, 1.03)}
  `)
}
