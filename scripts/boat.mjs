import { svg, type, mono } from './print.mjs'

// One square per pixel. The eyes are drawn separately so they can blink.
const cat = [
  '   ##             ##   ',
  '  #oo#           #kk#  ',
  '  #oOo#         #Kkk#  ',
  '  #oPPo#########kPPk#  ',
  '  #oPooOooWWkkKkkkPk#  ',
  '  #oOooooWWWwkkKKkkk#  ',
  ' #oOooooWWWWWwkkkKKkk# ',
  ' #oOooWWWWWWWWWwkkkkk# ',
  ' #ooWWWWWWWWWWWWWWkkk# ',
  '#WWWWWWWWWWWWWWWWWWWWW#',
  '#WWWWWWWWWWWWWWWWWWWWW#',
  '#WWWWWWWWWpppWWWWWWWWW#',
  '#WWpppWWWWW#WWWWWpppWW#',
  ' #WWWWWWW##W##WWWWWWW# ',
  ' #wWWWWWWWWWWWWWWWWww# ',
  '  ##wwWWWWWWWWWWWww##  ',
  '    #rrRRRRRRRRRrr#    ',
  '    #RrrrrrrrrrrrR#    ',
  '   #WWWw#####wwwWWW#   ',
  '   #WWWWwoOoowWWWWW#   ',
  '  #WWWWWWoOoWWWWWWWW#  ',
  '  #WWWWWWWWWWWWWWWWW#  '
]
const palette = {
  '#': '#233d58', W: '#fff9e8', w: '#e7dac6', o: '#ee913d', O: '#ffbe66',
  k: '#39516a', K: '#5b748a', p: '#f4977a', P: '#f4b290', r: '#c93f29', R: '#ff6041'
}

function pixels(rows) {
  const shapes = {}
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/(.)\1*/g)) {
      const fill = palette[run[1][0]]
      if (fill) shapes[fill] = (shapes[fill] || '') + `M${run.index} ${y}h${run[0].length}v1H${run.index}Z`
    }
  })
  return Object.entries(shapes).map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('')
}

function sailboat() {
  return `<g class="boat">
    <path fill="#294760" d="M22 1h1v37h-1z"/>
    <path fill="#e05537" d="M23 2h6v1h4v3h-4V5h-6z"/>
    <path fill="#346585" d="M20 5v30H1v-3h2v-3h2v-3h2v-3h2v-3h2v-3h2v-3h2v-3h2V8h2V5Z"/>
    <path fill="#fef5d5" d="M19 9v25H3v-1h1v-3h2v-3h2v-3h2v-3h2v-3h2v-3h2v-3h2V9Z"/>
    <path fill="#ffb35e" d="M19 17v4h-7v-3h2v-1zM19 26v4H6v-3h2v-1z"/>
    <path fill="#233d58" d="M47 36h4v-6h2v-3h4v2h2v4h-2v4h-2v3h-8z"/>
    <path fill="#ffa34c" d="M49 37h3v-6h2v-3h2v2h2v2h-2v4h-2v2h-5z"/>
    <path fill="#fff7df" d="M54 28h2v2h1v1h-4v-2h1z"/>
    <g transform="translate(25 17)">
      <path fill="#e55436" d="M18 16h6v-2h6v-2h4v3h-3v2h-5v1h-8z"/>
      ${pixels(cat)}
      <g class="eyes" fill="#162d43"><path d="M5 8h3v4H5zM15 8h3v4h-3z"/>
        <path fill="white" d="M5 8h1v1H5zM15 8h1v1h-1z"/></g>
    </g>
    <path fill="#183953" d="M0 37h58v3h-2v3h-2v2h-3v2H11v-2H8v-2H5v-2H2v-2H0Z"/>
    <path fill="#ec6541" d="M3 38h53v2h-2v2H7v-2H3Z"/>
    <path fill="#fff1d4" d="M8 42h46v1H8z"/>
    <path fill="#2b7297" d="M10 44h41v2H12v-1h-2z"/>
    ${[29,41].map(x => `<path fill="#fff5dc" stroke="#233d58" stroke-width=".7" d="M${x} 37v-2h5v4h-5Z"/>`).join('')}
  </g>`
}

