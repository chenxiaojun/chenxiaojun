import { execFileSync } from 'node:child_process'
import { weeklyCounts } from './tide.mjs'

// The workflow uses the runner's GitHub CLI. Never send a local secret to the renderer.
const query = `query($login:String!, $cursor:String, $firstPage:Boolean!) {
  user(login:$login) {
    login
    repositories(first:100, after:$cursor, privacy:PUBLIC, ownerAffiliations:[OWNER], isFork:false) {
      nodes { name description stargazerCount primaryLanguage { name } pushedAt isArchived }
      pageInfo { hasNextPage endCursor }
    }
    contributionsCollection @include(if:$firstPage) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`

function queryGitHub(login, cursor) {
  const args = ['api', 'graphql', '-f', 'query=' + query, '-f', 'login=' + login,
    '-F', 'firstPage=' + !cursor]
  if (cursor) args.push('-f', 'cursor=' + cursor)
  const token = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  const env = token ? {...process.env, GH_TOKEN: token} : process.env
  const response = JSON.parse(execFileSync('gh', args, {encoding: 'utf8', env}))
  if (response.errors) throw new Error(response.errors[0].message)
  return response.data.user
}

export function fetchProfile(owner, request = queryGitHub) {
  let cursor, login, weeks
  const repos = []
  do {
    const page = request(owner, cursor)
    if (!cursor) {
      login = page.login
      weeks = weeklyCounts(page.contributionsCollection.contributionCalendar)
    }
    repos.push(...page.repositories.nodes)
    const info = page.repositories.pageInfo
    cursor = info.hasNextPage ? info.endCursor : null
  } while (cursor)
  const recent = repos.filter(r => !r.isArchived && r.name.toLowerCase() !== login.toLowerCase())
    .sort((a,b) => (b.pushedAt || '').localeCompare(a.pushedAt || ''))
  const projects = recent
    .map(r => ({ name: r.name, description: r.description || '', language: r.primaryLanguage?.name || '', stars: r.stargazerCount }))
  return {
    login,
    weeks,
    repositories: repos.length,
    stars: repos.reduce((sum,r) => sum + r.stargazerCount, 0),
    latest: projects[0]?.name,
    latestDate: recent[0]?.pushedAt?.slice(0,10),
    projects
  }
}

export function selectProjects(data, choices) {
  const all = data.projects || []
  if (!choices.length) return [...all].sort((a,b) => b.stars - a.stars).slice(0, 5)
  return choices.flatMap(choice => {
    const found = all.find(item => item.name === choice.name)
    if (!found) {
      console.warn('Warning: 跳过不可用的公开项目 ' + choice.name)
      return []
    }
    return {...found, description: choice.description ?? found.description, english: choice.english}
  })
}
