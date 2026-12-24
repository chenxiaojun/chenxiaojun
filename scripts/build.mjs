import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { root, fromRoot } from './paths.mjs'
import { cover, escape, embedFont } from './print.mjs'
import { dispatch } from './boat.mjs'
import { heading, letter, signOff } from './letters.mjs'
import { tide } from './tide.mjs'
import { fetchProfile, selectProjects } from './github.mjs'

const studio = [
  {
    name: 'Cape & Calico', language: 'ART',
    description: '灯塔下的三花猫，一幅海角风景和一张头像。',
    english: 'A portrait and a postcard from the coast.',
    href: 'art/'
  },
  {
    name: 'Paper Sail', language: 'SVG + CSS',
    description: '让猫眨眨眼，让小船跟着浪花轻轻晃。',
    english: 'A blinking cat and a boat that rocks with the waves.',
    href: 'scripts/boat.mjs'
  },
  {
    name: 'Tide Chart', language: 'JavaScript',
    description: '把一年的 GitHub 贡献按周连起来，画成一条潮汐曲线。',
    english: 'A year of GitHub activity, one wave at a time.',
    href: 'scripts/tide.mjs'
  }
]

export async function build(config, data, dir = root) {
  dir = fromRoot(dir)
  const profile = { ...config, login: data.login, name: config.name || data.login || 'Ricky' }
  const url = data.login ? 'https://github.com/' + data.login : ''
  const items = selectProjects(data, config.projects)
  const blocks = []
  const images = new Map()
  function block(id, render, link) {
    const desktop = render(false)
    images.set(id, desktop)
    images.set(id + '-small', render(true))
    const alt = desktop.match(/<title>(.*?)<\/title>/s)[1].replace(/\s+/g, ' ')
    const picture = `<picture><source media="(max-width: 767px)" srcset="assets/${id}-small.svg"><img align="top" width="100%" src="assets/${id}.svg" alt="${alt}"></picture>`
    blocks.push(link ? `<a href="${escape(link)}">${picture}</a>` : picture)
  }
  block('cover', mobile => cover(profile, mobile), 'art/cape.jpg')
  block('dispatch', mobile => dispatch(mobile))
  if (items.length) {
    block('index', mobile => heading('项目选录', 'Selected projects', mobile), url+'?tab=repositories')
  } else {
    block('index', mobile => heading('制作手记', 'Behind the page', mobile))
  }
  const list = items.length ? items : studio
  list.forEach((item,i) => block('work-'+(i+1), mobile => letter(item, i, mobile), item.href || url+'/'+item.name))
  if (data.weeks?.reduce((sum, week) => sum + week.count, 0) >= 50) {
    block('year', mobile => heading('一年潮汐', 'A year in waves', mobile, 'compass'))
    block('tide', mobile => tide(data.weeks, mobile), url+'?tab=overview')
  }
  block('sign-off', mobile => signOff(profile.name, mobile), 'art/avatar.jpg')

  mkdirSync(join(dir, 'assets'), {recursive:true})
  for (const [id, svg] of images) writeFileSync(join(dir, 'assets', id+'.svg'), await embedFont(svg))
  const readme = '<!-- Edit profile.json and run npm run build. See GUIDE.md. -->\n\n<p>\n  ' +
    blocks.join('\n  ') + '\n</p>\n'
  writeFileSync(join(dir,'README.md'), readme)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = path => JSON.parse(readFileSync(fromRoot(path),'utf8'))
  const config = read('profile.json')
  const owner = process.argv[2]
  const data = owner ? fetchProfile(owner) : existsSync(fromRoot('activity.json')) ? read('activity.json') : {}
  await build(config, data)
  if (owner) writeFileSync(fromRoot('activity.json'), JSON.stringify(data, null, 2) + '\n')
}