const scene = `<g shape-rendering="crispEdges">
    <path fill="var(--foam)" d="M-8 27h5v-2h4v-2h6v2h5v2h4v1H-8zM65 10h4V8h4V6h7v2h4v2h5v1H65zM-54 13h4v-2h7v2h4v1h-15z"/>
    <path fill="var(--blue)" d="M-22 15h3v1h2v1h1v-1h2v-1h3v1h-2v1h-2v1h-3v-1h-2v-1h-2zM-6 11h3v1h2v-1h3v1H0v1h-4v-1h-2z"/>
    <path fill="#ffb551" d="M-34 36h2v-2h3v-1h5v1h3v2h2v3h1v4h-17v-4h1z"/>
    <path fill="var(--foam)" d="M-90 46v-2h5v-1h6v-2h5v-2h9v2h4v1h18v2h13v2zM64 46v-2h5v-2h7v-3h5v-2h6v9z"/>
    <path fill="var(--water)" d="M-73 46v-2h8v-2h9v2h14v1h8v1zM71 46v-1h9v-2h7v3z"/>
    <g fill="var(--blue)"><path d="M-66 43v-9h4v9zM-67 36h6v1h-6zM-67 32h6v3h-6z"/>
      <path fill="#fff7de" d="M-65 35h2v7h-2zM-66 33h4v1h-4z"/>
      <path fill="#e55837" d="M-65 30h2v1h1v1h-4v-1h1zM-66 38h4v2h-4z"/></g>
    ${sailboat()}
    <path fill="var(--water)" d="M-90 46H87v1H-90zM-48 49h21v1h-21zM-13 49h9v1h-9zM5 48h46v1H5zM63 50h19v1H63z"/>
    <path class="ripples" fill="var(--foam)" d="M-76 49h15v1h-15zM-66 52h25v1h-25zM-32 51h12v1h-12zM-29 53h6v1h-6zM-3 52h28v1H-3zM16 50h45v1H16zM32 53h17v1H32zM62 54h12v1H62z"/>
    <path class="ripples" fill="var(--water)" d="M8 51h10v1H8zM19 54h11v1H19zM36 51h7v1h-7zM50 52h5v1h-5zM-50 51h4v1h-4z"/>
  </g>`

export function dispatch({ latest, latestDate, stars, repositories }, mobile) {
  const title = latest ? latest : '给帆船添一点风'
  const line = latest ? ['Latest push', latestDate?.replaceAll('-', '.')].filter(Boolean).join('  ·  ') : 'A little wind for the sails'
  const stats = latest ? `${repositories} 个自建公开仓库   /   ${stars.toLocaleString('en-US')} stars` : '像素画  /  SVG + CSS'
  const width = mobile ? 390 : 960
  const sea = mobile ? 221 : 161
  return svg(`近况 · ${title} · ${line} · ${stats} · 三花猫扬帆出海`, width, sea + (mobile ? 24 : 34), `
    <style>
      @media(prefers-reduced-motion:no-preference) {
        .boat{animation:bob 4s ease-in-out infinite}
        .eyes{transform-origin:0 10px;animation:blink 6s infinite}
        .ripples{animation:drift 4s ease-in-out infinite alternate}
      }
      @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.25px)}}
      @keyframes blink{0%,58%,62%,100%{transform:scaleY(1)}60%{transform:scaleY(.08)}}
      @keyframes drift{to{transform:translateX(3px)}}
    </style>
    <path d="M0 ${sea}H${width}" stroke="var(--rule)" stroke-width="1.5"/>
    <g transform="translate(${mobile ? 9 : 12} ${mobile ? 5 : 30})">
      <circle cx="6" cy="14" r="5" fill="var(--red)"/>
      ${type(latest ? '上次推送' : '手头在做', 22, 20, 18, 'roman', 'blue')}
      ${type(line, 107, 20, 17.5, 'italic', 'muted')}
      ${type(title, 0, 60, mobile ? 28 : 31, 'title', 'ink', mobile ? 360 : 386)}
      ${type(stats, 1, 91, mobile ? 17.5 : 19, 'roman', 'muted', 350)}
    </g>
    <g transform="translate(${mobile ? 201 : 708} ${mobile ? 119.8 : 27.6}) scale(${mobile ? 2.2 : 2.9})">${scene}</g>`)
}
