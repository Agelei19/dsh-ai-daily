/**
 * AI 日报 Client half: the sidebar entry and the full main-panel reader.
 * Plain prebuilt browser module — no Harness client package imports.
 */
window.__ModuleLoader__.load({
  id: 'dsh-ai-daily',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } = React
    const h = React.createElement

    const NS = 'ai-daily'
    const CHANNEL = '/ai-daily'
    const PANEL_ID = 'ai-daily'
    const REQUEST_TIMEOUT_MS = 20000

    const DICT = {
      zh: {
        panelName: 'AI 日报',
        panelHint: '浏览每日 AI 日报',
        brand: 'AI 日报',
        tagline: '为你而读',
        search: '搜索标题、摘要、来源',
        all: '全部',
        unreadOnly: '只看未读',
        focusSort: '关注优先',
        editorialSort: '编辑顺序',
        compact: '紧凑',
        comfortable: '舒适',
        readingMode: '沉浸阅读',
        refresh: '刷新',
        refreshing: '刷新中',
        focus: '关注雷达',
        focusSub: '根据近期工作与搜索自动调整',
        close: '关闭',
        boost: '置顶',
        boosted: '已置顶',
        mute: '忽略',
        muted: '已忽略',
        resetFocus: '恢复自动',
        rescan: '重新扫描现在',
        reading: '扫描中',
        read: '标记已读',
        readDone: '已读',
        markUnread: '标为未读',
        readOriginal: '读原文',
        discuss: '看讨论',
        why: '为什么值得看',
        priority: '为你优先',
        prioritySub: '与你近期工作最相关的几条',
        todayFocus: '今日关注',
        sessions: '个工作会话',
        searches: '次搜索',
        days: '天窗口',
        work: '最近在做',
        searching: '最近在搜',
        noSignals: '还没有足够的近期信号。打开一个会话、做几次搜索，再回来看看。',
        noSignalsHint: '也可以直接置顶下面任意主题，排序会立即重算。',
        source: '来源',
        generated: '生成于',
        items: '条',
        archive: '往期日报',
        readProgress: '已读',
        empty: '没有匹配的条目',
        emptyHint: '换个关键词，或关闭筛选。',
        clear: '清除筛选',
        error: '日报数据加载失败',
        retry: '重试',
        requestFailed: '日报数据请求失败',
        loading: '正在整理今日日报',
        loadHint: '读取报告，并匹配你最近的工作与搜索…',
        focusThemes: '关注主题',
        focusHint: '置顶会提高相关条目的排序权重，忽略会把它从本次排序中移除。',
        todayBrief: '今日导语',
        todayAction: '今日行动',
        score: '关注度',
        matched: '命中',
        gFocus: '当天真正发生的事',
        gCode: '编程、工具链与行业风向',
        gBeyond: 'AI 在行业里的真实应用',
        gEmbodied: '真机、量产与端侧',
        gOther: '其他值得一看',
        other: '其他',
        previous: '上一篇',
        next: '下一篇',
        keyboard: 'j / k 移动 · Enter 打开 · m 标为已读 · / 搜索',
        noReport: '这个日期还没有日报',
        noReportHint: '选择左侧其他日期继续浏览。',
        sourceLive: '自动生成',
        sourceSeed: '示例数据',
        sourceNote: '每天自动生成并更新',
        updating: '生成中',
        updated: '已更新今日日报',
        openSheet: '调整关注',
        readCount: '已读',
        allRead: '今天的日报读完了',
        today: '今天',
        yesterday: '昨天',
        theme: '主题',
        signalStats: '信号',
        scanHint: '只读取最近 14 天的会话标题、你的提问和网页搜索词；不上传任何内容。',
        scanHeadline: '已结合近 {days} 天的 {sessions} 个工作会话和 {searches} 次搜索，为你调整今日排序。',
        scanNarrative: '今天的注意力集中在 {themes} 等方向。',
        seedHint: '当前显示内置示例数据，自动生成完成后会换成今天的真实日报。',
        sampleNotice: '还没有生成今天的日报，先显示内置示例数据；插件每天会自动生成，点右上角刷新可立即生成。',
        timeout: '请求超时，请稍后再试。',
        typeAll: '全部类型',
        filterType: '类型',
        sort: '排序',
        more: '更多',
      },
      en: {
        panelName: 'AI Daily',
        panelHint: 'Browse the daily AI briefing',
        brand: 'AI Daily',
        tagline: 'Curated for you',
        search: 'Search titles, summaries, sources',
        all: 'All',
        unreadOnly: 'Unread only',
        focusSort: 'Focus first',
        editorialSort: 'Editorial order',
        compact: 'Compact',
        comfortable: 'Comfortable',
        readingMode: 'Reading view',
        refresh: 'Refresh',
        refreshing: 'Refreshing',
        focus: 'Focus radar',
        focusSub: 'Adjusted from your recent work and searches',
        close: 'Close',
        boost: 'Boost',
        boosted: 'Boosted',
        mute: 'Mute',
        muted: 'Muted',
        resetFocus: 'Reset to auto',
        rescan: 'Rescan now',
        reading: 'Scanning',
        read: 'Mark read',
        readDone: 'Read',
        markUnread: 'Mark unread',
        readOriginal: 'Read original',
        discuss: 'Discussion',
        why: 'Why it matters',
        priority: 'For you first',
        prioritySub: 'The items closest to your recent work',
        todayFocus: 'Today’s focus',
        sessions: 'work sessions',
        searches: 'searches',
        days: 'day window',
        work: 'Recently working on',
        searching: 'Recently searching',
        noSignals: 'Not enough recent signal yet. Open a session, run a few searches, then come back.',
        noSignalsHint: 'You can also boost any topic below to re-rank immediately.',
        source: 'Source',
        generated: 'Generated',
        items: 'items',
        archive: 'Archive',
        readProgress: 'Read',
        empty: 'Nothing matches',
        emptyHint: 'Try another keyword, or clear the filters.',
        clear: 'Clear filters',
        error: 'Could not load the briefing',
        retry: 'Retry',
        requestFailed: 'The briefing request failed',
        loading: 'Preparing today’s briefing',
        loadHint: 'Reading reports and matching your recent work and searches…',
        focusThemes: 'Focus topics',
        focusHint: 'Boosting raises matching items; muting removes a topic from this ranking.',
        todayBrief: 'Today’s brief',
        todayAction: 'Suggested action',
        score: 'Focus',
        matched: 'Matched',
        gFocus: 'What actually happened today',
        gCode: 'Engineering, toolchains and signals',
        gBeyond: 'AI applied in the real economy',
        gEmbodied: 'Real machines, production and edge',
        gOther: 'Also worth a look',
        other: 'Other',
        previous: 'Previous',
        next: 'Next',
        keyboard: 'j / k move · Enter open · m mark read · / search',
        noReport: 'No briefing for this date yet',
        noReportHint: 'Pick another date on the left.',
        sourceLive: 'Auto-generated',
        sourceSeed: 'Sample data',
        sourceNote: 'Generated fresh every day and refreshed during the day',
        updating: 'Generating',
        updated: 'Today’s briefing is updated',
        openSheet: 'Tune focus',
        readCount: 'read',
        allRead: 'You are through today’s briefing',
        today: 'Today',
        yesterday: 'Yesterday',
        theme: 'Topic',
        signalStats: 'Signal',
        scanHint: 'Reads only titles, your prompts and search terms from the last 14 days of sessions; nothing is uploaded.',
        scanHeadline: 'Ranked from {sessions} work sessions and {searches} searches across the last {days} days.',
        scanNarrative: 'Today’s attention leans toward {themes}.',
        seedHint: 'Showing bundled sample data until the first automatic briefing is ready.',
        sampleNotice: 'Today’s briefing is not generated yet, so bundled sample data is shown. The plugin generates one every day; press Refresh to generate it now.',
        timeout: 'The request timed out. Try again.',
        typeAll: 'All types',
        filterType: 'Type',
        sort: 'Sort',
        more: 'More',
      },
    }

    const CSS = `
.ad-root {
  --ad-radius: 10px;
  --ad-radius-sm: 8px;
  --ad-rail: 264px;
  --ad-gap: 14px;
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
.ad-root *, .ad-root *::before, .ad-root *::after { box-sizing: border-box; }
.ad-root button, .ad-root input, .ad-root select { font: inherit; color: inherit; }
.ad-root a { color: inherit; }
.ad-root :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }

.ad-rail {
  width: var(--ad-rail);
  flex: 0 0 var(--ad-rail);
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: calc(var(--dsh-frame-top-clearance, 0px) + 14px) 12px 18px;
  border-right: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  scrollbar-width: thin;
}
.ad-root.ad-readmode .ad-rail { display: none; }
.ad-root.ad-readmode .ad-body { max-width: 860px; margin: 0 auto; }
.ad-root.ad-readmode .ad-headtop,
.ad-root.ad-readmode .ad-toolbar { max-width: 860px; margin-left: auto; margin-right: auto; }
.ad-rail::-webkit-scrollbar, .ad-main::-webkit-scrollbar { width: 10px; height: 10px; }
.ad-rail::-webkit-scrollbar-thumb, .ad-main::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 24%, transparent);
  border-radius: 99px; border: 3px solid transparent; background-clip: padding-box;
}

.ad-brand { display: flex; align-items: center; gap: 9px; padding: 0 4px 14px; }
.ad-logo {
  width: 30px; height: 30px; border-radius: 8px;
  display: grid; place-items: center;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1));
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-border-l1));
}
.ad-brand h1 { margin: 0; font-size: 15px; letter-spacing: 0; font-weight: 680; }
.ad-brand p { margin: 1px 0 0; font-size: 11px; color: var(--dsw-alias-label-secondary); letter-spacing: 0; }
.ad-brand-mark { margin-left: auto; font-size: 10px; letter-spacing: 0; color: var(--dsw-alias-label-secondary); }

.ad-focuscard {
  display: block; width: 100%; text-align: left; cursor: pointer;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--ad-radius);
  padding: 11px 12px;
  background: var(--dsw-alias-bg-layer-1);
  transition: border-color .14s, background .14s;
}
.ad-focuscard:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.ad-focuscard-head { display: flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.ad-focuscard-head svg { color: var(--dsw-alias-brand-primary); }
.ad-focuscard-head .ad-arrow { margin-left: auto; opacity: .55; }
.ad-focuscard p { margin: 7px 0 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.ad-focuscard-stats { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.ad-focuscard-stats span {
  padding: 1px 6px; border-radius: 4px; font-size: 10px;
  color: var(--dsw-alias-label-secondary);
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l1);
}
.ad-focuscard-foot {
  display: flex; align-items: center; gap: 8px;
  margin-top: 9px; padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1);
  font-size: 10px; color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.ad-focuscard-foot .ad-track {
  flex: 1; height: 3px; border-radius: 99px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 16%, transparent);
  overflow: hidden;
}
.ad-focuscard-foot-label { white-space: nowrap; }
.ad-focuscard-foot .ad-track i {
  display: block; height: 100%; border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  transition: width .25s;
}

.ad-railsec { margin-top: 18px; }
.ad-railtitle { display: flex; align-items: center; justify-content: space-between; margin: 0 4px 6px; font-size: 11px; letter-spacing: 0; color: var(--dsw-alias-label-secondary); }
.ad-railtitle b { font-weight: 500; letter-spacing: 0; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }

.ad-dates { display: flex; flex-direction: column; gap: 0; }
.ad-date {
  display: flex; align-items: center; gap: 7px; width: 100%; text-align: left; cursor: pointer;
  border: 0; border-left: 2px solid transparent; background: transparent; border-radius: 0;
  padding: 6px 6px 6px 8px; color: var(--dsw-alias-label-secondary);
  transition: background .13s, color .13s, border-color .13s;
}
.ad-date:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ad-date.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); border-left-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); }
.ad-date .ad-dot { display: none; }
.ad-date b { font-weight: 500; font-size: 12px; }
.ad-date.is-active b { font-weight: 650; }
.ad-date .ad-dmeta { margin-left: auto; font-size: 10px; opacity: .65; white-space: nowrap; font-variant-numeric: tabular-nums; }
.ad-date.is-today b::after { content: ' · 今天'; font-weight: 500; font-size: 9.5px; opacity: .7; }
.ad-date .ad-dweek { font-size: 10px; opacity: .55; }

.ad-railcard { margin-top: 16px; padding: 10px 2px 0; border: 0; border-top: 1px solid var(--dsw-alias-border-l1); border-radius: 0; font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.ad-railcard b { display: block; color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; margin-bottom: 2px; }
.ad-railprogress { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.ad-railprogress .ad-track { flex: 1; height: 4px; border-radius: 99px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.ad-railprogress .ad-track i { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-brand-primary); transition: width .25s; }
.ad-railprogress span { font-size: 10.5px; font-variant-numeric: tabular-nums; }

.ad-main { flex: 1; min-width: 0; min-height: 0; overflow-y: auto; overflow-x: hidden; overflow-anchor: none; scroll-behavior: auto; }
.ad-header {
  position: sticky; top: 0; z-index: 25;
  padding: calc(var(--dsh-frame-top-clearance, 0px) + 10px) clamp(18px, 3vw, 40px) 0;
  background: var(--dsw-alias-bg-base);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.ad-headtop { display: flex; align-items: flex-start; gap: 14px; min-width: 0; }
.ad-headtitle { min-width: 0; }
.ad-eyebrow { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 500; letter-spacing: 0; color: var(--dsw-alias-label-secondary); }
.ad-eyebrow svg { color: var(--dsw-alias-brand-primary); }
.ad-headtitle h2 { margin: 2px 0 0; font-size: 21px; line-height: 1.25; font-weight: 680; letter-spacing: -.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ad-headtitle p { margin: 2px 0 0; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.ad-headactions { margin-left: auto; display: flex; align-items: center; gap: 6px; flex: none; padding-top: 2px; }
.ad-mobile-date { display: none; }

.ad-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  height: 30px; padding: 0 10px; border-radius: var(--ad-radius-sm);
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary); cursor: pointer; font-size: 11.5px; font-weight: 500;
  transition: background .14s, border-color .14s, color .14s;
  white-space: nowrap;
}
.ad-btn:hover { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.ad-btn:disabled { opacity: .55; cursor: default; }
.ad-btn.primary { background: var(--dsw-alias-brand-primary); border-color: transparent; color: #fff; }
.ad-btn.primary:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, #fff); }
.ad-btn.ghost { background: transparent; }
.ad-btn.icon { width: 30px; padding: 0; }
.ad-btn.is-on { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }
.ad-spin { animation: adspin 1s linear infinite; }
@keyframes adspin { to { transform: rotate(360deg); } }

.ad-toolbar { display: flex; align-items: center; gap: 7px; margin-top: 9px; padding-bottom: 9px; flex-wrap: wrap; }
.ad-search { position: relative; flex: 1 1 220px; min-width: 160px; max-width: 310px; }
.ad-search svg { position: absolute; left: 9px; top: 50%; transform: translateY(-50%); opacity: .5; pointer-events: none; }
.ad-search input {
  width: 100%; height: 30px; padding: 0 9px 0 30px; border-radius: var(--ad-radius-sm);
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1);
  outline: none; font-size: 12px; transition: border-color .14s, box-shadow .14s;
}
.ad-search input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .75; }
.ad-search input:focus { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l1)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }

.ad-chips { display: flex; align-items: center; gap: 3px; overflow-x: auto; scrollbar-width: none; max-width: 100%; }
.ad-chips::-webkit-scrollbar { display: none; }
.ad-chip-btn {
  height: 26px; padding: 0 8px; border-radius: 6px; border: 1px solid transparent;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 11px; white-space: nowrap;
  transition: color .13s, background .13s, border-color .13s;
}
.ad-chip-btn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.ad-chip-btn.is-on { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); font-weight: 600; }
.ad-toolgap { flex: 1; }
.ad-seg { display: inline-flex; padding: 2px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.ad-seg button { height: 24px; padding: 0 7px; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); border-radius: 5px; cursor: pointer; font-size: 10.5px; }
.ad-seg button.is-on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }

.ad-body { padding: 18px clamp(18px, 3vw, 40px) 72px; max-width: 1120px; }

.ad-hero {
  border-top: 1px solid var(--dsw-alias-border-l1);
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  padding: 16px 0 18px;
}
.ad-hero-kicker { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 600; letter-spacing: 0; color: var(--dsw-alias-brand-primary); }
.ad-lead { margin: 9px 0 0; max-width: 68ch; font-size: clamp(16px, 1.35vw, 18px); line-height: 1.75; font-weight: 450; letter-spacing: 0; color: var(--dsw-alias-label-primary); text-wrap: pretty; }
.ad-seedbar { display: flex; gap: 8px; align-items: flex-start; margin: 12px 0 2px; padding: 9px 11px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.6; }
.ad-seedbar svg { flex: none; margin-top: 2px; color: var(--dsw-alias-brand-primary); }
.ad-actionbox { display: flex; gap: 9px; margin-top: 14px; padding: 10px 12px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }
.ad-actionicon { flex: none; width: 24px; height: 24px; border-radius: 6px; display: grid; place-items: center; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }
.ad-actionbox b { display: block; font-size: 10.5px; letter-spacing: 0; color: var(--dsw-alias-brand-primary); font-weight: 600; }
.ad-actionbox p { margin: 2px 0 0; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }

.ad-sechead { display: flex; align-items: flex-end; gap: 10px; margin: 26px 0 8px; }
.ad-sechead h2 { margin: 0; font-size: 14px; font-weight: 680; letter-spacing: 0; }
.ad-sechead p { margin: 2px 0 0; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.ad-sechead .ad-secmark { display: inline-flex; align-items: center; gap: 5px; }
.ad-sechead .ad-secmark svg { color: var(--dsw-alias-brand-primary); }
.ad-sechead .ad-count { margin-left: auto; font-size: 10.5px; color: var(--dsw-alias-label-secondary); padding-bottom: 2px; }

.ad-priority { border-top: 1px solid var(--dsw-alias-border-l1); }
.ad-prow {
  display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: start;
  padding: 11px 6px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  text-decoration: none; color: inherit; transition: background .13s;
}
.ad-prow:hover { background: var(--dsw-alias-bg-layer-2); }
.ad-prank { padding-top: 1px; font-size: 10px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); opacity: .7; }
.ad-pbody { min-width: 0; }
.ad-ptop { display: flex; align-items: center; gap: 6px; }
.ad-prow h3 { margin: 4px 0 0; font-size: 14.5px; line-height: 1.5; font-weight: 600; letter-spacing: 0; text-wrap: pretty; }
.ad-prow p { margin: 4px 0 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ad-pmeta { display: flex; align-items: center; gap: 6px; margin-top: 5px; font-size: 10px; color: var(--dsw-alias-label-secondary); }
.ad-parrow { color: var(--dsw-alias-label-secondary); opacity: .5; padding-top: 2px; }

.ad-group { margin-top: 26px; }
.ad-grouphead { display: flex; align-items: baseline; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.ad-gnum { display: none; }
.ad-grouphead h2 { margin: 0; font-size: 15px; font-weight: 680; letter-spacing: 0; }
.ad-grouphead .ad-gcount { font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.ad-grouphead p { margin: 0 0 0 auto; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }

.ad-list { display: flex; flex-direction: column; gap: 0; margin-top: 0; }
.ad-card {
  position: relative;
  border: 0; border-bottom: 1px solid var(--dsw-alias-border-l1);
  border-radius: 0;
  background: transparent;
  padding: 14px 6px 13px;
  transition: background .13s;
}
.ad-card:hover { background: var(--dsw-alias-bg-layer-2); }
.ad-card.is-selected { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 4%, transparent); box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary); }
.ad-card.is-read { opacity: .58; }
.ad-card.is-read:hover { opacity: .85; }
.ad-card-top { display: flex; align-items: center; gap: 6px; min-height: 18px; }
.ad-num { font-size: 9.5px; font-variant-numeric: tabular-nums; letter-spacing: 0; color: var(--dsw-alias-label-secondary); opacity: .65; min-width: 17px; }
.ad-badge { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 4px; font-size: 9.5px; font-weight: 600; letter-spacing: 0; white-space: nowrap; }
.ad-badge.t-focus { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.ad-badge.t-industry { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); }
.ad-badge.t-landing { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, transparent); }
.ad-badge.t-trend { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.ad-badge.t-embodied { color: #8b5cf6; background: color-mix(in srgb, #8b5cf6 10%, transparent); }
.ad-badge.t-other { color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.ad-topic { font-size: 10px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 240px; }
.ad-score { display: inline-flex; align-items: center; gap: 3px; margin-left: auto; height: 19px; padding: 0 6px; border-radius: 4px; font-size: 9.5px; font-weight: 600; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); white-space: nowrap; }
.ad-readbtn { flex: none; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 6px; border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; transition: color .13s, border-color .13s, background .13s; }
.ad-readbtn:hover { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-border-l2); }
.ad-readbtn.is-read { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); }
.ad-card h3 { margin: 6px 0 0; font-size: 17px; line-height: 1.5; font-weight: 600; letter-spacing: 0; text-wrap: pretty; max-width: 68ch; }
.ad-card h3 a { text-decoration: none; color: var(--dsw-alias-label-primary); }
.ad-card h3 a:hover { color: var(--dsw-alias-brand-primary); }
.ad-summary { margin: 5px 0 0; max-width: 72ch; font-size: 13.5px; line-height: 1.7; color: var(--dsw-alias-label-secondary); text-wrap: pretty; }
.ad-why { margin-top: 9px; padding: 0 0 0 9px; border-left: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); border-radius: 0; background: transparent; }
.ad-why b { display: block; font-size: 10px; letter-spacing: 0; color: var(--dsw-alias-brand-primary); margin-bottom: 1px; font-weight: 600; }
.ad-why p { margin: 0; max-width: 72ch; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.ad-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 8px; font-size: 10px; color: var(--dsw-alias-label-secondary); }
.ad-meta .ad-dotsep { opacity: .4; }
.ad-meta .ad-buzz { display: inline-flex; align-items: center; gap: 3px; padding: 0 5px; border-radius: 3px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.ad-meta a { text-decoration: none; color: var(--dsw-alias-label-secondary); border-bottom: 1px solid transparent; }
.ad-meta a:hover { color: var(--dsw-alias-brand-primary); border-bottom-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); }
.ad-meta .ad-open { margin-left: auto; color: var(--dsw-alias-brand-primary); font-weight: 600; display: inline-flex; align-items: center; gap: 3px; }
.ad-matched { margin-top: 5px; font-size: 9.5px; color: var(--dsw-alias-label-secondary); opacity: .85; }
.ad-matched b { font-weight: 600; color: var(--dsw-alias-brand-primary); }

.ad-compact .ad-card { padding: 10px 6px; }
.ad-compact .ad-card h3 { font-size: 15px; margin-top: 3px; }
.ad-compact .ad-summary { font-size: 12.5px; margin-top: 3px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ad-compact .ad-why { margin-top: 6px; }
.ad-compact .ad-why p { font-size: 12px; }
.ad-compact .ad-meta { margin-top: 5px; }

.ad-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 72px 20px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 18px; margin-top: 26px; }
.ad-empty .ad-emptyicon { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }
.ad-empty h3 { margin: 14px 0 0; font-size: 15px; }
.ad-empty p { margin: 5px 0 0; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.ad-empty button { margin-top: 14px; }

.ad-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; width: 100%; gap: 8px; background: var(--dsw-alias-bg-base); }
.ad-loading .ad-spinner { width: 34px; height: 34px; border-radius: 99px; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-top-color: var(--dsw-alias-brand-primary); animation: adspin 1s linear infinite; }
.ad-loading h3 { margin: 10px 0 0; font-size: 15px; font-weight: 650; }
.ad-loading p { margin: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.ad-error { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; width: 100%; text-align: center; padding: 30px; }
.ad-error h3 { margin: 12px 0 0; font-size: 16px; }
.ad-error p { margin: 5px 0 0; font-size: 12.5px; color: var(--dsw-alias-label-secondary); max-width: 460px; }

.ad-overlay { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(8,10,16,.44); backdrop-filter: blur(3px); animation: adfade .14s ease-out; }
@keyframes adfade { from { opacity: 0; } }
.ad-sheet { width: min(680px, 100%); max-height: min(86vh, 860px); display: flex; flex-direction: column; border-radius: 18px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1)); box-shadow: 0 28px 80px rgba(0,0,0,.32); overflow: hidden; animation: adpop .16s ease-out; }
.ad-sheet:focus { outline: none; }
@keyframes adpop { from { opacity: 0; transform: translateY(6px) scale(.99); } }
.ad-sheet-head { display: flex; align-items: flex-start; gap: 12px; padding: 18px 20px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.ad-sheet-head h2 { margin: 0; font-size: 17px; font-weight: 720; }
.ad-sheet-head p { margin: 3px 0 0; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.ad-sheet-head .ad-close { margin-left: auto; flex: none; }
.ad-sheet-body { overflow-y: auto; padding: 16px 20px 20px; }
.ad-sheet-note { padding: 12px 14px; border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1)); border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-border-l1)); }
.ad-sheet-note p { margin: 0; font-size: 12.5px; line-height: 1.65; }
.ad-sheet-note p + p { margin-top: 5px; color: var(--dsw-alias-label-secondary); }
.ad-statrow { display: flex; gap: 8px; margin-top: 12px; }
.ad-stat { flex: 1; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.ad-stat b { display: block; font-size: 18px; line-height: 1.2; font-variant-numeric: tabular-nums; }
.ad-stat span { font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.ad-sheet-section { margin-top: 20px; }
.ad-sheet-section > h3 { margin: 0 0 9px; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--dsw-alias-label-secondary); }
.ad-theme { padding: 10px 11px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.ad-theme + .ad-theme { margin-top: 7px; }
.ad-theme.is-zero { opacity: .62; }
.ad-theme.is-muted { opacity: .5; }
.ad-theme-top { display: flex; align-items: center; gap: 8px; font-size: 12.5px; }
.ad-theme-name { font-weight: 620; }
.ad-theme-score { margin-left: auto; font-size: 11px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }
.ad-bar { height: 4px; border-radius: 99px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; margin: 7px 0 0; }
.ad-bar i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--dsw-alias-brand-primary), color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, #7c6cf0)); }
.ad-theme-src { margin: 5px 0 0; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.ad-theme-actions { display: flex; gap: 5px; margin-top: 7px; }
.ad-mini { height: 22px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l1); background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10.5px; }
.ad-mini:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.ad-mini.is-on { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }
.ad-mini.is-mute { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, var(--dsw-alias-border-l1)); }
.ad-activity { display: flex; flex-direction: column; gap: 6px; }
.ad-work { display: flex; align-items: flex-start; gap: 9px; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.ad-work .ad-workicon { flex: none; margin-top: 2px; color: var(--dsw-alias-brand-primary); }
.ad-work b { display: block; font-size: 12px; font-weight: 600; line-height: 1.45; }
.ad-work span { display: block; font-size: 10.5px; color: var(--dsw-alias-label-secondary); margin-top: 1px; }
.ad-work em { margin-left: auto; flex: none; font-style: normal; font-size: 10px; color: var(--dsw-alias-label-secondary); white-space: nowrap; padding-top: 2px; }
.ad-tagcloud { display: flex; flex-wrap: wrap; gap: 5px; }
.ad-tag { padding: 4px 8px; border-radius: 7px; font-size: 11px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); }
.ad-sheet-foot { display: flex; align-items: center; gap: 8px; padding-top: 16px; border-top: 1px solid var(--dsw-alias-border-l1); margin-top: 18px; }
.ad-sheet-foot .ad-hint { font-size: 10.5px; color: var(--dsw-alias-label-secondary); margin-right: auto; max-width: 340px; line-height: 1.5; }

.ad-notice { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 1300; max-width: 560px; padding: 9px 14px; border-radius: 10px; font-size: 12px; background: var(--dsw-alias-bg-overlay, #222); color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 10px 30px rgba(0,0,0,.22); }

.ad-kbd { display: none; }

@media (max-width: 1080px) {
  .ad-root { --ad-rail: 258px; }
  .ad-pgrid { grid-template-columns: 1fr; }
}
@media (max-width: 900px) {
  .ad-rail { display: none; }
  .ad-mobile-date { display: inline-flex; }
  .ad-headtitle h2 { font-size: 18px; }
  .ad-body { padding-left: 16px; padding-right: 16px; }
  .ad-header { padding-left: 16px; padding-right: 16px; }
  .ad-grouphead p { display: none; }
  .ad-lead { font-size: 15.5px; }
  .ad-hero { border-radius: 15px; }
  .ad-topic { max-width: 130px; }
  .ad-toolbar { gap: 6px; }
  .ad-search { max-width: none; flex-basis: 100%; }
  .ad-toolgap { display: none; }
}
@media (max-width: 560px) {
  .ad-card { border-radius: 12px; padding: 13px 13px 11px; }
  .ad-card h3 { font-size: 15px; }
  .ad-headactions .ad-label { display: none; }
  .ad-headtitle h2 { font-size: 16.5px; }
  .ad-pgrid { gap: 8px; }
  .ad-sechead { margin-top: 24px; }
  .ad-group { margin-top: 24px; }
  .ad-overlay { padding: 0; align-items: flex-end; }
  .ad-sheet { max-height: 92vh; border-radius: 18px 18px 0 0; }
}
@media (prefers-reduced-motion: reduce) {
  .ad-root *, .ad-root *::before, .ad-root *::after { animation-duration: .001ms !important; transition-duration: .001ms !important; scroll-behavior: auto !important; }
}
`

    const ICONS = {
      search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.35-4.35'],
      refresh: ['M20 11a8 8 0 0 0-14.9-3M4 4v4h4', 'M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4'],
      spark: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z', 'M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z'],
      sun: ['M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41'],
      close: ['M6 6l12 12M18 6L6 18'],
      check: ['M20 6 9 17l-5-5'],
      circle: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z'],
      arrow: ['M6 12h12M13 7l5 5-5 5'],
      arrowUpRight: ['M7 17 17 7M8 7h9v9'],
      calendar: ['M8 2v4M16 2v4', 'M3 9h18', 'M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z'],
      message: ['M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z'],
      clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
      target: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z'],
      list: ['M8 6h13M8 12h13M8 18h13', 'M3 6h.01M3 12h.01M3 18h.01'],
      newspaper: ['M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1Z', 'M8 8h8M8 12h8M8 16h5'],
      chevron: ['m6 9 6 6 6-6'],
      flame: ['M12 22c4 0 7-2.9 7-6.6 0-2.8-1.6-4.7-3.3-6.4-.9-.9-1.7-2-1.7-3.5 0-.6-.7-1-1.2-.6C10 7.2 9 9.6 9 11.5c0 .9.2 1.6.5 2.2-.9-.2-1.8-.9-2.3-1.8-.2-.4-.8-.4-1 .1-.4.9-.7 2-.7 3.1C5.5 19.1 8 22 12 22Z'],
      book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z', 'M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5', 'M8 7h8M8 10.5h5'],
    }

    function Icon({ name, size = 16, className }) {
      const paths = ICONS[name] || ICONS.circle
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
        strokeLinejoin: 'round', className, 'aria-hidden': 'true', focusable: 'false',
      }, paths.map((d, i) => h('path', { key: i, d })))
    }

    function SidebarIcon({ size }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
        strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', { d: 'M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7A2 2 0 0 1 5 17.5v-13Z' }),
      h('path', { d: 'M5 18a2 2 0 0 0 2 2h12' }),
      h('path', { d: 'M8.5 8.5h6M8.5 11.5h6M8.5 14.5h3.5' }),
      h('path', { d: 'M17.2 3.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z' }))
    }

    function typeClass(type) {
      if (type === '重点') return 't-focus'
      if (type === '行业') return 't-industry'
      if (type === '落地') return 't-landing'
      if (type === '风向') return 't-trend'
      if (type === '具身') return 't-embodied'
      return 't-other'
    }

    const TYPE_EN = {
      '重点': 'Top', '行业': 'Industry', '落地': 'Landing', '风向': 'Signal', '具身': 'Embodied',
    }

    function typeLabel(type, zh) {
      return zh ? type : (TYPE_EN[type] || type)
    }

    function fmtDate(date, zh) {
      const parts = String(date || '').split('-').map(Number)
      if (parts.length !== 3 || parts.some(Number.isNaN)) return date || ''
      if (zh) return `${parts[1]}月${parts[2]}日`
      return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    }

    function monthLabel(date, zh) {
      const [y, m] = String(date || '').split('-').map(Number)
      if (!y || !m) return ''
      return zh ? `${y}年${m}月` : new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    }

    function todayString() {
      const now = new Date()
      const pad = n => String(n).padStart(2, '0')
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    }

    function dayBadge(date, t, zh) {
      const today = todayString()
      if (date === today) return t('today')
      const [y, m, d] = today.split('-').map(Number)
      const yesterday = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10)
      return date === yesterday ? t('yesterday') : ''
    }

    function groupDescription(name, t) {
      if (!name) return ''
      if (name.includes('重点')) return t('gFocus')
      if (name.includes('编程与技术')) return t('gCode')
      if (name.includes('编程之外')) return t('gBeyond')
      if (name.includes('具身')) return t('gEmbodied')
      return t('gOther')
    }

    function fillTemplate(template, values) {
      return String(template || '').replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match))
    }

    /**
     * Compose the radar summary from structured signal data so both locales read
     * naturally; the Host only provides Chinese prose for older clients.
     */
    function focusCopy(focus, t, zh) {
      const stats = focus?.stats ?? {}
      const themes = (focus?.themes ?? [])
        .filter(theme => theme && theme.score > 0 && !theme.muted)
        .slice(0, 3)
        .map(theme => (zh ? theme.label : (theme.en || theme.label)))
      if (!focus?.available || !themes.length) {
        return { headline: focus?.headline || '', narrative: focus?.narrative || '' }
      }
      return {
        headline: fillTemplate(t('scanHeadline'), {
          days: stats.days ?? 14,
          sessions: stats.sessions ?? 0,
          searches: stats.searches ?? 0,
        }),
        narrative: fillTemplate(t('scanNarrative'), { themes: themes.join(zh ? '、' : ', ') }),
      }
    }

    function loadPrefs() {
      try {
        const parsed = JSON.parse(window.localStorage.getItem('ai-daily-focus') || '{}')
        return {
          boost: Array.isArray(parsed.boost) ? parsed.boost.filter(x => typeof x === 'string') : [],
          mute: Array.isArray(parsed.mute) ? parsed.mute.filter(x => typeof x === 'string') : [],
        }
      } catch {
        return { boost: [], mute: [] }
      }
    }

    function savePrefs(prefs) {
      try { window.localStorage.setItem('ai-daily-focus', JSON.stringify(prefs)) } catch { /* storage can be unavailable */ }
    }

    function readKey(date) { return `ai-daily-read:${date}` }

    function loadRead(date) {
      try {
        const ids = JSON.parse(window.localStorage.getItem(readKey(date)) || '[]')
        const map = {}
        for (const id of ids) map[id] = 1
        return map
      } catch {
        return {}
      }
    }

    function saveRead(date, map) {
      try { window.localStorage.setItem(readKey(date), JSON.stringify(Object.keys(map).map(Number))) } catch { /* ignore */ }
    }

    function useLang(ctx) {
      const read = () => {
        try {
          const snapshot = ctx.locale.getLocale()
          return snapshot?.active ?? snapshot?.id ?? 'zh'
        } catch {
          return 'zh'
        }
      }
      const [lang, setLang] = useState(read)
      useEffect(() => {
        const off = ctx.locale.subscribe(() => setLang(read()))
        return typeof off === 'function' ? off : undefined
      }, [ctx])
      return lang
    }

    function Rail(props) {
      const {
        t, zh, meta, activeDate, focus, source, readCount, total, onPick, onOpenFocus,
      } = props
      const groups = useMemo(() => {
        const list = []
        let current = null
        for (const report of meta) {
          const month = monthLabel(report.date, zh)
          if (month !== current) {
            current = month
            list.push({ month, reports: [] })
          }
          list[list.length - 1].reports.push(report)
        }
        return list
      }, [meta, zh])
      const pct = total > 0 ? Math.round((readCount / total) * 100) : 0
      const copy = focusCopy(focus, t, zh)
      const chipLabel = source?.generating ? t('updating') : (source?.live ? t('sourceLive') : t('sourceSeed'))
      const chipTitle = source?.generating ? t('updating') : (source?.live ? t('sourceNote') : t('seedHint'))

      return h('aside', { className: 'ad-rail' },
        h('div', { className: 'ad-brand' },
          h('div', { className: 'ad-logo' }, h(Icon, { name: 'sun', size: 20 })),
          h('div', null,
            h('h1', null, t('brand')),
            h('p', null, t('tagline'))),
          h('span', {
            className: 'ad-brand-mark',
            title: chipTitle,
          }, chipLabel)),

        h('button', { className: 'ad-focuscard', onClick: onOpenFocus, title: t('focusHint') },
          h('div', { className: 'ad-focuscard-head' },
            h(Icon, { name: 'spark', size: 13 }),
            h('span', null, t('todayFocus')),
            h(Icon, { name: 'arrow', size: 13, className: 'ad-arrow' })),
          h('p', null, copy.narrative || t('focusSub')),
          h('div', { className: 'ad-focuscard-stats' },
            h('span', null, `${focus?.stats?.sessions ?? 0} ${t('sessions')}`),
            h('span', null, `${focus?.stats?.searches ?? 0} ${t('searches')}`),
            focus?.available ? h('span', null, `${focus.stats.days} ${t('days')}`) : null),
          h('div', {
            className: 'ad-focuscard-foot',
            title: `${t('readProgress')} ${readCount}/${total}`,
            'aria-label': `${t('readProgress')} ${readCount}/${total}`,
          },
          h('span', { className: 'ad-focuscard-foot-label' }, t('readProgress')),
          h('div', { className: 'ad-track' }, h('i', { style: { width: `${pct}%` } })),
          h('span', null, `${readCount}/${total}`))),

        h('section', { className: 'ad-railsec' },
          h('div', { className: 'ad-railtitle' }, h('span', null, t('archive')), h('b', null, `${meta.length} ${t('items')}`)),
          h('div', { className: 'ad-dates' },
            groups.map(group => h('div', { key: group.month },
              h('div', { className: 'ad-railtitle', style: { marginTop: '10px' } }, h('span', null, group.month)),
              group.reports.map(report => {
                const active = report.date === activeDate
                const badge = dayBadge(report.date, t, zh)
                return h('button', {
                  key: report.date,
                  className: `ad-date${active ? ' is-active' : ''}${badge ? ' is-today' : ''}`,
                  onClick: () => onPick(report.date),
                  'aria-current': active ? 'page' : undefined,
                  title: `${report.date} · ${report.count} ${t('items')}`,
                },
                h('span', { className: 'ad-dot' }),
                h('b', null, fmtDate(report.date, zh)),
                h('span', { className: 'ad-dweek' }, report.weekday || ''),
                h('span', { className: 'ad-dmeta' }, `${report.count}`))
              }))))),
      )
    }

    function PriorityCard({ item, rank, t, zh }) {
      const Tag = item.url ? 'a' : 'div'
      const linkProps = item.url
        ? { href: item.url, target: '_blank', rel: 'noreferrer noopener' }
        : {}
      return h(Tag, {
        className: 'ad-prow', ...linkProps,
      },
      h('span', { className: 'ad-prank' }, `${rank}`.padStart(2, '0')),
      h('div', { className: 'ad-pbody' },
        h('div', { className: 'ad-ptop' },
          h('span', { className: `ad-badge ${typeClass(item.type)}` }, typeLabel(item.type, zh)),
          item.topic ? h('span', { className: 'ad-topic' }, item.topic) : null,
          h('span', { className: 'ad-score' }, h(Icon, { name: 'spark', size: 11 }), `${item.score}`)),
        h('h3', null, item.title),
        h('p', null, item.why || item.summary),
        h('div', { className: 'ad-pmeta' },
          h('span', null, item.source),
          h('span', { className: 'ad-dotsep' }, '·'),
          h('span', null, item.time),
          item.buzz ? h('span', { className: 'ad-buzz' }, h(Icon, { name: 'message', size: 11 }), String(item.buzz)) : null)),
      item.url ? h(Icon, { name: 'arrowUpRight', size: 14, className: 'ad-parrow' }) : null)
    }

    function ItemCard({ item, t, zh, read, selected, compact, onToggleRead, onSelect }) {
      return h('article', {
        id: `ai-daily-item-${item.n}`,
        className: `ad-card${read ? ' is-read' : ''}${selected ? ' is-selected' : ''}`,
        'data-ad-id': item.id,
        onMouseDown: () => onSelect(item.id),
      },
      h('div', { className: 'ad-card-top' },
        h('span', { className: 'ad-num' }, String(item.n).padStart(2, '0')),
        h('span', { className: `ad-badge ${typeClass(item.type)}` }, typeLabel(item.type, zh)),
        item.topic ? h('span', { className: 'ad-topic' }, item.topic) : null,
        item.score > 0 ? h('span', { className: 'ad-score', title: t('score') }, h(Icon, { name: 'spark', size: 11 }), `${item.score}`) : null,
        h('button', {
          className: `ad-readbtn${read ? ' is-read' : ''}`,
          onClick: event => { event.preventDefault(); event.stopPropagation(); onToggleRead(item.n) },
          'aria-label': read ? t('markUnread') : t('read'),
          title: read ? t('markUnread') : t('read'),
        }, h(Icon, { name: read ? 'check' : 'circle', size: 13 }))),

      h('h3', null, item.url
        ? h('a', { href: item.url, target: '_blank', rel: 'noreferrer noopener', title: item.title }, item.title)
        : h('span', { title: item.title }, item.title)),

      item.summary ? h('p', { className: 'ad-summary' }, item.summary) : null,

      item.why ? h('div', { className: 'ad-why' },
        h('b', null, t('why')),
        h('p', null, item.why)) : null,

      h('div', { className: 'ad-meta' },
        h('span', null, item.source || ''),
        item.time ? h('span', { className: 'ad-dotsep' }, '·') : null,
        item.time ? h('span', null, item.time) : null,
        item.buzz ? h('span', { className: 'ad-buzz' }, h(Icon, { name: 'message', size: 11 }), String(item.buzz)) : null,
        (item.discussUrl || item.buzzUrl) ? h('a', { href: item.discussUrl || item.buzzUrl, target: '_blank', rel: 'noreferrer noopener' }, t('discuss')) : null,
        item.url ? h('a', { className: 'ad-open', href: item.url, target: '_blank', rel: 'noreferrer noopener' }, t('readOriginal'), h(Icon, { name: 'arrowUpRight', size: 11 })) : null),

      item.matched && item.matched.length
        ? h('div', { className: 'ad-matched' }, h('b', null, `${t('matched')}：`), item.matched.join(' · '))
        : null)
    }

    function FocusSheet(props) {
      const { t, zh, focus, prefs, open, busy, onClose, onChange, onRescan } = props
      const sheetRef = useRef(null)
      useEffect(() => {
        if (!open) return
        const timer = window.setTimeout(() => sheetRef.current?.focus(), 20)
        return () => window.clearTimeout(timer)
      }, [open])
      if (!open) return null

      const boost = new Set(prefs.boost)
      const mute = new Set(prefs.mute)
      const themes = focus?.themes ?? []
      const works = focus?.works ?? []
      const searches = focus?.searches ?? []
      const copy = focusCopy(focus, t, zh)

      const toggle = (id, kind) => {
        const nextBoost = new Set(prefs.boost)
        const nextMute = new Set(prefs.mute)
        if (kind === 'boost') {
          if (nextBoost.has(id)) nextBoost.delete(id)
          else { nextBoost.add(id); nextMute.delete(id) }
        } else if (nextMute.has(id)) nextMute.delete(id)
        else { nextMute.add(id); nextBoost.delete(id) }
        onChange({ boost: [...nextBoost], mute: [...nextMute] })
      }

      return h('div', {
        className: 'ad-overlay',
        onMouseDown: event => { if (event.target === event.currentTarget) onClose() },
      },
      h('div', { className: 'ad-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('focus'), ref: sheetRef, tabIndex: -1 },
        h('div', { className: 'ad-sheet-head' },
          h('div', null,
            h('h2', null, t('focus')),
            h('p', null, t('focusSub'))),
          h('button', { className: 'ad-btn icon ghost ad-close', onClick: onClose, 'aria-label': t('close'), title: t('close') }, h(Icon, { name: 'close', size: 15 }))),

        h('div', { className: 'ad-sheet-body' },
          h('div', { className: 'ad-sheet-note' },
            h('p', null, copy.headline || t('focusSub')),
            h('p', null, copy.narrative || '')),

          h('div', { className: 'ad-statrow' },
            h('div', { className: 'ad-stat' }, h('b', null, focus?.stats?.sessions ?? 0), h('span', null, t('sessions'))),
            h('div', { className: 'ad-stat' }, h('b', null, focus?.stats?.searches ?? 0), h('span', null, t('searches'))),
            h('div', { className: 'ad-stat' }, h('b', null, focus?.stats?.days ?? 14), h('span', null, t('days')))),

          h('section', { className: 'ad-sheet-section' },
            h('h3', null, t('focusThemes')),
            themes.map(theme => h('div', {
              key: theme.id,
              className: `ad-theme${theme.score ? '' : ' is-zero'}${mute.has(theme.id) ? ' is-muted' : ''}`,
            },
            h('div', { className: 'ad-theme-top' },
              h('span', { className: 'ad-theme-name' }, zh ? theme.label : theme.en),
              h('span', { className: 'ad-theme-score' }, `${theme.score}`)),
            h('div', { className: 'ad-bar' }, h('i', { style: { width: `${Math.max(2, theme.score)}%` } })),
            theme.sources && theme.sources.length ? h('p', { className: 'ad-theme-src' }, theme.sources.join(' · ')) : null,
            h('div', { className: 'ad-theme-actions' },
              h('button', {
                className: `ad-mini${boost.has(theme.id) ? ' is-on' : ''}`,
                onClick: () => toggle(theme.id, 'boost'),
              }, boost.has(theme.id) ? t('boosted') : t('boost')),
              h('button', {
                className: `ad-mini${mute.has(theme.id) ? ' is-mute' : ''}`,
                onClick: () => toggle(theme.id, 'mute'),
              }, mute.has(theme.id) ? t('muted') : t('mute')))))),

          h('section', { className: 'ad-sheet-section' },
            h('h3', null, t('work')),
            works.length
              ? h('div', { className: 'ad-activity' }, works.map(work => h('div', { key: work.id, className: 'ad-work' },
                h('span', { className: 'ad-workicon' }, h(Icon, { name: 'list', size: 14 })),
                h('div', { style: { minWidth: 0 } },
                  h('b', null, work.title),
                  h('span', null, [work.cwd ? String(work.cwd).split(/[\\/]/).filter(Boolean).pop() : '', `${work.prompts} 问`, `${work.searches} 搜`].filter(Boolean).join(' · '))),
                h('em', null, dayBadge(String(work.time || '').slice(0, 10), t, zh) || ''))))
              : h('p', { className: 'ad-theme-src' }, t('noSignals'))),

          h('section', { className: 'ad-sheet-section' },
            h('h3', null, t('searching')),
            searches.length
              ? h('div', { className: 'ad-tagcloud' }, searches.map(search => h('span', { key: search.query, className: 'ad-tag' }, search.query)))
              : h('p', { className: 'ad-theme-src' }, t('noSignalsHint'))),

          h('div', { className: 'ad-sheet-foot' },
            h('span', { className: 'ad-hint' }, t('scanHint')),
            h('button', { className: 'ad-btn', onClick: () => onChange({ boost: [], mute: [] }), disabled: busy }, t('resetFocus')),
            h('button', { className: 'ad-btn primary', onClick: onRescan, disabled: busy },
              h(Icon, { name: 'refresh', size: 13, className: busy ? 'ad-spin' : undefined }),
              busy ? t('reading') : t('rescan'))))))
    }

    function App({ ctx, t }) {
      const lang = useLang(ctx)
      const zh = String(lang).startsWith('zh')
      const tr = useCallback((key) => {
        const dict = zh ? DICT.zh : DICT.en
        try {
          const value = t(key)
          if (value !== key) return value
        } catch {
          // Fall through to the bundled dictionary.
        }
        return dict[key] ?? DICT.zh[key] ?? key
      }, [t, zh])

      const call = useCallback(async (endpoint, payload) => {
        const url = new URL(`${CHANNEL}/${endpoint}`, document.baseURI).toString()
        const controller = new AbortController()
        const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        let response
        try {
          response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload || {}),
            signal: controller.signal,
          })
        } catch (err) {
          if (err?.name === 'AbortError') throw new Error(tr('timeout'))
          throw new Error(err?.message || String(err))
        } finally {
          window.clearTimeout(timer)
        }
        const data = await response.json().catch(() => null)
        if (!response.ok || !data || data.ok !== true) {
          throw new Error(data?.error?.message || `${tr('requestFailed')} (${response.status})`)
        }
        return data.value
      }, [tr])
      const [phase, setPhase] = useState('loading')
      const [error, setError] = useState('')
      const [meta, setMeta] = useState([])
      const [report, setReport] = useState(null)
      const [source, setSource] = useState(null)
      const [focus, setFocus] = useState(null)
      const [activeDate, setActiveDate] = useState('')
      const [busy, setBusy] = useState(false)
      const [focusBusy, setFocusBusy] = useState(false)
      const [query, setQuery] = useState('')
      const [type, setType] = useState('all')
      const [unreadOnly, setUnreadOnly] = useState(false)
      const [sortMode, setSortMode] = useState('focus')
      const [density, setDensity] = useState('comfortable')
      const [sheet, setSheet] = useState(false)
      const [notice, setNotice] = useState('')
      const [prefs, setPrefs] = useState(loadPrefs)
      const prefsRef = useRef(prefs)
      const [readMap, setReadMap] = useState({})
      const [selectedId, setSelectedId] = useState(null)
      const [wide, setWide] = useState(false)
      const searchRef = useRef(null)
      const mainRef = useRef(null)
      const reportRef = useRef(null)

      useEffect(() => {
        prefsRef.current = prefs
        savePrefs(prefs)
      }, [prefs])

      const applyBootstrap = useCallback((value) => {
        setMeta(value.reports || [])
        setReport(value.active || null)
        setActiveDate(value.active?.date || '')
        setFocus(value.focus || null)
        setSource(value.source || null)
        setPhase(value.active ? 'ready' : 'empty')
        setError('')
      }, [])

      useEffect(() => {
        let cancelled = false
        async function init() {
          try {
            const value = await call('bootstrap', { focus: prefsRef.current })
            if (!cancelled) applyBootstrap(value)
          } catch (err) {
            if (!cancelled) {
              setError(err?.message || String(err))
              setPhase('error')
            }
          }
        }
        init()
        return () => { cancelled = true }
      }, [applyBootstrap, call])

      useLayoutEffect(() => {
        const el = mainRef.current
        if (!el) return undefined
        el.scrollTop = 0
        const frame = requestAnimationFrame(() => { el.scrollTop = 0 })
        return () => cancelAnimationFrame(frame)
      }, [report?.date])

      useEffect(() => {
        const info = ctx.layout?.panelInfo
        if (!info) return undefined
        let frame = 0
        const current = () => {
          try {
            if (typeof info.get === 'function') return info.get()
            if (typeof info.getSnapshot === 'function') return info.getSnapshot()
          } catch {
            return undefined
          }
          return undefined
        }
        const reset = () => {
          if (current()?.activePanelId !== PANEL_ID) return
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(() => {
            const el = mainRef.current
            if (el) el.scrollTop = 0
          })
        }
        reset()
        const off = info.subscribe(reset)
        return () => {
          cancelAnimationFrame(frame)
          if (typeof off === 'function') off()
        }
      }, [ctx])

      useEffect(() => {
        if (!report) return undefined
        const el = mainRef.current
        const timers = [0, 80, 300, 800].map(delay => window.setTimeout(() => {
          if (el) el.scrollTop = 0
        }, delay))
        return () => timers.forEach(timer => window.clearTimeout(timer))
      }, [report?.date])

      useEffect(() => {
        if (!report) return
        setReadMap(loadRead(report.date))
        setSelectedId(null)
        setQuery('')
      }, [report?.date])

      const notify = useCallback((message) => {
        setNotice(message)
        window.setTimeout(() => setNotice(current => current === message ? '' : current), 4200)
      }, [])

      useEffect(() => {
        reportRef.current = report
      }, [report])

      // A fast first paint must not hide a briefing that is still being
      // generated, so poll quietly and swap in the report once it changes.
      useEffect(() => {
        const timer = window.setInterval(async () => {
          if (document.visibilityState === 'hidden') return
          try {
            const value = await call('bootstrap', { focus: prefsRef.current })
            if (!value) return
            setMeta(value.reports || [])
            setSource(value.source || null)
            if (value.focus) setFocus(value.focus)
            const current = reportRef.current
            if (!current && value.active) {
              setReport(value.active)
              setActiveDate(value.active.date)
              setPhase('ready')
              return
            }
            if (current && value.active && value.active.date === current.date && value.active.updatedAt !== current.updatedAt) {
              setReport(value.active)
            }
          } catch {
            // Keep serving whatever briefing is already on screen.
          }
        }, 20_000)
        return () => window.clearInterval(timer)
      }, [call])

      const refresh = useCallback(async () => {
        setBusy(true)
        try {
          const value = await call('refresh', { focus: prefsRef.current })
          applyBootstrap(value)
          notify(tr('updated'))
        } catch (err) {
          notify(err?.message || String(err))
        } finally {
          setBusy(false)
        }
      }, [applyBootstrap, call, notify, tr])

      const pickDate = useCallback(async (date) => {
        if (!date || date === report?.date) return
        setActiveDate(date)
        setBusy(true)
        try {
          const value = await call('report', { date })
          if (value?.active) {
            setReport(value.active)
            setSource(value.source || source)
            setPhase('ready')
          }
        } catch (err) {
          notify(err?.message || String(err))
        } finally {
          setBusy(false)
        }
      }, [call, notify, report?.date, source])

      const updateFocus = useCallback(async (next, rescan = false) => {
        setPrefs(next)
        prefsRef.current = next
        setFocusBusy(true)
        try {
          const value = await call('signals', { focus: next, force: rescan })
          setFocus(value.focus)
        } catch (err) {
          notify(err?.message || String(err))
        } finally {
          setFocusBusy(false)
        }
      }, [call, notify])

      const rescan = useCallback(() => updateFocus(prefsRef.current, true), [updateFocus])

      useEffect(() => {
        const info = ctx.layout?.panelInfo
        if (!info) return undefined
        let cancelled = false
        const off = info.subscribe(snapshot => {
          if (snapshot?.activePanelId !== PANEL_ID) return
          call('signals', { focus: prefsRef.current })
            .then(value => { if (!cancelled && value?.focus) setFocus(value.focus) })
            .catch(() => {})
        })
        return () => {
          cancelled = true
          if (typeof off === 'function') off()
        }
      }, [ctx, call])

      const reportItems = report?.items ?? []
      const enriched = useMemo(() => {
        const scores = focus?.scores ?? {}
        const matches = focus?.matches ?? {}
        return reportItems.map(item => {
          const id = `${report.date}:${item.n}`
          return {
            ...item,
            id,
            score: scores[id] ?? 0,
            matched: matches[id] ?? [],
          }
        })
      }, [reportItems, report?.date, focus])

      const q = query.trim().toLowerCase()
      const filtered = useMemo(() => {
        return enriched.filter(item => {
          if (type !== 'all' && item.type !== type) return false
          if (unreadOnly && readMap[item.n]) return false
          if (!q) return true
          const haystack = `${item.title} ${item.summary} ${item.why} ${item.topic} ${item.source} ${(item.matched || []).join(' ')}`.toLowerCase()
          return haystack.includes(q)
        }).sort((a, b) => {
          if (sortMode === 'focus') return (b.score - a.score) || (a.n - b.n)
          return a.n - b.n
        })
      }, [enriched, type, unreadOnly, readMap, q, sortMode])

      const groups = useMemo(() => {
        const order = report?.groups ?? []
        const result = order.map((name, index) => ({
          name,
          index,
          items: filtered.filter(item => item.group === name),
        }))
        const known = new Set(order)
        const rest = filtered.filter(item => !known.has(item.group || ''))
        if (rest.length) result.push({ name: tr('other'), index: result.length, items: rest })
        return result.filter(group => group.items.length)
      }, [filtered, report?.groups, tr])

      const flat = useMemo(() => groups.flatMap(group => group.items), [groups])
      const total = reportItems.length
      const readCount = useMemo(() => {
        let count = 0
        for (const item of reportItems) if (readMap[item.n]) count += 1
        return count
      }, [reportItems, readMap])

      useEffect(() => {
        if (!flat.length) { setSelectedId(null); return }
        if (!flat.some(item => item.id === selectedId)) setSelectedId(flat[0].id)
      }, [flat, selectedId])

      const selected = useMemo(() => flat.find(item => item.id === selectedId), [flat, selectedId])

      const toggleRead = useCallback((n) => {
        if (!report) return
        setReadMap(current => {
          const next = { ...current }
          if (next[n]) delete next[n]
          else next[n] = 1
          saveRead(report.date, next)
          return next
        })
      }, [report])

      const clearFilters = useCallback(() => {
        setQuery('')
        setType('all')
        setUnreadOnly(false)
      }, [])

      const navRef = useRef(false)

      useEffect(() => {
        if (!selectedId || !navRef.current) return
        const node = selected ? document.getElementById(`ai-daily-item-${selected.n}`) : null
        if (node) node.scrollIntoView({ block: 'nearest' })
      }, [selectedId, selected])

      useEffect(() => {
        const onKey = (event) => {
          const target = event.target
          const tag = String(target?.tagName || '').toLowerCase()
          const editing = tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable
          if (event.key === 'Escape') {
            if (sheet) { setSheet(false); event.preventDefault() }
            else if (editing) target.blur()
            else if (query) setQuery('')
            return
          }
          if (editing || sheet) return
          if (event.key === '/') {
            event.preventDefault()
            searchRef.current?.focus()
            return
          }
          if (event.key === 'j' || event.key === 'k') {
            if (!flat.length) return
            event.preventDefault()
            const index = flat.findIndex(item => item.id === selectedId)
            const next = event.key === 'j'
              ? Math.min(flat.length - 1, index + 1)
              : Math.max(0, (index < 0 ? 0 : index) - 1)
            navRef.current = true
            setSelectedId(flat[next].id)
            return
          }
          if ((event.key === 'Enter' || event.key === 'm') && selected) {
            event.preventDefault()
            if (event.key === 'm') toggleRead(selected.n)
            else if (selected.url) window.open(selected.url, '_blank', 'noopener,noreferrer')
          }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [flat, selected, selectedId, sheet, query, toggleRead])

      const priorityItems = useMemo(() => {
        if (sortMode !== 'focus' || q || unreadOnly || !focus?.priority?.length) return []
        const map = new Map(enriched.map(item => [item.n, item]))
        return focus.priority.map(n => map.get(n)).filter(Boolean)
      }, [sortMode, q, unreadOnly, focus, enriched])

      const showPriority = priorityItems.length > 0 && !query && !unreadOnly
      const types = useMemo(() => {
        const counts = {}
        for (const item of reportItems) counts[item.type] = (counts[item.type] || 0) + 1
        return Object.keys(counts)
      }, [reportItems])

      if (phase === 'loading') {
        return h('div', { className: 'ad-root' },
          h('div', { className: 'ad-loading' },
            h('div', { className: 'ad-spinner' }),
            h('h3', null, tr('loading')),
            h('p', null, tr('loadHint'))))
      }

      if (phase === 'error') {
        return h('div', { className: 'ad-root' },
          h('div', { className: 'ad-error' },
            h(Icon, { name: 'newspaper', size: 32 }),
            h('h3', null, tr('error')),
            h('p', null, error),
            h('button', { className: 'ad-btn primary', style: { marginTop: 14 }, onClick: refresh }, tr('retry'))))
      }

      if (!report) {
        return h('div', { className: 'ad-root' },
          h('div', { className: 'ad-error' },
            h(Icon, { name: 'newspaper', size: 32 }),
            h('h3', null, tr('noReport')),
            h('p', null, tr('noReportHint'))))
      }

      const headLabel = activeDate === todayString() ? tr('today') : (report.weekday || '')
      const leadText = zh ? (report.lead || '') : (report.leadEn || report.lead || '')
      const actionText = zh ? (report.action || '') : (report.actionEn || report.action || '')
      const typeOptions = ['all', ...types]

      return h('div', { className: `ad-root${density === 'compact' ? ' ad-compact' : ''}${wide ? ' ad-readmode' : ''}` },
        h(Rail, {
          t: tr, zh, meta, activeDate: report.date, focus, source, readCount, total,
          onPick: pickDate, onOpenFocus: () => setSheet(true),
        }),

        h('main', { className: 'ad-main', key: report.date, ref: mainRef },
          h('header', { className: 'ad-header' },
            h('div', { className: 'ad-headtop' },
              h('div', { className: 'ad-headtitle' },
                h('div', { className: 'ad-eyebrow' },
                  h(Icon, { name: 'sun', size: 12 }),
                  h('span', null, `${tr('brand')} · ${report.date}`)),
                h('h2', null, `${fmtDate(report.date, zh)}${headLabel ? ` · ${headLabel}` : ''}`),
                h('p', null, `${total} ${tr('items')}${report.generated ? ` · ${tr('generated')} ${report.generated}` : ''}${source?.generating ? ` · ${tr('updating')}` : ''}${readCount ? ` · ${tr('readProgress')} ${readCount}/${total}` : ''}`)),
              h('div', { className: 'ad-headactions' },
                h('select', {
                  className: 'ad-btn ad-mobile-date',
                  value: report.date,
                  onChange: event => pickDate(event.target.value),
                  'aria-label': tr('archive'),
                }, meta.map(item => h('option', { key: item.date, value: item.date }, `${fmtDate(item.date, zh)} · ${item.weekday || ''}`))),
                h('button', {
                  className: 'ad-btn',
                  onClick: () => setSheet(true),
                  title: tr('openSheet'),
                }, h(Icon, { name: 'spark', size: 13 }), h('span', { className: 'ad-label' }, tr('focus'))),
                h('button', {
                  className: `ad-btn icon ghost${wide ? ' is-on' : ''}`,
                  onClick: () => setWide(value => !value),
                  title: tr('readingMode'),
                  'aria-label': tr('readingMode'),
                  'aria-pressed': wide,
                }, h(Icon, { name: 'book', size: 14 })),
                h('button', {
                  className: 'ad-btn icon ghost', onClick: refresh, disabled: busy,
                  title: tr('refresh'), 'aria-label': tr('refresh'),
                }, h(Icon, { name: 'refresh', size: 14, className: busy ? 'ad-spin' : undefined })))),

            h('div', { className: 'ad-toolbar' },
              h('div', { className: 'ad-search' },
                h(Icon, { name: 'search', size: 14 }),
                h('input', {
                  ref: searchRef, type: 'search', value: query,
                  placeholder: tr('search'),
                  onChange: event => setQuery(event.target.value),
                  'aria-label': tr('search'),
                })),
              h('div', { className: 'ad-chips', role: 'group', 'aria-label': tr('filterType') },
                typeOptions.map(name => h('button', {
                  key: name,
                  className: `ad-chip-btn${type === name ? ' is-on' : ''}`,
                  onClick: () => setType(name),
                }, name === 'all' ? tr('all') : typeLabel(name, zh)))),
              h('div', { className: 'ad-toolgap' }),
              h('button', {
                className: `ad-btn${unreadOnly ? ' is-on' : ''}`,
                onClick: () => setUnreadOnly(value => !value),
                title: tr('unreadOnly'),
              }, h(Icon, { name: 'circle', size: 12 }), h('span', { className: 'ad-label' }, tr('unreadOnly'))),
              h('div', { className: 'ad-seg', role: 'group', 'aria-label': tr('sort') },
                h('button', { className: sortMode === 'focus' ? 'is-on' : '', onClick: () => setSortMode('focus') }, tr('focusSort')),
                h('button', { className: sortMode === 'editorial' ? 'is-on' : '', onClick: () => setSortMode('editorial') }, tr('editorialSort'))),
              h('button', {
                className: 'ad-btn icon ghost',
                onClick: () => setDensity(value => value === 'comfortable' ? 'compact' : 'comfortable'),
                title: density === 'comfortable' ? tr('compact') : tr('comfortable'),
                'aria-label': density === 'comfortable' ? tr('compact') : tr('comfortable'),
              }, h(Icon, { name: density === 'comfortable' ? 'list' : 'newspaper', size: 14 })))),

          h('div', { className: 'ad-body' },
            h('section', { className: 'ad-hero' },
              (source?.mode === 'demo' || (!source && report.source === 'demo')) ? h('div', { className: 'ad-seedbar' },
                h(Icon, { name: 'spark', size: 13 }),
                h('span', null, tr('sampleNotice'))) : null,
              h('div', { className: 'ad-hero-kicker' }, h(Icon, { name: 'flame', size: 13 }), h('span', null, tr('todayBrief'))),
              h('p', { className: 'ad-lead' }, leadText),
              actionText ? h('div', { className: 'ad-actionbox' },
                h('div', { className: 'ad-actionicon' }, h(Icon, { name: 'target', size: 15 })),
                h('div', null,
                  h('b', null, tr('todayAction')),
                  h('p', null, actionText))) : null),

            showPriority ? h('section', null,
              h('div', { className: 'ad-sechead' },
                h('div', null,
                  h('div', { className: 'ad-secmark' }, h(Icon, { name: 'spark', size: 14 }), h('h2', null, tr('priority'))),
                  h('p', null, tr('prioritySub'))),
                h('span', { className: 'ad-count' }, `${priorityItems.length} ${tr('items')}`)),
              h('div', { className: 'ad-priority' }, priorityItems.map((item, index) => h(PriorityCard, { key: item.id, item, rank: index + 1, t: tr, zh })))) : null,

            groups.map(group => h('section', { key: group.name, className: 'ad-group' },
              h('div', { className: 'ad-grouphead' },
                h('span', { className: 'ad-gnum' }, String(group.index + 1).padStart(2, '0')),
                h('h2', null, group.name),
                h('span', { className: 'ad-gcount' }, `${group.items.length} ${tr('items')}`),
                h('p', null, groupDescription(group.name, tr))),
              h('div', { className: 'ad-list' }, group.items.map(item => h(ItemCard, {
                key: item.id, item, t: tr, zh,
                read: Boolean(readMap[item.n]),
                selected: item.id === selectedId,
                compact: density === 'compact',
                onToggleRead: toggleRead,
                onSelect: setSelectedId,
              }))))),

            !groups.length ? h('div', { className: 'ad-empty' },
              h('div', { className: 'ad-emptyicon' }, h(Icon, { name: 'search', size: 21 })),
              h('h3', null, tr('empty')),
              h('p', null, tr('emptyHint')),
              h('button', { className: 'ad-btn', onClick: clearFilters }, tr('clear'))) : null,

            readCount === total && total > 0 ? h('div', { className: 'ad-empty', style: { borderStyle: 'solid', padding: '30px 20px' } },
              h('div', { className: 'ad-emptyicon' }, h(Icon, { name: 'check', size: 21 })),
              h('h3', null, tr('allRead')),
              h('p', null, tr('keyboard'))) : null)),

        h(FocusSheet, {
          t: tr, zh, focus, prefs, open: sheet, busy: focusBusy,
          onClose: () => setSheet(false),
          onChange: next => { void updateFocus(next) },
          onRescan: () => { void rescan() },
        }),

        notice ? h('div', { className: 'ad-notice', role: 'status' }, notice) : null)
    }

    return {
      __test: { Rail, PriorityCard, ItemCard, FocusSheet, DICT },
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.locale.register(NS, DICT)

        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-ai-daily', '')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'ai-daily: styles')

        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 5,
          label: () => t('panelName'),
          locale: NS,
        }, SidebarIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ ctx }),
        }, App))
      },
    }
  },
})
