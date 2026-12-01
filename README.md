# AI 日报 · dsh-ai-daily

A daily AI briefing reader for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness):
**AI 日报** in the left sidebar opens a native main-panel reader for a folder of briefing
pages, and ranks each day's stories against what you have actually been working on.

![AI 日报 panel](assets/screenshot-1.png)

## What it does

- **Browse by date** — reads `~/Desktop/AI日报/` (today's page plus `历史日报/`), parses the
  `brief-data` JSON embedded in each page, and never modifies the originals. When no folder is
  present the panel falls back to the bundled `seed.json` sample so the UI still works.
- **Read it like a feed** — search titles, summaries, `why` and sources; filter by story type;
  unread-only; per-date reading progress and read state kept in local storage; `j` / `k` to move,
  `Enter` to open the source, `m` to mark read, `/` to search, `Esc` to close overlays.
- **为你优先 (For you)** — the host scans the last 14 days of DSH main sessions (real user
  messages plus `web_search` / `web_fetch` queries), maps them to eight standing topics
  (multi-agent, agent platforms, self-evolution, docs, models & cost, adoption/FDE, case writing,
  embodied AI) and ranks today's stories by that. Matched cards explain why they ranked.
- **关注雷达 (Focus radar)** — shows the detected topics, recent projects and searches; boost or
  mute any topic by hand; preferences persist locally.
- **Immersion** — collapses the sidebar and narrows the column to 860px.
- **Theme-aware** — colors and borders come from DSH theme variables, so light and dark both fit.

![Focus radar](assets/screenshot-2.png)

## Install

From the [dsh-market](https://github.com/dsh-market/dsh-market) plugin, or from a terminal:

```powershell
dsh plugin --profile desktop add https://github.com/Agelei19/dsh-ai-daily
```

No `git`? Add the tarball instead:

```powershell
dsh plugin --profile desktop add https://github.com/Agelei19/dsh-ai-daily/releases/download/v1.2.1/dsh-ai-daily-1.2.1.tgz
```

Then refresh the page: **AI 日报** appears in the sidebar.

## Data source

By default the host reads `~/Desktop/AI日报` (`FALLBACK_SOURCE` in `index.js`). To point it
somewhere else, set `sourceDir` in the inserted layer of the profile's `cordis.patch.yml`:

```yaml
- insert:
    - id: dsh-ai-daily
      name: dsh-ai-daily
      config:
        sourceDir: 'D:/AI日报'
```

The folder is only read: nothing is written back and nothing leaves the machine.

## Sample data

`seed.json` ships six demo briefings (2026-11-25 → 2026-11-30) written only for this plugin:
generic industry-style entries with no real URLs, no personal notes and no third-party contacts.
It keeps the panel usable before you wire up your own folder; the panel labels it **内置存档 /
Bundled archive** and the rail shows a hint explaining that it is sample data. The reader also
shows a one-line notice above the lead whenever no folder is found, so it is always clear that the
content is a demo.

## Privacy

- The host reads your briefing files and, once per refresh, the last 14 days of session titles,
  your own prompts and your web search terms from the local DSH database. It never reads message
  bodies from other users, never uploads anything, and has no telemetry or third-party requests.
- The data channel is `/ai-daily` on the Host web server (`bootstrap` / `report` / `signals`).
  Every request goes through `ctx.connection.admit()`, so only the browser peer that holds the
  DSH session cookie can reach it; unauthenticated requests get `401`.
- Read state, ordering and topic preferences live in `localStorage` only.

## Structure

| Path | Role |
| --- | --- |
| `index.js` | Host half: `/ai-daily` JSON channel, briefing + focus-profile parsing, session/search signal scan |
| `client.js` | Client half: sidebar `panellist` entry and `main` panel, native React UI |
| `seed.json` | Demo briefings used when no local folder is found |
| `locale/`, `icon.svg`, `docs/DETAIL.md` | Display metadata |

## Development checks

```powershell
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:DSH_NODE_EXECUTABLE" --check index.js
& "$env:DSH_NODE_EXECUTABLE" --check client.js
```

## License

MIT © 2026 Agelei19

---

# 中文

在 DeepSeek Harness 左侧栏加入 **AI 日报** 入口，点开后直接在主面板按日期阅读每日 AI 简报，
并按你最近在做什么自动调整排序。

![AI 日报 面板](assets/screenshot-1.png)

## 功能

- **按日期浏览**：读取 `~/Desktop/AI日报/`（当天页面加 `历史日报/` 目录），解析页面内嵌的
  `brief-data`，只读不改原文件；没有文件夹时回退到内置的 `seed.json` 示例，面板照常可用。
- **像信息流一样读**：搜索标题、摘要、`why` 和来源；按类型筛选；只看未读；阅读进度和已读
  状态按日期保存在浏览器本地；`j` / `k` 移动，`Enter` 打开原文，`m` 标为已读，`/` 搜索，
  `Esc` 关闭浮层。
- **为你优先**：Host 端读取最近 14 天的 DSH 主会话（真实用户消息加 `web_search` /
  `web_fetch` 查询），映射到八类长期关注主题（多智能体、Agent 平台、自我进化、文档、
  模型与成本、落地 / FDE、案例表达、具身智能），据此给当日条目打分；“为你优先”里展示
  命中原因。
- **关注雷达**：查看识别出的主题、近期项目和搜索；可以手动置顶或忽略某个主题，偏好保存在
  本机。
- **沉浸阅读**：收起左侧栏，正文收窄到 860px。
- **主题一致**：颜色、边框全部使用 DSH 主题变量，浅色 / 深色自动适配。

## 安装

从市场安装，或在终端里：

```powershell
dsh plugin --profile desktop add https://github.com/Agelei19/dsh-ai-daily
```

没有 `git` 就用 Release 里的预构建包：

```powershell
dsh plugin --profile desktop add https://github.com/Agelei19/dsh-ai-daily/releases/download/v1.2.1/dsh-ai-daily-1.2.1.tgz
```

装好后刷新页面，左侧栏会出现 **AI 日报**。

## 数据来源

Host 端默认读 `~/Desktop/AI日报`；想换路径就在 profile 的 `cordis.patch.yml` 里给这一层加
`sourceDir`：

```yaml
- insert:
    - id: dsh-ai-daily
      name: dsh-ai-daily
      config:
        sourceDir: 'D:/AI日报'
```

插件只读这些文件，不回写、不上传。

## 示例数据

`seed.json` 内置六天的演示简报（2026-11-25 → 2026-11-30），内容是专为本插件编写的通用条目：
没有真实链接、没有个人备注、没有第三方联系人。接上自己的日报文件夹后即显示真实内容；面板上
会标出 **内置存档**，并在侧栏提示这是示例数据；找不到日报文件夹时，正文顶部也会显示一行提示，说明当前是示例内容。

## 隐私

- Host 端只读你的日报文件，以及每次刷新时读一次本机 DSH 数据库里最近 14 天的会话标题、
  你自己的提问和网页搜索词；不读其他人的消息内容，不上传任何数据，没有遥测和第三方请求。
- 数据通道是 Host web server 上的 `/ai-daily`（`bootstrap` / `report` / `signals`），每个请求
  都经过 `ctx.connection.admit()` 校验，只有持有 DSH 会话 cookie 的浏览器能访问，未登录返回
  `401`。
- 已读状态、排序方式和主题偏好只存在 `localStorage`。

## 开发检查

```powershell
$env:ELECTRON_RUN_AS_NODE = '1'
& "$env:DSH_NODE_EXECUTABLE" --check index.js
& "$env:DSH_NODE_EXECUTABLE" --check client.js
```

MIT License © 2026 Agelei19
