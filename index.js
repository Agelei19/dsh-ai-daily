/**
 * AI 日报 Host half.
 *
 * Reads the HTML reports produced by the user's existing AI日报 pipeline,
 * derives a live focus profile from recent DSH sessions and web searches,
 * and serves both to the Client panel over one Connection RPC channel.
 */
import { readdir, readFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const HERE = dirname(fileURLToPath(import.meta.url))
const CHANNEL = '/ai-daily'
const FALLBACK_SOURCE = join(homedir(), 'Desktop', 'AI日报')
const REPORT_CACHE_MS = 5_000
const ACTIVITY_CACHE_MS = 30_000
const DAY = 86_400_000
const WORK_WINDOW_DAYS = 14
const MAX_SESSIONS = 24
const MAX_CHUNKS = 240
const MAX_SEARCHES = 24

/** Shared response headers: these endpoints are user data, never cacheable or sniffable. */
const HEADERS_JSON = Object.freeze({
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
})
const HEADERS_TEXT = Object.freeze({
  'content-type': 'text/plain; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
})

/** The eight standing interests from 关注画像.md, used as the scoring lexicon. */
const THEMES = [
  {
    id: 'agents',
    label: '多智能体 / 协作',
    en: 'Multi-agent systems',
    terms: [
      '多智能体', '智能体', 'multi-agent', 'multi agent', 'agent team', 'agent teams',
      '协作', '编排', 'orchestration', 'subagent', '子智能体', 'crew', 'autogen',
      'langgraph', 'a2a', 'agent-to-agent', 'swarm',
    ],
  },
  {
    id: 'platform',
    label: 'Agent 平台与工具链',
    en: 'Agent platforms & toolchains',
    terms: [
      'mcp', 'skills', 'skill', 'hooks', '工具调用', 'tool use', 'tool calling',
      'agent platform', 'agent 平台', '智能体平台', '工作流', 'workflow', 'claude code',
      'codex', 'cursor', 'harness', 'dsh', 'deepseek harness', '插件', 'plugin',
      'sandbox', '沙箱', '上下文工程', 'context engineering',
    ],
  },
  {
    id: 'evolution',
    label: '自我进化 / 长期记忆',
    en: 'Self-evolution & memory',
    terms: [
      '自我进化', 'self-improve', 'self improvement', '自进化', '长期记忆', 'memory',
      '记忆', '学习', '强化学习', 'rl', 'reflection', '反思', '经验', 'skill 自动',
      '自动沉淀', '自举', 'bootstrap', 'continual', '持续学习',
    ],
  },
  {
    id: 'document',
    label: '文档智能 / 内容制作',
    en: 'Document agents & content',
    terms: [
      '文档', 'document', 'ppt', '幻灯片', 'word', 'excel', '表格', 'pdf', 'office',
      '写作', '内容制作', '文章', '报告', '排版', 'knowledge base', '知识库',
      'rag', '检索增强', 'ocr', 'markdown',
    ],
  },
  {
    id: 'model',
    label: '模型 / 成本 / 推理',
    en: 'Models, cost & inference',
    terms: [
      '模型', 'model', '推理', 'inference', '训练', 'training', '成本', 'cost',
      '价格', 'token', '算力', 'gpu', '昇腾', 'nvidia', '英伟达', '量化',
      '蒸馏', 'distill', 'benchmark', '评测', '开源权重', 'open weight',
      'context window', '长上下文', 'latency', '延迟',
    ],
  },
  {
    id: 'landing',
    label: 'AI 落地 / FDE',
    en: 'AI adoption & FDE',
    terms: [
      '落地', 'fde', 'forward deployed', '企业', '行业', '客户', '交付', '部署',
      '咨询', '解决方案', 'solution', 'roi', '降本', '提效', '数智化', '数字化',
      '医疗', '政务', '制造', '供应链', '金融', '零售', '教育',
    ],
  },
  {
    id: 'cases',
    label: '案例 / 表达 / 产品',
    en: 'Cases, products & storytelling',
    terms: [
      '案例', 'case study', '产品', 'product', '发布', 'launch', '体验', '交互',
      'ui', 'ux', '设计', 'design', '增长', '商业化', '创业', 'startup',
      '访谈', '复盘', '故事', '表达', '写作',
    ],
  },
  {
    id: 'embodied',
    label: '具身智能 / 机器人',
    en: 'Embodied AI & robotics',
    terms: [
      '具身', 'embodied', '机器人', 'robot', 'robotics', '人形', 'humanoid',
      '机械臂', '灵巧手', '关节', '伺服', '减速器', '传感器', '端侧', 'edge',
      '量产', '试产', '工厂', '制造', '硬件', '自动驾驶', '无人机', '四足',
    ],
  },
]

const DEFAULT_PROFILE = [
  { label: '具身机器人与制造', detail: '真机、量产、供应链和端侧部署', themeId: 'embodied' },
  { label: '供应链运营', detail: 'AI 在供应链与运营中的实际落地', themeId: 'landing' },
  { label: 'Agent 执行与成本 / Harness 选择', detail: 'agent 执行、成本与 harness 对比', themeId: 'platform' },
  { label: '医疗与政务落地', detail: '医疗、政务等行业的 AI 落地案例', themeId: 'landing' },
  { label: 'AI 文档与内容制作', detail: '文档 agent、PPT 与内容生产', themeId: 'document' },
]

let reportCache = { key: '', at: 0, reports: [], live: false }
let activityCache = { at: 0, value: null }
let profileCache = { key: '', at: 0, value: null }

/** Required Host services. `sessionQuery` is optional because it is feature-gated. */
export const inject = ['connection', 'webServer']

/**
 * Register the AI日报 data channel.
 * @param ctx - Host Cordis context.
 * @param config - bundle config, primarily `sourceDir`.
 */
export function apply(ctx, config) {
  const handler = async (endpoint, payload, signal) => {
    try {
      if (endpoint === 'bootstrap') {
        const sourceDir = resolveSourceDir(config)
        const loaded = await loadReports(sourceDir, Boolean(payload?.force))
        const profile = await loadProfile(sourceDir)
        const activity = await loadActivity(ctx, Boolean(payload?.force))
        const focus = scoreSignals(profile, activity, payload?.focus, loaded.reports)
        const active = pickActive(loaded.reports, payload?.date)
        return ok({
          reports: loaded.reports.map(reportMeta),
          active,
          profile,
          focus,
          source: {
            dir: sourceDir,
            live: loaded.live,
            reportCount: loaded.reports.length,
          },
          generatedAt: new Date().toISOString(),
        })
      }

      if (endpoint === 'report') {
        const sourceDir = resolveSourceDir(config)
        const loaded = await loadReports(sourceDir, Boolean(payload?.force))
        const active = pickActive(loaded.reports, payload?.date)
        if (!active) return fail('not_found', '还没有可用的日报')
        return ok({ active, source: { dir: sourceDir, live: loaded.live } })
      }

      if (endpoint === 'signals') {
        const sourceDir = resolveSourceDir(config)
        const loaded = await loadReports(sourceDir, Boolean(payload?.force))
        const profile = await loadProfile(sourceDir)
        const activity = await loadActivity(ctx, Boolean(payload?.force))
        return ok({
          profile,
          focus: scoreSignals(profile, activity, payload?.focus, loaded.reports),
          generatedAt: new Date().toISOString(),
        })
      }

      return fail('not_found', `未知操作: ${endpoint}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      return fail('internal', message)
    }
  }

  const dispose = ctx.webServer.register({
    kind: 'prefix',
    path: CHANNEL,
    handler: (req, res) => serveHttp(ctx, handler, req, res),
  })
  ctx.effect(() => () => { void dispose() }, 'ai-daily: HTTP channel')
}

/**
 * Serve the panel's JSON endpoints over the Host web server. The route is
 * same-origin and requires the browser peer the Connection service admits,
 * so a page that already holds the DSH cookie can read its own briefings.
 */
async function serveHttp(ctx, handler, req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { ...HEADERS_TEXT, allow: 'POST' })
    res.end('method not allowed')
    return
  }

  let admission
  try {
    admission = ctx.connection.admit(req)
  } catch {
    admission = { rejection: 403 }
  }
  if ('rejection' in admission) {
    res.writeHead(admission.rejection, HEADERS_TEXT)
    res.end(admission.rejection === 401 ? 'unauthorized' : 'forbidden')
    return
  }

  let endpoint = ''
  try {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
    endpoint = decodeURIComponent(pathname.slice(CHANNEL.length).replace(/^\/+/, ''))
  } catch {
    endpoint = ''
  }

  let payload = {}
  try {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > 1_000_000) {
        res.writeHead(413, HEADERS_TEXT)
        res.end('payload too large')
        return
      }
      chunks.push(Buffer.from(chunk))
    }
    const text = Buffer.concat(chunks).toString('utf8').trim()
    if (text) payload = JSON.parse(text)
  } catch {
    res.writeHead(400, HEADERS_JSON)
    res.end(JSON.stringify(fail('bad_request', '请求内容不是合法 JSON')))
    return
  }

  const result = await handler(endpoint, payload, undefined, admission.peer)
  res.writeHead(200, HEADERS_JSON)
  res.end(JSON.stringify(result))
}

function ok(value) {
  return { ok: true, value }
}

function fail(code, message, details) {
  return { ok: false, error: { code, message, details } }
}

function resolveSourceDir(config) {
  const configured = typeof config?.sourceDir === 'string' ? config.sourceDir.trim() : ''
  if (!configured) return FALLBACK_SOURCE
  if (configured.startsWith('~/')) return join(homedir(), configured.slice(2))
  return resolve(configured)
}

async function loadReports(sourceDir, force) {
  const now = Date.now()
  if (!force && reportCache.key === sourceDir && now - reportCache.at < REPORT_CACHE_MS) {
    return reportCache
  }

  const reports = []
  const files = []
  for (const [dir, priority] of [[sourceDir, 0], [join(sourceDir, '历史日报'), 1]]) {
    let names
    try {
      names = await readdir(dir)
    } catch {
      continue
    }
    for (const name of names) {
      if (!/\.html?$/i.test(name)) continue
      files.push({ path: join(dir, name), name, priority })
    }
  }

  for (const file of files) {
    try {
      const html = await readFile(file.path, 'utf8')
      const data = parseReportHtml(html)
      if (!data) continue
      data.date = typeof data.date === 'string' && data.date ? data.date : file.name.replace(/\.html?$/i, '')
      data.items = Array.isArray(data.items) ? data.items : []
      reports.push(data)
    } catch {
      // A malformed report should not hide the rest of the archive.
    }
  }

  let live = reports.length > 0
  let result = reports
  if (!live) {
    result = await loadSeed()
    live = false
  }

  // Today's file in the root wins over a same-date archived copy.
  const byDate = new Map()
  for (const report of result) {
    if (!report.date) continue
    const existing = byDate.get(report.date)
    if (!existing || (report.items?.length ?? 0) > (existing.items?.length ?? 0)) byDate.set(report.date, report)
  }

  const normalized = [...byDate.values()]
    .map(withMeta)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))

  reportCache = { key: sourceDir, at: now, reports: normalized, live }
  return reportCache
}

async function loadSeed() {
  try {
    const raw = await readFile(join(HERE, 'seed.json'), 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed?.reports) ? parsed.reports : []
  } catch {
    return []
  }
}

function parseReportHtml(html) {
  const match = /<script[^>]*id=["']brief-data["'][^>]*>([\s\S]*?)<\/script>/i.exec(html)
  if (!match) return null
  const text = match[1].trim().replace(/<\\\//g, '</')
  return JSON.parse(text)
}

function withMeta(report) {
  const items = report.items ?? []
  const groups = []
  const seen = new Set()
  for (const item of items) {
    const name = item.group || '未分组'
    if (seen.has(name)) continue
    seen.add(name)
    groups.push(name)
  }
  return {
    date: report.date,
    weekday: report.weekday || '',
    generated: report.generated || '',
    lead: report.lead || '',
    action: report.action || '',
    items,
    groups,
  }
}

function reportMeta(report) {
  return {
    date: report.date,
    weekday: report.weekday,
    generated: report.generated,
    lead: report.lead,
    action: report.action,
    groups: report.groups,
    count: report.items.length,
    types: countTypes(report.items),
  }
}

function pickActive(reports, date) {
  if (!reports.length) return null
  if (typeof date === 'string') {
    const found = reports.find(report => report.date === date)
    if (found) return found
  }
  return reports[0]
}

function countTypes(items) {
  const counts = {}
  for (const item of items) {
    const key = item.type || '其他'
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}

async function loadProfile(sourceDir) {
  const key = join(sourceDir, '工具', '关注画像.md')
  const now = Date.now()
  if (profileCache.key === key && now - profileCache.at < 60_000) return profileCache.value

  let markdown = ''
  try {
    markdown = await readFile(key, 'utf8')
  } catch {
    // The archive can exist without the profile tooling; the default profile still works.
  }

  const updatedAt = /自动更新[，,]\s*(\d{4}-\d{2}-\d{2})/.exec(markdown)?.[1] ?? ''
  const block = /\*\*近期关注[^\n]*\*\*\s*\n([\s\S]*?)(?=\n##\s|\n#\s|$)/.exec(markdown)?.[1] ?? ''
  const bullets = block
    .split('\n')
    .map(line => line.trim())
    .filter(line => /^[-*]\s+/.test(line))
    .map(line => line.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean)

  const focus = bullets.map((line) => {
    const cut = line.search(/[：:]/)
    const label = (cut >= 0 ? line.slice(0, cut) : line).trim()
    const detail = cut >= 0 ? line.slice(cut + 1).trim() : ''
    return { label, detail, themeId: bestThemeFor(`${label} ${detail}`)?.id ?? null }
  })

  const value = {
    focus: focus.length ? focus : DEFAULT_PROFILE,
    updatedAt,
    path: key,
    available: focus.length > 0,
  }
  profileCache = { key, at: now, value }
  return value
}

function bestThemeFor(text) {
  let best = null
  let bestHits = 0
  for (const theme of THEMES) {
    const hits = themeHits(text, theme)
    if (hits > bestHits) {
      best = theme
      bestHits = hits
    }
  }
  return best
}

async function loadActivity(ctx, force) {
  const now = Date.now()
  if (!force && activityCache.value && now - activityCache.at < ACTIVITY_CACHE_MS) {
    return activityCache.value
  }

  const empty = {
    available: false,
    sessions: 0,
    works: [],
    searches: [],
    chunks: [],
    message: 'sessionQuery 未启用，暂时只能按关注画像排序。',
  }

  const query = typeof ctx.get === 'function' ? ctx.get('sessionQuery') : undefined
  if (!query || typeof query.listSessions !== 'function') {
    activityCache = { at: now, value: empty }
    return empty
  }

  let records = []
  try {
    records = await query.listSessions()
  } catch {
    activityCache = { at: now, value: { ...empty, message: '读取最近会话失败，暂时按关注画像排序。' } }
    return activityCache.value
  }

  const cutoff = now - WORK_WINDOW_DAYS * DAY
  const candidates = []
  for (const record of records) {
    if (record?.header?.parentSession || record?.header?.origin === 'subagent') continue
    let title = ''
    let updatedAt = 0
    try {
      const snapshot = await query.readTitle(record.header.id)
      title = snapshot?.title ?? ''
      updatedAt = toTime(snapshot?.updatedAt)
    } catch {
      // A missing title falls back to the directory name.
    }
    let latest = Math.max(toTime(record.header.createdAt), updatedAt)
    // A resumed Session keeps its original createdAt, and older logs may have
    // no title snapshot. The last event time is the honest activity signal.
    if (latest < cutoff && typeof query.listEvents === 'function') {
      try {
        const events = await query.listEvents(record.header.id)
        for (const event of events) latest = Math.max(latest, toTime(event?.time))
      } catch {
        // Keep the timestamps already known.
      }
    }
    if (latest < cutoff) continue
    candidates.push({ record, title, time: latest })
  }
  const recent = candidates
    .sort((left, right) => right.time - left.time)
    .slice(0, MAX_SESSIONS)

  const works = []
  const chunks = []
  const searches = []
  const searchSeen = new Set()

  for (const candidate of recent) {
    const { record, title, time } = candidate
    const header = record.header
    const id = header.id

    let events = []
    try {
      const loaded = await query.readSession(id)
      events = Array.isArray(loaded?.events) ? loaded.events : []
    } catch {
      events = []
    }

    const work = {
      id,
      title: title || (header.cwd ? basename(header.cwd) : '未命名会话'),
      cwd: header.cwd || '',
      time,
      prompts: 0,
      searches: 0,
    }

    // Old prompts establish the project; late tool calls establish the searches.
    for (const event of events) {
      const data = event?.data
      if (!data) continue

      if (event.type === 'user/message' && data.source?.kind === 'user') {
        const text = blocksText(data.content)
        if (!text) continue
        work.prompts += 1
        if (chunks.length < MAX_CHUNKS) {
          chunks.push({ kind: 'prompt', text: text.slice(0, 2400), sessionId: id, title: work.title, time: event.time })
        }
        continue
      }

      if (event.type === 'tool/call' && typeof data.name === 'string') {
        if (!/(^|[-_.])web_(search|fetch)([-_.]|$)/i.test(data.name)) continue
        let args = null
        try {
          args = typeof data.arguments === 'string' ? JSON.parse(data.arguments) : data.arguments
        } catch {
          args = null
        }
        if (!args || typeof args !== 'object') continue
        const queries = Array.isArray(args.queries)
          ? args.queries
          : [args.query, args.q].filter(value => typeof value === 'string' && value.trim())
        for (const raw of queries) {
          if (typeof raw !== 'string') continue
          const queryText = raw.trim().slice(0, 160)
          if (!queryText) continue
          work.searches += 1
          const key = queryText.toLowerCase()
          if (searchSeen.has(key)) continue
          searchSeen.add(key)
          if (searches.length < MAX_SEARCHES) {
            searches.push({ query: queryText, sessionId: id, title: work.title, time: event.time })
            chunks.push({ kind: 'search', text: queryText, sessionId: id, title: work.title, time: event.time })
          }
        }
      }
    }

    if (work.prompts > 0 || work.searches > 0 || title) works.push(work)
  }

  const value = {
    available: true,
    sessions: recent.length,
    works: works.slice(0, 8),
    searches,
    chunks,
    message: '',
  }
  activityCache = { at: now, value }
  return value
}

function blocksText(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
  }
  return parts.join('\n').trim()
}

function toTime(value) {
  if (typeof value === 'number') return value
  const parsed = Date.parse(String(value ?? ''))
  return Number.isFinite(parsed) ? parsed : 0
}

function themeHits(text, theme) {
  if (!text) return 0
  const lower = String(text).toLowerCase()
  let hits = 0
  for (const term of theme.terms) {
    if (!term) continue
    const needle = term.toLowerCase()
    if (!needle) continue
    if (/^[a-z0-9][a-z0-9 .+#/-]*$/i.test(term) && term.length <= 5) {
      const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const matches = lower.match(new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'g'))
      if (matches) hits += Math.min(4, matches.length)
    } else {
      let index = lower.indexOf(needle)
      let count = 0
      while (index >= 0 && count < 4) {
        count += 1
        index = lower.indexOf(needle, index + needle.length)
      }
      hits += count
    }
  }
  return hits
}

function scoreSignals(profile, activity, preferences, reports = reportCache.reports ?? []) {
  const mute = new Set(Array.isArray(preferences?.mute) ? preferences.mute : [])
  const boost = new Set(Array.isArray(preferences?.boost) ? preferences.boost : [])
  const chunks = activity?.chunks ?? []

  const rawThemes = THEMES.map((theme) => {
    let raw = 0
    if (!mute.has(theme.id)) {
      for (const chunk of chunks) {
        raw += Math.min(6, themeHits(chunk.text, theme))
      }
      const rank = profile.focus.findIndex(item => item.themeId === theme.id)
      if (rank >= 0) raw += Math.max(4, 18 - rank * 2)
    }
    return { theme, raw }
  })

  const maxRaw = Math.max(1, ...rawThemes.map(item => item.raw))
  const themes = rawThemes.map(({ theme, raw }) => {
    let score = raw > 0 ? Math.round((raw / maxRaw) * 100) : 0
    if (boost.has(theme.id) && !mute.has(theme.id)) score = Math.min(100, score + 25)
    return {
      id: theme.id,
      label: theme.label,
      en: theme.en,
      score,
      muted: mute.has(theme.id),
      boosted: boost.has(theme.id),
      sources: profile.focus.filter(item => item.themeId === theme.id).map(item => item.label),
    }
  }).sort((a, b) => b.score - a.score)

  const activeThemes = themes.filter(theme => theme.score > 0 && !theme.muted)
  const scores = {}
  const matches = {}
  let maxItemRaw = 0
  const itemRaws = []

  // Item scoring uses the same lexicon, weighted by how much each theme
  // currently matters, plus direct overlap with recent search strings.
  const pending = []
  for (const report of reports ?? []) {
    for (const item of report.items ?? []) {
      const text = [item.title, item.summary, item.why, item.topic, item.group, item.source].join(' ')
      let raw = 0
      const matched = []
      for (const theme of activeThemes) {
        const definition = THEMES.find(candidate => candidate.id === theme.id)
        if (!definition) continue
        const hits = themeHits(text, definition)
        if (!hits) continue
        raw += Math.min(3, hits) * (0.5 + theme.score / 100)
        matched.push(theme.label)
      }
      for (const search of (activity?.searches ?? []).slice(0, 12)) {
        const needle = search.query.toLowerCase()
        if (needle.length >= 2 && String(text).toLowerCase().includes(needle)) raw += 2.5
      }
      const id = `${report.date}:${item.n}`
      pending.push({ id, raw, matched })
      maxItemRaw = Math.max(maxItemRaw, raw)
    }
  }

  for (const entry of pending) {
    scores[entry.id] = maxItemRaw > 0 ? Math.round((entry.raw / maxItemRaw) * 100) : 0
    matches[entry.id] = entry.matched
    itemRaws.push(entry)
  }

  const latest = reports?.[0]
  const priority = latest
    ? [...latest.items]
      .map(item => ({ n: item.n, score: scores[`${latest.date}:${item.n}`] ?? 0 }))
      .filter(item => item.score >= 40)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(item => item.n)
    : []

  const top = activeThemes.slice(0, 3).map(theme => theme.label)
  const headline = activity?.available
    ? `已结合近 ${WORK_WINDOW_DAYS} 天的 ${activity.works.length} 个工作会话和 ${activity.searches.length} 次搜索，为你调整今日排序。`
    : 'sessionQuery 未启用，当前按关注画像为你排序。'
  const narrative = top.length
    ? `今天的注意力集中在 ${top.join('、')}${top.length >= 3 ? ' 等方向' : ''}。`
    : '暂时没有足够的近期工作信号，先按关注画像浏览。'

  return {
    available: Boolean(activity?.available),
    themes,
    activeThemes: activeThemes.map(theme => theme.id),
    scores,
    matches,
    priority,
    headline,
    narrative,
    stats: {
      sessions: activity?.works?.length ?? 0,
      searches: activity?.searches?.length ?? 0,
      days: WORK_WINDOW_DAYS,
    },
    works: (activity?.works ?? []).map(work => ({
      id: work.id,
      title: work.title,
      cwd: work.cwd,
      time: work.time,
      prompts: work.prompts,
      searches: work.searches,
    })),
    searches: (activity?.searches ?? []).slice(0, 16).map(search => ({
      query: search.query,
      title: search.title,
      time: search.time,
    })),
    updatedAt: new Date().toISOString(),
  }
}

export const __test = {
  parseReportHtml,
  withMeta,
  themeHits,
  scoreSignals,
  loadProfile,
  loadReports,
  THEMES,
}
