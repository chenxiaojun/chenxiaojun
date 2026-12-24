import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'

function font(name, weight, variant = 'normal', subset = 'latin') {
  return opentype.loadSync(`node_modules/@fontsource/${name}/files/${name}-${subset}-${weight}-${variant}.woff`)
}

const faces = {
  signature: font('dm-serif-display', 400, 'italic'),
  title: font('crimson-pro', 500),
  italic: font('crimson-pro', 400, 'italic'),
  roman: font('crimson-pro', 400),
  zh: font('zcool-xiaowei', 400, 'normal', 'chinese-simplified')
}

export function escape(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function svg(title, width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${escape(title)}</title>
<style>
svg{--ink:#173853;--text:#264960;--muted:#526d80;--blue:#126f94;--red:#c34a31;--rule:#a9cbd4;--foam:#d5edf0;--water:#56b5c0;--paper:#fff}
@media(prefers-color-scheme:dark){svg{--ink:#f0f4ed;--text:#d6e8ee;--muted:#a5becc;--blue:#7fdaef;--red:#ff9879;--rule:#466c7c;--foam:#1a3a49;--water:#4099a6;--paper:#0d1117}}
</style>
${body.trim().replace(/[ \t]+$/gm, '')}
</svg>
`
}

// Output only the glyphs used by each illustration. No remote fonts at view time.
function typeset(value, face, size) {
  let width = 0
  const glyphs = []
  for (const ch of String(value)) {
    const f = faces[face].charToGlyphIndex(ch) ? faces[face] : faces.zh
    const glyph = f.charToGlyph(ch)
    const advance = glyph.index ? glyph.advanceWidth / f.unitsPerEm * size : size
    glyphs.push({ ch, glyph, f, x: width, advance })
    width += advance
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
  let path = '', fallback = ''
  for (const letter of glyphs) {
    if (!letter.glyph.index) {
      fallback += `<text x="${letter.x}" font-size="${size}" font-family="serif">${escape(letter.ch)}</text>`
    } else {
      path += letter.glyph.getPath(letter.x, 0, size, {}, letter.f).toPathData(1)
    }
  }
  return `<g transform="translate(${start.toFixed(2)} ${y}) scale(${scale.toFixed(4)})" fill="var(--${color})"><path d="${path}"/>${fallback}</g>`
}

export function mono(value, x, y, size = 13, color = 'blue', anchor = 'start', spacing = 2) {
  return `<text x="${x}" y="${y}" fill="var(--${color})" font-family="ui-monospace, 'Courier New', monospace" font-size="${size}" font-weight="600" text-anchor="${anchor}" letter-spacing="${spacing}">${escape(value)}</text>`
}

export function lines(value, face, size, width, limit = 2) {
  const result = []
  let line = ''
  for (const token of value.match(/(?:[a-zA-Z0-9_]+|.)[，。！？、）》」：,!?]*/gu) ?? []) {
    if (line && measure(line + token, face, size) > width) {
      result.push(line.trim())
      line = ''
      if (result.length === limit) {
        let last = result.pop()
        while (measure(last + '...', face, size) > width) last = last.slice(0, -1)
        return result.concat(last.trimEnd() + '...')
      }
    }
    line += token
  }
  return line.trim() ? result.concat(line.trim()) : result
}

const photo = readFileSync('art/cape.jpg').toString('base64')

function cancellation(x, y, scale) {
  return `<g transform="translate(${x} ${y}) rotate(-14) scale(${scale})" color="#d05338" opacity=".9">
    <g fill="none" stroke="currentColor" stroke-width="1.8">
      ${[0, 7, 14].map(i => `<path d="M-112 ${i-10} q12 -6 26 0t26 0t24 0"/>`).join('')}
      <circle r="41"/><circle r="37" stroke-width="1"/><circle r="24"/>
      <path d="M0 -11V15m-15 -12q15 23 30 0M-15 10V2l7 2m23 6V2l-7 2M-9 -6H9" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cy="-13" r="3.3"/>
    </g>
    <g fill="currentColor" font-family="monospace" font-weight="bold" font-size="10" text-anchor="middle">
      ${Array.from('COASTAL POST').map((c, i) => `<text transform="rotate(${(i - 5.5) * 13})" y="-27">${c}</text>`).join('')}
      ${Array.from('✦ AIR MAIL ✦').map((c, i) => `<text transform="rotate(${(5.5 - i) * 13})" y="34">${c}</text>`).join('')}
    </g></g>`
}

export function cover(profile, mobile) {
  const { name, login, intro, english } = profile
  const w = mobile ? 390 : 960, area = mobile ? 362 : 402
  const size = Math.min(mobile ? 74 : 102, area / measure(name, 'signature', 1))
  const length = measure(name, 'signature', size)
  const picW = mobile ? 368 : 520
  const nameY = mobile ? 104 : 150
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
  <g transform="translate(${mobile ? 11 : 428} ${mobile ? 207 : 24}) rotate(1.1 ${picW/2} ${picW/4})">
    <rect x="-6" y="-6" width="${picW+12}" height="${picW/2+12}" fill="#fffdf7" stroke="#aac1c8"/>
    <image width="${picW}" height="${picW/2}" xlink:href="data:image/jpeg;base64,${photo}"/>
  </g>
  ${mobile ? cancellation(324, 377, .82) : cancellation(437, 256, 1.03)}
  `)
}
