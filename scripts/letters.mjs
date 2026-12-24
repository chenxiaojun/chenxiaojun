import { lines, measure, mono, svg, type } from './print.mjs'

function plane(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-linejoin="round">
    <path d="M-86 3C-54 3-41-4-37-13S-46-23-49-12S-33 15-4 0" fill="none" stroke="var(--blue)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M-3-4 39-19 21 13 12 3 7 10 6 1Z" fill="#fff1d5" stroke="var(--red)" stroke-width="1.7"/>
    <path d="M7 10 6 1 39-19 12 3Z" fill="#e97047" stroke="var(--red)" stroke-width="1.2"/>
  </g>`
}

function compass(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" data-ornament="compass">
    <circle r="19" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.5"/>
    <circle r="14" fill="none" stroke="var(--blue)" stroke-dasharray="1 5"/>
    <path d="M-4-2 8-14 4 2Z" fill="var(--red)"/>
    <path d="M4 2-8 14-4-2Z" fill="var(--blue)"/>
    <circle r="2" fill="var(--paper)"/>
    <path d="M0-23v3M0 20v3M-23 0h3M20 0h3" stroke="var(--blue)" stroke-width="1.5"/>
  </g>`
}

export function heading(zh, en, mobile, ornament = 'plane') {
  const w = mobile ? 390 : 960
  const size = mobile ? 23 : 26
  const x = 11 + size * zh.length + (mobile ? 10 : 17)
  const width = mobile ? 140 : 220
  const end = x + Math.min(width, measure(en, 'italic', mobile ? 18 : 21))
  const y = mobile ? 54 : 66
  return svg(zh + ' · ' + en, w, y + 17, `
    ${type(zh, 10, y, size, 'roman', 'ink')}
    ${type(en, x, y - 1, mobile ? 18 : 21, 'italic', 'muted', width)}
    <path d="M${end+16} ${y-8}H${w-(mobile ? 92 : 140)}" stroke="var(--rule)" stroke-width="1.4" stroke-dasharray="3 5"/>
    ${(ornament === 'compass' ? compass : plane)(w - (mobile ? 37 : 53), y - 10, mobile ? .72 : 1)}
  `)
}

const stamps = [
  ['#c4e6ea', '#45869d', `<circle cx="14" cy="15" r="6" fill="#f9a543"/>
    <path fill="#5198b5" d="M2 36q15-3 27 0t29-3v24H2Z"/>
    <path fill="#4a806e" d="M2 51q22-18 56-14v20H2Z"/>
    <path fill="#fffceb" stroke="#265277" d="M28 42 31 16h8l4 26ZM31 16v-6h8v6Z"/>
    <path fill="#e85339" d="M29 11l6-6 6 6zM30 23h10l1 7H29Z"/>
    <path d="M29 16h12M34 41v-5h2v5" stroke="#244c60" stroke-width="2"/>
    <path d="M5 39h10m-3 4h8M41 48h10" stroke="#fffbe8" stroke-linecap="round"/>`],
  ['#f9d9a6', '#c0763c', `<circle cx="37" cy="19" r="10" fill="#fff7d5"/>
    <path fill="#87b7b9" d="M2 40q14-8 30 0t26-8v25H2Z"/>
    <path fill="#327895" d="M2 42q14-5 32 2t24-4v17H2Z"/>
    <path d="M29 8V39" stroke="#30526a" stroke-width="2"/>
    <path fill="#fffdf0" d="M27 11 9 33H27Z"/>
    <path fill="#dd543a" d="M31 17 45 33H31Z"/>
    <path fill="#264559" d="M8 35H49L43 41H15Z"/>
    <path d="M15 45h16m7 4h9M8 51h15" stroke="#fff6db" stroke-linecap="round" stroke-width="1.5"/>`],
  ['#d5e5c8', '#57816c', `<circle cx="31" cy="29" r="21" fill="#fff6d7" stroke="#5c8d80" stroke-width="1.5"/>
    <circle cx="31" cy="29" r="16" fill="none" stroke="#779b81" stroke-width="2" stroke-dasharray="1 4"/>
    <path fill="#ca583d" d="M31 29 26 26 41 12 36 32Z"/>
    <path fill="#306583" d="M31 29 36 32 21 46 26 26Z"/><circle cx="31" cy="29" r="2.5" fill="#ffde8a"/>`],
  ['#f8d4be', '#b7674b', `<path d="M29 10v28M11 31q18 28 36 0M11 40v-9l8 1m28 8v-9l-8 1M20 21h18" fill="none" stroke="#29495f" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="29" cy="11" r="5" fill="#f9edd3" stroke="#29495f" stroke-width="3"/>
    <path d="M2 49q6-4 12 0t12 0t12 0t12 0t8 0v8H2Z" fill="#55879d"/>`],
  ['#cbdce9', '#586e95', `<circle cx="18" cy="16" r="8" fill="#fff3ce"/>
    <path d="M2 42Q19 12 38 27T58 31V57H2Z" fill="#569cae"/>
    <path d="M2 48Q29 54 35 32Q42 15 58 20V57H2Z" fill="#25618c"/>
    <path d="M4 40Q20 14 38 27M26 44Q36 41 39 30T56 24" fill="none" stroke="#fff9df" stroke-width="2.5"/>`]
]

