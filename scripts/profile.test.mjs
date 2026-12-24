import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from './build.mjs'
import { fetchProfile, selectProjects } from './github.mjs'
import { tide, weeklyCounts } from './tide.mjs'
import { dispatch } from './boat.mjs'
import { lines } from './print.mjs'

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

test('指定项目时保留顺序、双语和真实星标，不存在的项目报错', () => {
  const [project] = selectProjects(data, [{name:'last',description:'测试',english:'Test'}])
  assert.equal(project.stars, 5)
  assert.equal(project.description, '测试')
  assert.equal(project.english, 'Test')
  assert.throws(() => selectProjects(data, [{name:'absent'}]), /未找到/)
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

test('初次预览不编造统计，发布后只链接到仓库所有者和本地资源', () => {
  const config = JSON.parse(readFileSync('profile.json', 'utf8'))
  for (const input of [{}, data]) {
    const dir = mkdtempSync(join(tmpdir(), 'profile-check-'))
    build({...config, projects: []}, input, dir)
    const html = readFileSync(join(dir, 'README.md'), 'utf8')
    for (const [,file] of html.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
      assert.ok(existsSync(join(dir,file)), file)
      const svg = readFileSync(join(dir, file),'utf8')
      const image = svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/)
      if (file.startsWith('assets/cover')) {
        assert.ok(image && Buffer.from(image[1], 'base64').equals(readFileSync('art/cape.jpg')), file)
      }
      const markup = image ? svg.replace(image[1], '') : svg
      const invalid = markup.match(/NaN|Infinity|<script|<foreignObject|xlink:href="https?:/)
      assert.ok(!invalid, file + ' contains ' + invalid?.[0])
    }
    if (input.login) {
      assert.match(html, /github\.com\/example\/best/)
      assert.match(html, /&lt;HTML&gt; &amp; 中文/)
      assert.match(html, /12 次贡献/)
    } else {
      assert.doesNotMatch(html, /次贡献| stars|github\.com/)
    }
  }
})

test('帆船动画遵循减少动态效果偏好', () => {
  assert.match(dispatch({}, false), /@media\(prefers-reduced-motion:no-preference\)/)
})

test('手机上中文断行时标点跟随前一个字', () => {
  const rows = lines('晴空万里，猫在看海。', 'roman', 17, 72, 4)
  assert.ok(rows.length > 1)
  assert.equal(rows.join(''), '晴空万里，猫在看海。')
  assert.ok(rows.every(row => !/^[，。]/.test(row)))
})
