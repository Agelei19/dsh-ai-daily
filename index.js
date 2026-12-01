/**
 * AI 日报 Host half.
 *
 * Generates a fresh daily briefing every day by searching the web through the
 * Host `web` service, ranks the sources against the user's current focus
 * (derived from recent DSH sessions and web searches), caches the briefing on
 * disk, and serves everything to the Client panel over one Connection RPC
 * channel. No external folder and no manual import is involved.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const HERE = dirname(fileURLToPath(import.meta.url))
const CHANNEL = '/ai-daily'
const STATE_VERSION = 1
const DAY = 86_400_000
const HOUR = 3_600_000
const WORK_WINDOW_DAYS = 14
const MAX_SESSIONS = 24
const MAX_CHUNKS = 240
const MAX_SEARCHES = 24
const MAX_REPORTS = 30
const DEFAULT_MAX_ITEMS = 24
const DEFAULT_REFRESH_HOURS = 6
const MAX_QUERIES = 6
const SEARCH_TIMEOUT_MS = 20_000
const GENERATION_TIMEOUT_MS = 45_000
const TICK_MS = 30 * 60_000
const ACTIVITY_CACHE_MS = 30_000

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

/** The eight standing interests used as the scoring lexicon and the search seeds. */
const THEMES = [
  {
    id: 'agents',
    label: '多智能体 / 协作',
    en: 'Multi-agent systems',
    query: 'AI 智能体 多智能体 协作 编排',
    type: '行业',
    group: '二、编程与技术',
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
    query: 'AI Agent 平台 MCP 工具链 工作流',
    type: '行业',
    group: '二、编程与技术',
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
    query: 'AI Agent 长期记忆 自我进化 continual learning',
    type: '风向',
    group: '二、编程与技术',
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
    query: 'AI 文档 智能体 知识库 RAG',
    type: '风向',
    group: '二、编程与技术',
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
    query: '大模型 发布 开源 推理 成本',
    type: '重点',
    group: '一、重点新闻',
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
    query: 'AI 企业 落地 部署 案例',
    type: '落地',
    group: '三、落地与案例',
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
    query: 'AI 产品 发布 案例',
    type: '行业',
    group: '三、落地与案例',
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
    query: '具身智能 机器人 人形 量产',
    type: '具身',
    group: '四、具身智能',
    terms: [
      '具身', 'embodied', '机器人', 'robot', 'robotics', '人形', 'humanoid',
      '机械臂', '灵巧手', '关节', '伺服', '减速器', '传感器', '端侧', 'edge',
      '量产', '试产', '工厂', '制造', '硬件', '自动驾驶', '无人机', '四足',
    ],
  },
]

const GROUP_ORDER = ['一、重点新闻', '二、编程与技术', '三、落地与案例', '四、具身智能']

/** Generic searches that keep the briefing useful before any session signal exists. */
const BASE_QUERIES = ['AI 大模型 最新进展', '人工智能 行业 动态']

/** The one-line action the reader gets next to the lead, per leading theme. */
const ACTION_TIPS = {
  agents: { zh: '挑一个重复流程，交给多智能体跑一轮，记录谁在哪个环节省了时间。', en: 'Pick one repetitive flow, run it through a small agent team, and note where time was saved.' },
  platform: { zh: '把今天看到的一个工具接进现有工作流，哪怕只替换一个步骤。', en: 'Plug one tool from today into an existing workflow, even if it only replaces one step.' },
  evolution: { zh: '把一次成功的长任务复盘成可复用的 skill 或提示，观察下次的成本变化。', en: 'Turn one successful long task into a reusable skill or prompt, then watch the cost next time.' },
  document: { zh: '用文档 agent 产出一份真实材料，检查排版、引用和事实是否站得住。', en: 'Produce one real document with an agent and check formatting, citations and facts.' },
  model: { zh: '给当前任务换一个模型或推理档位，记录质量和成本的差别。', en: 'Swap the model or reasoning level on one task and record the quality and cost difference.' },
  landing: { zh: '找一个同行案例，写下它在你的场景里能落地的那一步和前置条件。', en: 'Pick one peer case and write the single step you could adopt, plus its prerequisites.' },
  cases: { zh: '拆一个今天的产品或案例，写出它解决的具体问题和取舍。', en: 'Take apart one product or case today: the problem it solves and what it trades away.' },
  embodied: { zh: '关注一条量产或供应链信号，判断它对成本和交付节奏的影响。', en: 'Track one mass-production or supply-chain signal and judge its effect on cost and delivery.' },
}
const DEFAULT_ACTION = {
  zh: '挑一条今天最相关的进展，用十分钟验证它能解决你手上的哪个问题。',
  en: 'Pick the most relevant update today and spend ten minutes checking which of your problems it solves.',
}