function stamp(i, mobile) {
  const [paper, ink, drawing] = stamps[i % stamps.length]
  return `<g transform="translate(10 ${mobile ? 21 : 22}) scale(${mobile ? .68 : 1.04}) rotate(${i%2 ? 3 : -3} 30 30)">
    <rect x="1" y="1" width="58" height="58" fill="#fffdf0" stroke="${ink}" stroke-width="2" stroke-dasharray="3 2.8"/>
    <g transform="translate(4 4) scale(.86)"><rect width="60" height="60" fill="${paper}"/>
    ${drawing}</g>
  </g>`
}

function arrow(w) {
  return `<path d="M${w-26} 41l13 -13m-11 0h11v11" stroke="var(--blue)" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2"/>`
}

function star(x, y) {
  return `<path transform="translate(${x} ${y})" d="M0-8 2.6-2.7 8-2 4 2 5 8 0 5-5 8-4 2-8-2-2.6-2.7Z" stroke="var(--red)" stroke-width="1.5" stroke-linejoin="round" fill="none"/>`
}

export function letter(item, index, mobile) {
  const w = mobile ? 390 : 960
  const x = mobile ? 64 : 95
  const titleSize = mobile ? 24 : 25
  const summarySize = mobile ? 17 : 14.5
  const englishSize = mobile ? 16 : 13
  const width = mobile ? 310 : 654
  const titles = lines(item.name, 'title', titleSize, mobile ? 280 : 675)
  let y = 42
  let body = stamp(index, mobile) + arrow(w)
  for (const title of titles) {
    body += type(title, x, y, titleSize, 'title', 'ink', mobile ? 280 : 675)
    y += 30
  }
  for (const text of lines(item.description || '', 'roman', summarySize, width)) {
    body += type(text, x, y, summarySize, 'roman', 'text', width)
    y += 26
  }
  for (const text of lines(item.english || '', 'italic', englishSize, width)) {
    body += type(text, x, y, englishSize, 'italic', 'caption', width)
    y += 25
  }
  const label = item.language || ''
  const hasStars = item.stars >= 10
  if (mobile) {
    if (hasStars) body += star(x+8, y-3) + type(item.stars.toLocaleString('en-US'), x+24, y+2, 17, 'title', 'red')
    if (label) body += mono(label, w-14, y+2, 15, 'blue', 'end', 1)
    if (hasStars || label) y += 26
  } else {
    if (hasStars) body += star(w-55, 34) + type(item.stars.toLocaleString('en-US'), w-72, 40, 21, 'title', 'red', 88, 'end')
    if (label) body += mono(label, w-50, hasStars ? 71 : 39, 14, 'blue', 'end', 1)
  }
  const height = Math.max(mobile ? 86 : 105, y+4)
  const alt = [item.name, item.description, item.english, label, hasStars && item.stars + ' stars'].filter(Boolean).join(' · ')
  return svg(alt, w, height, body + `<path d="M10 ${height-1}H${w-10}" stroke="var(--rule)" stroke-dasharray="2 5"/>`)
}

export function signOff(name, mobile) {
  const w = mobile ? 390 : 960, middle = w/2
  const value = '愿你一路顺风，靠岸时有好消息。'
  const en = 'Fair winds and good news at the next port.'
  const offset = mobile ? 149 : 190
  return svg(value + ' ' + en + ' — ' + name, w, 146, `
    ${[1,-1].map(dir => `<g transform="translate(${middle+dir*offset} 67) scale(${dir} 1)">
      <path d="M0 0H${middle-offset-10}" stroke="var(--rule)" stroke-width="1"/>
      <path d="M0-5 4 0 0 5-4 0Z" fill="var(--red)"/>
    </g>`).join('')}
    ${type(value, middle+6, 59, mobile ? 18 : 21, 'roman', 'text', w-78, 'middle')}
    ${type(en, middle, 86, mobile ? 16 : 18.5, 'italic', 'muted', w-80, 'middle')}
    ${type('— ' + name, middle, 120, 23, 'signature', 'blue', w-48, 'middle')}
  `)
}
