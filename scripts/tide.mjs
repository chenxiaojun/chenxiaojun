import { svg, type, mono } from './print.mjs'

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
  const top = weeks.findIndex(week => week.count === peak)
  const x = i => gap + i * (w - gap*2) / Math.max(1, weeks.length - 1)
  const y = i => floor - height * weeks[i].count / Math.max(1, peak)
  let path = `M${gap} ${y(0)}`
  for (let i = 1; i < weeks.length; i++) {
    const half = (x(i-1) + x(i))/2
    path += `C${half} ${y(i-1)} ${half} ${y(i)} ${x(i)} ${y(i)}`
  }
  const summary = total.toLocaleString('en-US') + ' 次贡献'
  const busiest = peak ? `单周最高 ${peak} 次` : ''
  const ticks = mobile ? 3 : 6
  const dates = Array.from({ length: ticks+1 }, (_, i) => {
    const n = Math.round((weeks.length - 1) * i / ticks)
    return mono(weeks[n].date.slice(0,7).replace('-', '.'), x(n), floor+28, 13, 'muted',
      i === 0 ? 'start' : i === ticks ? 'end' : 'middle', .2)
  }).join('')
  return svg(`近一年 · ${summary} · ${busiest}`, w, floor+51, `
    <defs><linearGradient id="sea" x2="0" y2="1">
      <stop stop-color="var(--water)" stop-opacity=".77"/>
      <stop offset="1" stop-color="var(--foam)" stop-opacity=".74"/>
    </linearGradient></defs>
    ${type(summary, gap, 42, mobile ? 28 : 35, 'title', 'ink', mobile ? 180 : 227)}
    ${!mobile ? type('contributions this past year', 258, 42, 20, 'italic', 'muted') : ''}
    ${type(busiest, w-gap, 41, mobile ? 16.5 : 19, 'roman', 'red', mobile ? 145 : 220, 'end')}
    <path d="M${gap} ${floor-height}H${w-gap} M${gap} ${floor-height/2}H${w-gap}" stroke="var(--rule)" stroke-dasharray="3 6" fill="none"/>
    <path d="${path} V${floor}H${gap}Z" fill="url(#sea)"/>
    <path d="${path}" fill="none" stroke="var(--blue)" stroke-width="${mobile ? 1.8 : 2.5}"/>
    <path d="M${gap} ${floor}H${w-gap}" stroke="var(--blue)"/>
    ${peak ? `<circle cx="${x(top)}" cy="${y(top)}" r="5" fill="var(--red)" stroke="var(--paper)" stroke-width="2"/>` : ''}
    ${dates}
  `)
}