/** Default interests, used as a prior before the session signal arrives. */
const DEFAULT_PROFILE = [
  { label: '具身机器人与制造', detail: '真机、量产、供应链和端侧部署', themeId: 'embodied' },
  { label: '供应链运营', detail: 'AI 在供应链与运营中的实际落地', themeId: 'landing' },
  { label: 'Agent 执行与成本 / Harness 选择', detail: 'agent 执行、成本与 harness 对比', themeId: 'platform' },
  { label: '医疗与政务落地', detail: '医疗、政务等行业的 AI 落地案例', themeId: 'landing' },
  { label: 'AI 文档与内容制作', detail: '文档 agent、PPT 与内容生产', themeId: 'document' },
]

let activityCache = { at: 0, value: null }
let stateCache = { at: 0, value: null }
let generating = null

/** Required Host services. `sessionQuery` and `web` are optional because they are feature-gated. */
export const inject = ['connection', 'webServer']

/**
 * Register the AI日报 data channel and the daily refresh timer.
 * @param ctx - Host Cordis context.
 * @param config - bundle config: `refreshHours`, `maxItems`, `queries`.
 */
export function apply(ctx, config) {
  const handler = async (endpoint, payload) => {
    try {
      const settings = readSettings(config)
      if (endpoint === 'bootstrap') {
        return ok(await bootstrap(ctx, settings, payload))
      }
      if (endpoint === 'report') {
        return ok(await readReport(ctx, settings, payload))
      }
      if (endpoint === 'refresh') {
        return ok(await bootstrap(ctx, settings, { ...payload, force: true }))
      }
      if (endpoint === 'signals') {
        const activity = await loadActivity(ctx, Boolean(payload?.force))
        const state = await loadState(ctx)
        const focus = scoreSignals(activity, payload?.focus, state.reports)
        return ok({ focus, generatedAt: new Date().toISOString() })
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

  const tick = () => {
    void ensureTodayReport(ctx, readSettings(config), false).catch(() => {})
  }
  ctx.effect(() => {
    const timer = setInterval(tick, TICK_MS)
    return () => clearInterval(timer)
  }, 'ai-daily: daily refresh timer')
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

  const result = await handler(endpoint, payload)
  res.writeHead(200, HEADERS_JSON)
  res.end(JSON.stringify(result))
}

function ok(value) {
  return { ok: true, value }
}

function fail(code, message, details) {
  return { ok: false, error: { code, message, details } }
}

function readSettings(config) {
  const refreshHours = Number(config?.refreshHours)
  const maxItems = Number(config?.maxItems)
  return {
    refreshHours: Number.isFinite(refreshHours) && refreshHours >= 1 ? Math.min(48, refreshHours) : DEFAULT_REFRESH_HOURS,
    maxItems: Number.isFinite(maxItems) && maxItems >= 4 ? Math.min(40, Math.round(maxItems)) : DEFAULT_MAX_ITEMS,
    queries: Array.isArray(config?.queries)
      ? config.queries.filter(query => typeof query === 'string' && query.trim()).map(query => query.trim().slice(0, 120)).slice(0, 4)
      : [],
  }
}

function todayKey(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function weekdayLabel(dateKey, zh = true) {
  const parts = String(dateKey).split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ''
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  return (zh ? WEEKDAYS : WEEKDAYS_EN)[date.getDay()] ?? ''
}

function isFresh(report, refreshHours) {
  if (!report?.updatedAt) return false
  const stamp = Date.parse(report.updatedAt)
  if (!Number.isFinite(stamp)) return false
  return Date.now() - stamp < refreshHours * HOUR
}

function pluginDataDir() {
  const base = typeof process.env.DSH_PROFILE_DIR === 'string' && process.env.DSH_PROFILE_DIR.trim()
    ? process.env.DSH_PROFILE_DIR.trim()
    : join(homedir(), '.dsh')
  return join(base, 'ai-daily')
}

function statePath() {
  return join(pluginDataDir(), 'state.json')
}

async function loadState(ctx) {
  const now = Date.now()
  if (stateCache.value && now - stateCache.at < 2_000) return stateCache.value
  let raw = ''
  try {
    raw = await readFile(statePath(), 'utf8')
  } catch {
    // First run: an empty cache is a valid starting point.
  }
  let value = { version: STATE_VERSION, reports: [] }
  try {
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && Array.isArray(parsed.reports)) {
      value = {
        version: parsed.version ?? STATE_VERSION,
        reports: parsed.reports
          .filter(report => report && typeof report.date === 'string' && Array.isArray(report.items))
          .sort((a, b) => String(b.date).localeCompare(String(a.date)))
          .slice(0, MAX_REPORTS),
      }
    }
  } catch {
    // A corrupt cache is dropped rather than surfaced: the next run regenerates it.
  }
  stateCache = { at: now, value }
  return value
}

async function saveState(state) {
  const dir = pluginDataDir()
  await mkdir(dir, { recursive: true })
  const path = statePath()
  const temp = `${path}.${process.pid}.tmp`
  await writeFile(temp, JSON.stringify(state), 'utf8')
  await rename(temp, path)
  stateCache = { at: Date.now(), value: state }
}

async function loadDemoReports() {
  try {
    const raw = await readFile(join(HERE, 'seed.json'), 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed?.reports) ? parsed.reports : []
  } catch {
    return []
  }
}

async function bootstrap(ctx, settings, payload) {
  const force = Boolean(payload?.force)
  const state = await loadState(ctx)
  const activity = await loadActivity(ctx, force)

  // Regenerate before answering on an explicit refresh, otherwise warm the
  // cache in the background so the panel paints instantly.
  let pending = false
  if (force) {
    await ensureTodayReport(ctx, settings, true, activity).catch(() => {})
  } else if (needsRefresh(state, settings)) {
    pending = true
    void ensureTodayReport(ctx, settings, false, activity).catch(() => {})
  }

  const fresh = await loadState(ctx)
  const reports = fresh.reports
  const demo = reports.length ? [] : await loadDemoReports()
  const merged = mergeReports(reports, demo)
  const active = pickActive(merged, payload?.date)
  const focus = scoreSignals(activity, payload?.focus, merged)
  const live = merged.length > 0 && merged[0]?.source === 'auto'

  return {
    reports: merged.map(reportMeta),
    active,
    focus,
    demo: demo.length > 0,
    source: {
      mode: live ? 'auto' : 'demo',
      live,
      generating: Boolean(generating) || pending,
      engine: 'web',
      refreshHours: settings.refreshHours,
      updatedAt: fresh.reports[0]?.updatedAt ?? '',
      nextRefreshAt: nextRefreshAt(fresh.reports[0], settings),
      queryCount: state.reports[0]?.meta?.queries ?? 0,
    },
    generatedAt: new Date().toISOString(),
  }
}

async function readReport(ctx, settings, payload) {
  const state = await loadState(ctx)
  const demo = state.reports.length ? [] : await loadDemoReports()
  const merged = mergeReports(state.reports, demo)
  const active = pickActive(merged, payload?.date)
  if (!active) return fail('not_found', '还没有可用的日报')
  return {
    active,
    generating: Boolean(generating),
    source: {
      mode: active.source === 'auto' ? 'auto' : 'demo',
      live: active.source === 'auto',
      generating: Boolean(generating),
      refreshHours: settings.refreshHours,
      updatedAt: state.reports[0]?.updatedAt ?? '',
    },
  }
}

function nextRefreshAt(report, settings) {
  if (!report?.updatedAt) return ''
  const stamp = Date.parse(report.updatedAt)
  if (!Number.isFinite(stamp)) return ''
  return new Date(stamp + settings.refreshHours * HOUR).toISOString()
}

function needsRefresh(state, settings) {
  const today = todayKey()
  const report = state.reports.find(entry => entry.date === today)
  if (!report) return true
  return !isFresh(report, settings.refreshHours)
}

/** Generate today's report once; concurrent callers share the same promise. */
async function ensureTodayReport(ctx, settings, force, activityHint) {
  if (generating) return generating
  const date = todayKey()
  const state = await loadState(ctx)
  const existing = state.reports.find(report => report.date === date)
  if (!force && existing && isFresh(existing, settings.refreshHours)) return existing

  generating = (async () => {
    const activity = activityHint ?? await loadActivity(ctx, true)
    const focus = scoreSignals(activity, undefined, state.reports)
    try {
      const report = await generateReport(ctx, settings, focus, date)
      if (!report) return existing ?? null
      const next = {
        version: STATE_VERSION,
        reports: [report, ...state.reports.filter(entry => entry.date !== date)]
          .sort((a, b) => String(b.date).localeCompare(String(a.date)))
          .slice(0, MAX_REPORTS),
      }
      await saveState(next)
      return report
    } finally {
      generating = null
    }
  })()

  return generating
}

function mergeReports(live, demo) {
  // Real generated briefings always win: the bundled sample is only there to
  // give the panel something to read before the first generation lands.
  if (live.length) return live
  return demo.map(report => normalizeReport({ ...report, source: 'demo' }))
}

function normalizeReport(report) {
  const items = (report.items ?? []).map((item, index) => ({
    ...item,
    n: Number.isFinite(item.n) ? item.n : index + 1,
    id: item.id || `${report.date}:${item.n ?? index + 1}`,
  }))
  return {
    date: report.date,
    weekday: report.weekday || weekdayLabel(report.date, true),
    generated: report.generated || '',
    generatedAt: report.generatedAt || report.updatedAt || '',
    updatedAt: report.updatedAt || '',
    source: report.source === 'auto' ? 'auto' : 'demo',
    lead: report.lead || '',
    leadEn: report.leadEn || '',
    action: report.action || '',
    actionEn: report.actionEn || '',
    items,
    groups: collectGroups(items),
    meta: report.meta ?? null,
  }
}

function reportMeta(report) {
  return {
    date: report.date,
    weekday: report.weekday,
    generated: report.generated,
    updatedAt: report.updatedAt,
    lead: report.lead,
    action: report.action,
    groups: report.groups,
    count: report.items.length,
    types: countTypes(report.items),
    source: report.source,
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

function collectGroups(items) {
  const groups = []
  const seen = new Set()
  for (const item of items) {
    const name = item.group || '未分组'
    if (seen.has(name)) continue
    seen.add(name)
    groups.push(name)
  }
  return groups.sort((a, b) => {
    const left = GROUP_ORDER.indexOf(a)
    const right = GROUP_ORDER.indexOf(b)
    return (left < 0 ? 99 : left) - (right < 0 ? 99 : right)
  })
}

function countTypes(items) {
  const counts = {}
  for (const item of items) {
    const key = item.type || '其他'
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}

/**
 * Run the web searches and turn their sources into one briefing.
 * @returns a report, or null when the web service returns nothing usable.
 */
async function generateReport(ctx, settings, focus, date) {
  const queries = buildQueries(focus, settings)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GENERATION_TIMEOUT_MS)
  let sources = []
  let failed = 0
  try {
    const web = (typeof ctx.get === 'function' ? ctx.get('web') : undefined) ?? ctx.web
    if (!web || typeof web.search !== 'function') {
      throw new Error('Host 的 web 搜索服务不可用，无法自动生成日报。')
    }
    const results = await Promise.all(queries.map(async (entry) => {
      try {
        const result = await web.search({ query: entry.query, maxResults: 8 }, controller.signal)
        return { entry, result }
      } catch {
        failed += 1
        return { entry, result: null }
      }
    }))
    for (const { entry, result } of results) {
      for (const source of result?.sources ?? []) {
        if (!source || typeof source.url !== 'string' || !source.url) continue
        sources.push({ ...source, themeId: entry.themeId, rank: entry.rank })
      }
    }
  } finally {
    clearTimeout(timer)
  }

  const items = rankItems(sources, focus, date, settings.maxItems)
  if (!items.length) return null

  const topThemes = topThemeIds(focus, 3)
  const domains = new Set(items.map(item => item.source).filter(Boolean))
  const themeLabels = topThemes.map(id => THEMES.find(theme => theme.id === id)?.label).filter(Boolean)
  const themeLabelsEn = topThemes.map(id => THEMES.find(theme => theme.id === id)?.en).filter(Boolean)
  const leading = topThemes[0] ?? 'model'
  const tip = ACTION_TIPS[leading] ?? DEFAULT_ACTION

  const stamp = new Date()
  return normalizeReport({
    date,
    weekday: weekdayLabel(date, true),
    generated: `${date} ${String(stamp.getHours()).padStart(2, '0')}:${String(stamp.getMinutes()).padStart(2, '0')}`,
    generatedAt: stamp.toISOString(),
    updatedAt: stamp.toISOString(),
    source: 'auto',
    lead: themeLabels.length
      ? `今天自动聚合了 ${items.length} 条进展，来自 ${domains.size} 个来源，重点在${themeLabels.join('、')}方向上。`
      : `今天自动聚合了 ${items.length} 条进展，来自 ${domains.size} 个来源，覆盖 AI 前沿的多个方向。`,
    leadEn: themeLabelsEn.length
      ? `${items.length} updates from ${domains.size} sources today, led by ${themeLabelsEn.join(', ')}.`
      : `${items.length} updates from ${domains.size} sources today across the AI frontier.`,
    action: tip.zh,
    actionEn: tip.en,
    items,
    meta: {
      queries: queries.length,
      succeeded: queries.length - failed,
      failed,
      engine: 'web',
    },
  })
}

function buildQueries(focus, settings) {
  const ranked = topThemeIds(focus, 4).map(id => THEMES.find(theme => theme.id === id)).filter(Boolean)
  const entries = []
  const seen = new Set()
  const push = (query, themeId, rank) => {
    const key = query.toLowerCase()
    if (seen.has(key) || entries.length >= MAX_QUERIES) return
    seen.add(key)
    entries.push({ query, themeId, rank })
  }
  for (const theme of ranked) push(theme.query, theme.id, 0)
  for (const query of settings.queries) push(query, null, 1)
  for (const query of BASE_QUERIES) push(query, null, 2)
  for (const theme of THEMES) push(theme.query, theme.id, 3)
  return entries.slice(0, MAX_QUERIES)
}

function topThemeIds(focus, limit) {
  const themes = focus?.themes ?? []
  const active = themes.filter(theme => !theme.muted && theme.score > 0)
  const chosen = (active.length ? active : themes.filter(theme => !theme.muted)).slice(0, limit)
  return chosen.map(theme => theme.id)
}

function rankItems(sources, focus, date, maxItems) {
  const themeScore = new Map()
  for (const theme of focus?.themes ?? []) themeScore.set(theme.id, theme.score)
  const searchTerms = (focus?.searches ?? []).map(entry => String(entry.query ?? '').toLowerCase()).filter(Boolean)

  const scored = []
  const seen = new Set()
  for (const source of sources) {
    const url = typeof source.url === 'string' ? source.url.trim() : ''
    if (!/^https?:\/\//i.test(url)) continue
    const key = normalizeUrl(url)
    if (seen.has(key)) continue
    seen.add(key)

    const title = cleanText(source.title || source.snippet || url)
    if (!title) continue
    const summary = cleanText(source.snippet || source.summary || '')
    const theme = THEMES.find(candidate => candidate.id === source.themeId) ?? null
    const base = theme ? (themeScore.get(theme.id) ?? 0) / 100 : 0.2
    const text = `${title} ${summary}`.toLowerCase()
    const termHits = searchTerms.filter(term => term.length >= 2 && text.includes(term)).length
    const recency = recencyBonus(source.publishedAt)
    const score = (base * 55) + Math.min(20, termHits * 8) + Math.min(15, rankBonus(source.rank)) + recency
    scored.push({ source, title, summary, theme, score })
  }

  scored.sort((left, right) => right.score - left.score)
  const kept = scored.slice(0, Math.max(1, maxItems))
  kept.sort((left, right) => {
    const leftGroup = GROUP_ORDER.indexOf(left.theme?.group ?? '')
    const rightGroup = GROUP_ORDER.indexOf(right.theme?.group ?? '')
    const byGroup = (leftGroup < 0 ? 99 : leftGroup) - (rightGroup < 0 ? 99 : rightGroup)
    return byGroup || right.score - left.score
  })

  return kept.map((entry, index) => {
    const theme = entry.theme
    return {
      n: index + 1,
      id: `${date}:${index + 1}`,
      type: theme?.type ?? '行业',
      topic: theme?.label ?? '综合',
      title: entry.title,
      summary: entry.summary.slice(0, 320),
      why: '',
      source: domainOf(entry.source.url),
      time: formatPublished(entry.source.publishedAt),
      url: entry.source.url,
      group: theme?.group ?? '一、重点新闻',
      score: Math.max(1, Math.min(100, Math.round(entry.score))),
    }
  })
}

function rankBonus(rank) {
  if (rank === 0) return 15
  if (rank === 1) return 8
  if (rank === 2) return 4
  return 0
}

function recencyBonus(publishedAt) {
  const stamp = Date.parse(String(publishedAt ?? ''))
  if (!Number.isFinite(stamp)) return 0
  const age = Date.now() - stamp
  if (age < 0) return 10
  if (age < DAY) return 10
  if (age < 3 * DAY) return 6
  if (age < 7 * DAY) return 3
  return 0
}

function formatPublished(publishedAt) {
  const stamp = Date.parse(String(publishedAt ?? ''))
  const date = new Date(Number.isFinite(stamp) ? stamp : Date.now())
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url)
    return `${parsed.hostname.replace(/^www\./, '')}${parsed.pathname.replace(/\/$/, '')}`.toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'web'
  }
}

function cleanText(value) {
  return String(value ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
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
    message: 'sessionQuery 未启用，暂时按默认关注主题排序。',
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
    activityCache = { at: now, value: { ...empty, message: '读取最近会话失败，暂时按默认关注主题排序。' } }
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

function scoreSignals(activity, preferences, reports = []) {
  const mute = new Set(Array.isArray(preferences?.mute) ? preferences.mute : [])
  const boost = new Set(Array.isArray(preferences?.boost) ? preferences.boost : [])
  const chunks = activity?.chunks ?? []
  const profile = { focus: DEFAULT_PROFILE }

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
        matched.push(zhLabel(theme.id))
      }
      for (const search of (activity?.searches ?? []).slice(0, 12)) {
        const needle = search.query.toLowerCase()
        if (needle.length >= 2 && String(text).toLowerCase().includes(needle)) raw += 2.5
      }
      const id = `${report.date}:${item.n}`
      itemRaws.push({ id, raw, matched })
      maxItemRaw = Math.max(maxItemRaw, raw)
    }
  }

  for (const entry of itemRaws) {
    scores[entry.id] = maxItemRaw > 0 ? Math.round((entry.raw / maxItemRaw) * 100) : 0
    matches[entry.id] = entry.matched
  }

  const latest = reports?.[0]
  const priority = latest
    ? [...latest.items]
      .map(item => ({ n: item.n, score: scores[`${latest.date}:${item.n}`] ?? 0 }))
      .filter(item => item.score >= 30)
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

function zhLabel(themeId) {
  return THEMES.find(theme => theme.id === themeId)?.label ?? ''
}

export const __test = {
  THEMES,
  todayKey,
  weekdayLabel,
  buildQueries,
  generateReport,
  rankItems,
  scoreSignals,
  themeHits,
  mergeReports,
  normalizeReport,
  statePath,
  pluginDataDir,
}
