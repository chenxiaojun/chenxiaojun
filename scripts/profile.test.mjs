import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from './build.mjs'
import { fetchProfile, selectProjects } from './github.mjs'
import { tide, weeklyCounts } from './tide.mjs'
import { dispatch } from './boat.mjs'
import { letter } from './letters.mjs'
import { fromRoot } from './paths.mjs'
import { lines, measure } from './print.mjs'

const calendar = {
  totalContributions: 12,
  weeks: [
    { contributionDays: [{date:'2026-01-03', contributionCount:3}] },
    { contributionDays: [{date:'2026-01-04', contributionCount:4},{date:'2026-01-05', contributionCount:5}] }
  ]
}
const repo = (name, stars, day) => ({ name, stargazerCount: stars, pushedAt:'2026-01-'+day, description:'<HTML> & 中文' })
const data = fetchProfile('example', (login, cursor) => ({
  login,
  contributionsCollection: cursor ? undefined : {contributionCalendar: calendar},
  repositories: {
    nodes: cursor ? [repo('last', 5, 17), repo('best', 8, 15)] :
      [repo('example', 3, 20), {...repo('archived', 1, 21), isArchived: true}],
    pageInfo: {hasNextPage: !cursor, endCursor: 'next'}
  }
}))

test('分页统计公开自有项目，近期更新排除主页和归档仓库', () => {
  assert.equal(data.repositories, 4)
  assert.equal(data.stars, 17)
  assert.equal(data.latest, 'last')
  assert.equal(data.latestDate, '2026-01-17')
  assert.deepEqual(selectProjects(data, []).map(item => item.name), ['best','last'])
})

test('指定项目时保留顺序、双语和真实星标，缺失项目告警并跳过', t => {
  const [project] = selectProjects(data, [{name:'last',description:'测试',english:'Test'}])
  assert.equal(project.stars, 5)
  assert.equal(project.description, '测试')
  assert.equal(project.english, 'Test')
  const warn = t.mock.method(console, 'warn', () => {})
  const valid = selectProjects(data, [{name:'absent'}, {name:'best'}])
  assert.deepEqual(valid.map(repo => repo.name), ['best'])
  assert.match(warn.mock.calls[0].arguments[0], /Warning.*absent/)
})

test('核对周贡献与全年总数，零贡献也能画图', () => {
  assert.deepEqual(data.weeks.map(w => w.count), [3, 9])
  assert.throws(() => weeklyCounts({...calendar, totalContributions: 13}), /不完整/)
  const blank = tide(data.weeks.map(w => ({...w, count:0})), true)
  assert.doesNotMatch(blank, /NaN|Infinity|单周最高|活跃|<circle/)
})

test('并列峰值全部标注，活跃周数只计非零周', () => {
  const weeks = [0,1,1,0,1,0,1].map((count,i) => ({date:'2026-01-0'+(i+1), count}))
  const graph = tide(weeks, true)
  assert.match(graph, /4 次贡献 · 活跃 4 周/)
  assert.equal(graph.match(/<circle/g).length, 4)
})

