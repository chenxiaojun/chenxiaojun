import { svg, type, mono, measure } from './print.mjs'

// Keep the boat clear of the data, in the quiet stretch before the first contribution.
function paperBoat(weeks, w, floor, mobile) {
  if (weeks.slice(0, Math.ceil(weeks.length * .45)).some(week => week.count)) return ''
  return `<g transform="translate(${w*.22} ${floor}) scale(${mobile ? .74 : 1})">
    <path d="M-65-30a22 22 0 1 1 44 0a22 22 0 1 1-44 0" fill="#f9ba60" opacity=".36"/>
    <path fill="var(--foam)" d="M-100-1Q-90-12-77-12Q-65-25-48-19T-21-12Q0-18 26-7Q39-14 58-9L85-1Z"/>
    <path d="M16-61q7-4 14 4q3-9 13-10M48-45q6-3 10 2q3-6 8-6M-15-74q4-2 9 2q2-5 8-6" fill="none" stroke="var(--blue)" stroke-width="1.8" stroke-linecap="round"/>
    <g stroke="#396681" stroke-width="1.5" stroke-linejoin="round">
      <path fill="#fff5dc" d="M-34-20-4-9 6-36 16-15 40-24 21-2H-17Z"/>
      <path fill="#f08a5f" d="M-17-2 40-24 21-2Z"/>
      <path fill="#fee1ab" d="M6-36 16-15 5-11Z"/>
    </g>
    <path d="M-98-5h23m10 2h12m78-2h15m13 1h32m7-3h7" stroke="var(--water)" stroke-width="2" stroke-linecap="round"/>
  </g>`
}

export function weeklyCounts(calendar) {
  const weeks = calendar.weeks.map(week => ({
    date: week.contributionDays[0].date,
    count: week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0)
  }))
  const total = weeks.reduce((sum, week) => sum + week.count, 0)
  if (!weeks.length || total !== calendar.totalContributions) {
    throw new Error('贡献记录不完整，保留上一次的图表')
  }
  return weeks
}

export function tide(weeks, mobile) {
  const w = mobile ? 390 : 960
  const gap = mobile ? 13 : 17
  const floor = mobile ? 179 : 202
  const height = mobile ? 89 : 115
  const total = weeks.reduce((sum, week) => sum + week.count, 0)
  const peak = Math.max(...weeks.map(week => week.count))
  const active = weeks.filter(week => week.count > 0).length
  const x = i => gap + i * (w - gap*2) / Math.max(1, weeks.length - 1)
  const y = i => floor - height * weeks[i].count / Math.max(1, peak)
  let path = `M${gap} ${y(0)}`
  for (let i = 1; i < weeks.length; i++) {
    const half = (x(i-1) + x(i))/2
    path += `C${half} ${y(i-1)} ${half} ${y(i)} ${x(i)} ${y(i)}`
  }
  const summary = total.toLocaleString('en-US') + ' 次贡献'
  const busiest = peak ? `活跃 ${active} 周` : ''
  const markers = weeks.map((week,i) => week.count && week.count === peak
    ? `<circle cx="${x(i)}" cy="${y(i)}" r="${mobile ? 3 : 5}" fill="var(--red)" stroke="var(--paper)" stroke-width="1.5"/>`
    : '').join('')
  const ticks = mobile ? 3 : 6
  const dates = Array.from({ length: ticks+1 }, (_, i) => {
    const n = Math.round((weeks.length - 1) * i / ticks)
    return mono(weeks[n].date.slice(0,7).replace('-', '.'), x(n), floor+28, mobile ? 15 : 13, 'muted',
      i === 0 ? 'start' : i === ticks ? 'end' : 'middle', .2)
  }).join('')
  return svg(`近一年 · ${summary} · ${busiest}`, w, floor+51, `
    <defs><linearGradient id="sea" x2="0" y2="1">
      <stop stop-color="var(--water)" stop-opacity=".77"/>
      <stop offset="1" stop-color="var(--foam)" stop-opacity=".74"/>
    </linearGradient></defs>
    ${type(summary, gap, 42, mobile ? 28 : 35, 'title', 'ink', mobile ? 180 : 227)}
    ${!mobile ? type('contributions this past year', gap + Math.min(227, measure(summary, 'title', 35)) + 18, 42, 20, 'italic', 'muted') : ''}
    ${type(busiest, w-gap, 41, mobile ? 16.5 : 19, 'roman', 'red', mobile ? 145 : 220, 'end')}
    <path d="M${gap} ${floor-height}H${w-gap} M${gap} ${floor-height/2}H${w-gap}" stroke="var(--rule)" stroke-dasharray="3 6" fill="none"/>
    ${paperBoat(weeks, w, floor, mobile)}
    <path d="${path} V${floor}H${gap}Z" fill="url(#sea)"/>
    <path d="${path}" fill="none" stroke="var(--blue)" stroke-width="${mobile ? 1.8 : 2.5}"/>
    <path d="M${gap} ${floor}H${w-gap}" stroke="var(--blue)"/>
    ${markers}
    ${dates}
  `)
}