test('初次预览不编造统计，发布后只链接到仓库所有者和本地资源', async () => {
  const config = JSON.parse(readFileSync(fromRoot('profile.json'), 'utf8'))
  for (const input of [{}, data]) {
    const dir = mkdtempSync(join(tmpdir(), 'profile-check-'))
    await build({...config, projects: []}, input, dir)
    const html = readFileSync(join(dir, 'README.md'), 'utf8')
    for (const [,file] of html.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
      assert.ok(existsSync(join(dir,file)), file)
      const svg = readFileSync(join(dir, file),'utf8')
      const image = svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/)
      if (file.startsWith('assets/cover')) {
        assert.ok(image && Buffer.from(image[1], 'base64').equals(readFileSync(fromRoot('art/cape.jpg'))), file)
      }
      assert.ok(svg.includes('rx="12" fill="#ffffff" stroke="#e5e7eb"'), file)
      if (svg.includes('class="zh"')) {
        const raw = svg.match(/data:font\/woff2;base64,([^"]+)/)?.[1]
        assert.ok(raw, file)
        const font = Buffer.from(raw, 'base64')
        assert.equal(font.toString('ascii', 0, 4), 'wOF2')
        assert.ok(font.length <= 35 * 1024, file)
      }
      const markup = svg.replace(/base64,[A-Za-z0-9+/=]+/g, 'base64,')
      const invalid = markup.match(/NaN|Infinity|<script|<foreignObject|xlink:href="https?:/)
      assert.ok(!invalid, file + ' contains ' + invalid?.[0])
    }
    if (input.login) {
      assert.match(html, /github\.com\/example\/best/)
      assert.match(html, /&lt;HTML&gt; &amp; 中文/)
      assert.doesNotMatch(html, /次贡献|assets\/tide|assets\/year/)
    } else {
      assert.doesNotMatch(html, /次贡献| stars|github\.com/)
    }
  }
})

test('帆船动画遵循减少动态效果偏好', () => {
  assert.match(dispatch(false), /@media\(prefers-reduced-motion:no-preference\)/)
})

test('手机上中文断行时标点跟随前一个字', () => {
  const rows = lines('晴空万里，猫在看海。', 'roman', 17, 72, 4)
  assert.ok(rows.length > 1)
  assert.equal(rows.join(''), '晴空万里，猫在看海。')
  assert.ok(rows.every(row => !/^[，。]/.test(row)))
})

test('中英文混排和长标识符按字宽折行，末行省略号不超宽', () => {
  for (const value of ['查询包裹 API 状态。'.repeat(10), 'DeliveryTracking'.repeat(20)]) {
    const rows = lines(value, 'roman', 15, 118)
    assert.equal(rows.length, 2)
    assert.ok(rows[1].endsWith('…'))
    assert.ok(rows.every(row => measure(row, 'roman', 15) <= 118))
  }
})

test('星标阈值覆盖 9 和 10，保留语言与箭头', () => {
  for (const mobile of [false,true]) {
    for (const stars of [0,1,9,10,11]) {
      const image=letter({name:'repo',language:'Ruby',stars},0,mobile)
      assert.equal(image.includes(stars+' stars'),stars>=10)
      assert.equal(image.includes('stroke="var(--red)"'),stars>=10)
      assert.match(image,/Ruby/)
      assert.match(image,/stroke-linecap="round" stroke-linejoin="round"/)
    }
  }
})
test('状态区固定展示方向和帆船，无推送日期和统计', () => {
  for (const mobile of [false,true]) {
    const image=dispatch(mobile)
    assert.match(image,/聚焦方向/)
    assert.match(image,/Focus/)
    assert.match(image,/CLI &amp; Scripts · Database · Indie Apps/)
    assert.doesNotMatch(image,/Latest push|上次推送|公开仓库|stars|2024/)
    assert.match(image,/class="boat"/)
  }
})
test('49 次隐藏年度区，50 次恢复罗盘，每个项目独立跳转并保留寄语', async () => {
  const config=JSON.parse(readFileSync(fromRoot('profile.json'),'utf8'))
  for (const total of [0,7,49,50,51]) {
    const dir=mkdtempSync(join(tmpdir(),'profile-threshold-'))
    await build({...config,projects:[]},{...data,weeks:[{date:'2026-01-01',count:total}]},dir)
    const html=readFileSync(join(dir,'README.md'),'utf8')
    assert.equal(html.includes('assets/tide.svg'),total>=50)
    assert.equal(html.includes('assets/year.svg'),total>=50)
    assert.equal(html.includes('次贡献'),total>=50)
    assert.doesNotMatch(html,/<a[^>]*><picture><source[^>]*dispatch/)
    for (const [index,name] of ['best','last'].entries()) {
      assert.ok(html.includes('<a href="https://github.com/example/'+name+'"><picture><source media="(max-width: 767px)" srcset="assets/work-'+(index+1)+'-small.svg">'))
    }
    assert.match(html,/愿你一路顺风，靠岸时有好消息。 Fair winds and good news at the next port. — Ricky/)
    if(total>=50)for(const suffix of ['','-small']) {
      const heading=readFileSync(join(dir,'assets/year'+suffix+'.svg'),'utf8')
      assert.match(heading,/data-ornament="compass"/)
      assert.doesNotMatch(heading,/M-86 3C/)
    }
  }
})
