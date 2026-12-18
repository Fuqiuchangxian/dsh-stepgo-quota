window.__ModuleLoader__.load({
  id: 'dsh-stepgo-quota',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement

    const NS = 'stepgoQuota'
    const ROUTE = 'api/stepgo-quota'
    const INTERVAL_MS = 5 * 60 * 1000
    const AUTO_MINUTES = INTERVAL_MS / 60000

    const en = {
      title: 'StepGo quota',
      used: 'Used',
      total: 'Total',
      remaining: 'Left',
      updated: 'Updated {time}',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      auto: 'Reads stepgo usage every {minutes} min',
      loading: 'Reading quota…',
      unavailable: 'Quota unavailable',
      failure: 'Could not read the quota.',
      retry: 'Retry',
      planFallback: 'Plan',
      aria: 'StepGo quota, {left} left, {percent} used',
      ariaLoading: 'StepGo quota, reading',
      ariaFailed: 'StepGo quota unavailable, open for details',
    }

    const zh = {
      title: 'StepGo 额度',
      used: '已用',
      total: '总额',
      remaining: '剩余',
      updated: '更新于 {time}',
      refresh: '刷新',
      refreshing: '刷新中…',
      auto: '每 {minutes} 分钟自动读取一次 stepgo usage',
      loading: '读取额度中…',
      unavailable: '额度不可用',
      failure: '没能读到额度信息。',
      retry: '重试',
      planFallback: '套餐',
      aria: 'StepGo 额度，剩余 {left}，已用 {percent}',
      ariaLoading: 'StepGo 额度读取中',
      ariaFailed: 'StepGo 额度不可用，点开查看详情',
    }

    const css = `
      .sgq-anchor { display: inline-flex; min-width: 0; }
      .sgq-pill {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 1px 8px; border: 0; border-radius: var(--dsw-radius-sm, 6px);
        background: transparent; color: var(--dsw-alias-label-tertiary, #8a8f99);
        font: inherit; font-size: 12px; line-height: 18px;
        font-variant-numeric: tabular-nums; white-space: nowrap; cursor: pointer;
      }
      .sgq-pill:hover, .sgq-pill[aria-expanded="true"] {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, .12));
        color: var(--dsw-alias-label-secondary, #5c6270);
      }
      .sgq-pill:focus-visible {
        outline: 1px solid var(--dsw-alias-brand-primary, #4D6BFE); outline-offset: 1px;
      }
      .sgq-pill[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary, #c27c0e); }
      .sgq-pill[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d94f4f); }
      .sgq-icon { display: inline-flex; flex: none; }
      .sgq-panel {
        position: fixed; z-index: 1200; box-sizing: border-box;
        padding: 14px 16px 12px;
        border: .5px solid var(--dsw-alias-border-l1, #dcdcdc);
        border-radius: var(--dsw-radius-lg, 12px);
        background: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay, #ffffff));
        box-shadow: var(--dsw-elevation-prominent, 0 12px 32px rgba(0, 0, 0, .22));
        color: var(--dsw-alias-label-secondary, #5c6270);
        font-size: 12px; line-height: 18px;
        max-height: calc(100vh - 24px); overflow-y: auto;
      }
      .sgq-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
      .sgq-head-title {
        display: inline-flex; align-items: center; gap: 6px;
        color: var(--dsw-alias-label-primary, #23262e); font-weight: 500;
      }
      .sgq-head-value { font-weight: 500; color: var(--dsw-alias-label-primary, #23262e); font-variant-numeric: tabular-nums; }
      .sgq-rule { margin: 8px 0 10px; border-top: .5px solid var(--dsw-alias-border-l2, #cfcfcf); }
      .sgq-plan { margin-bottom: 12px; }
      .sgq-plan-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
      .sgq-plan-name { color: var(--dsw-alias-label-primary, #23262e); font-weight: 500; }
      .sgq-plan-period { color: var(--dsw-alias-label-tertiary, #8a8f99); }
      .sgq-bar { height: 4px; border-radius: 2px; background: var(--dsw-alias-bg-layer-2, #ececf0); overflow: hidden; }
      .sgq-bar-fill { height: 100%; border-radius: 2px; background: var(--dsw-alias-brand-primary, #4D6BFE); }
      .sgq-bar-fill[data-tone="warn"] { background: var(--dsw-alias-state-warn-primary, #c27c0e); }
      .sgq-bar-fill[data-tone="error"] { background: var(--dsw-alias-state-error-primary, #d94f4f); }
      .sgq-rows { display: grid; grid-template-columns: minmax(52px, auto) minmax(0, 1fr); gap: 4px 16px; margin: 10px 0 0; }
      .sgq-rows dt { color: var(--dsw-alias-label-tertiary, #8a8f99); }
      .sgq-rows dd { margin: 0; text-align: right; color: var(--dsw-alias-label-secondary, #5c6270); font-variant-numeric: tabular-nums; }
      .sgq-rows dd[data-strong="true"] { color: var(--dsw-alias-label-primary, #23262e); font-weight: 600; }
      .sgq-account {
        margin-top: 2px; padding-top: 8px; border-top: .5px solid var(--dsw-alias-border-l1, #dcdcdc);
        color: var(--dsw-alias-label-tertiary, #8a8f99);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .sgq-error {
        margin-top: 10px; padding: 8px 10px; border-radius: 6px;
        background: var(--dsw-alias-bg-layer-2, rgba(217, 79, 79, .08));
        color: var(--dsw-alias-state-error-primary, #d94f4f);
        overflow-wrap: anywhere;
      }
      .sgq-error p { margin: 0; }
      .sgq-retry {
        margin-top: 6px; padding: 2px 10px; border-radius: 6px; cursor: pointer;
        border: .5px solid var(--dsw-alias-border-l2, #cfcfcf);
        background: transparent; color: var(--dsw-alias-label-secondary, #5c6270); font: inherit;
      }
      .sgq-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 12px; }
      .sgq-stamp { color: var(--dsw-alias-label-tertiary, #8a8f99); font-variant-numeric: tabular-nums; }
      .sgq-refresh {
        padding: 2px 10px; border-radius: 6px; cursor: pointer; font: inherit;
        border: .5px solid var(--dsw-alias-border-l2, #cfcfcf);
        background: transparent; color: var(--dsw-alias-label-secondary, #5c6270);
      }
      .sgq-refresh:hover:not(:disabled), .sgq-retry:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, .12));
      }
      .sgq-refresh:disabled, .sgq-retry:disabled { opacity: .55; cursor: default; }
      .sgq-hint { margin-top: 6px; color: var(--dsw-alias-label-tertiary, #8a8f99); }
    `

    // ---- reading store shared by both seats -----------------------------
    const store = { status: 'idle', data: null, error: null, version: 0 }
    const listeners = new Set()
    let inflight = null

    function emit() {
      store.version += 1
      for (const listener of listeners) listener()
    }

    function subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    }

    function snapshot() {
      return store.version
    }

    function read(force) {
      if (inflight !== null) return inflight
      store.status = 'loading'
      emit()
      const url = force ? `${ROUTE}?refresh=1` : ROUTE
      inflight = fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          return response.json()
        })
        .then((value) => {
          if (value === null || typeof value !== 'object' || value.ok !== true) {
            const reason = value !== null && typeof value === 'object' && typeof value.error === 'string'
              ? value.error
              : 'unexpected response'
            throw new Error(reason)
          }
          store.data = value
          store.error = null
          store.status = 'ok'
        })
        .catch((error) => {
          store.error = error instanceof Error ? error.message : String(error)
          store.status = 'error'
        })
        .finally(() => {
          inflight = null
          emit()
        })
      return inflight
    }

    // ---- formatting -----------------------------------------------------
    function isNumber(value) {
      return typeof value === 'number' && Number.isFinite(value)
    }

    function formatMoney(value, currency) {
      if (!isNumber(value)) return '—'
      const digits = Math.abs(value % 1) < 1e-9 ? 0 : 2
      const text = value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
      return `${typeof currency === 'string' ? currency : ''}${text}`
    }

    function percentText(plan) {
      return plan !== null && isNumber(plan.percent) ? `${Math.round(plan.percent)}%` : '—'
    }

    function toneOf(percent) {
      if (!isNumber(percent)) return 'normal'
      if (percent >= 100) return 'error'
      if (percent >= 85) return 'warn'
      return 'normal'
    }

    function timeText(data) {
      if (data === null || typeof data !== 'object' || typeof data.fetchedAt !== 'string') return '—'
      const at = new Date(data.fetchedAt)
      if (Number.isNaN(at.getTime())) return '—'
      return at.toLocaleTimeString(undefined, { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }

    function plansOf(data) {
      if (data === null || typeof data !== 'object' || !Array.isArray(data.plans)) return []
      return data.plans.filter(plan => plan !== null && typeof plan === 'object')
    }

    // ---- gauge glyph: an arc filled to the used share -------------------
    function Gauge({ percent, size }) {
      const edge = size || 14
      const stroke = edge >= 16 ? 2 : 1.6
      const radius = (edge - stroke) / 2 - 0.6
      const circumference = 2 * Math.PI * radius
      const share = isNumber(percent) ? Math.min(1, Math.max(0, percent / 100)) : 0
      const dash = Math.max(circumference * 0.06, circumference * share)
      return h('svg', {
        viewBox: `0 0 ${edge} ${edge}`,
        width: edge,
        height: edge,
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
      h('circle', {
        cx: edge / 2, cy: edge / 2, r: radius, fill: 'none',
        stroke: 'currentColor', strokeOpacity: 0.28, strokeWidth: stroke,
      }),
      h('circle', {
        cx: edge / 2, cy: edge / 2, r: radius, fill: 'none',
        stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round',
        strokeDasharray: `${dash} ${circumference}`,
        transform: `rotate(-90 ${edge / 2} ${edge / 2})`,
      }))
    }

    // ---- one seat: the pill plus its click-open panel --------------------
    function QuotaSeat({ t, compact, short }) {
      React.useSyncExternalStore(subscribe, snapshot)
      const [open, setOpen] = React.useState(false)
      const [placement, setPlacement] = React.useState(null)
      const button = React.useRef(null)
      const panel = React.useRef(null)

      const data = store.data
      const plans = plansOf(data)
      const plan = plans.length > 0 ? plans[0] : null
      const percent = plan === null ? null : plan.percent
      const tone = store.status === 'error' && data === null ? 'error' : toneOf(percent)
      const busy = store.status === 'loading'

      const place = React.useCallback(() => {
        const node = button.current
        if (node === null) return
        const rect = node.getBoundingClientRect()
        const width = Math.min(330, window.innerWidth - 24)
        const left = Math.min(Math.max(12, rect.left - 8), window.innerWidth - 12 - width)
        const bottom = Math.max(12, window.innerHeight - rect.top + 8)
        setPlacement({ left, bottom, width })
      }, [])

      React.useEffect(() => {
        if (store.status === 'idle') void read(false)
      }, [])

      React.useLayoutEffect(() => {
        if (open) place()
      }, [open, place])

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (panel.current !== null && panel.current.contains(target)) return
          if (button.current !== null && button.current.contains(target)) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false)
        }
        const onMove = () => { place() }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('resize', onMove)
        window.addEventListener('scroll', onMove, true)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
          window.removeEventListener('resize', onMove)
          window.removeEventListener('scroll', onMove, true)
        }
      }, [open, place])

      const remaining = plan === null ? null : plan.remaining
      const money = plan === null ? t('unavailable') : formatMoney(remaining, plan.currency)
      const label = plan === null
        ? (busy ? t('loading') : t('unavailable'))
        : (short ? money : `${money} · ${percentText(plan)}`)
      const aria = plan === null
        ? (busy ? t('ariaLoading') : t('ariaFailed'))
        : t('aria', { left: money, percent: percentText(plan) })

      const content = [
        h('div', { key: 'head', className: 'sgq-head' },
          h('span', { className: 'sgq-head-title' },
            h(Gauge, { percent, size: 15 }),
            t('title')),
          h('span', { className: 'sgq-head-value' }, percentText(plan))),
        h('div', { key: 'rule', className: 'sgq-rule', 'aria-hidden': true }),
      ]

      for (const [index, item] of plans.entries()) {
        const name = typeof item.name === 'string' && item.name !== '' ? item.name : t('planFallback')
        const period = typeof item.period === 'string' ? item.period : ''
        content.push(h('div', { key: `plan-${index}`, className: 'sgq-plan' },
          h('div', { className: 'sgq-plan-head' },
            h('span', { className: 'sgq-plan-name' }, name),
            h('span', { className: 'sgq-plan-period' }, period)),
          isNumber(item.percent)
            ? h('div', { className: 'sgq-bar' },
              h('div', {
                className: 'sgq-bar-fill',
                'data-tone': toneOf(item.percent),
                style: { width: `${Math.min(100, Math.max(0, item.percent))}%` },
              }))
            : null,
          h('dl', { className: 'sgq-rows' },
            h('dt', null, t('used')),
            h('dd', null, formatMoney(item.used, item.currency)),
            h('dt', null, t('total')),
            h('dd', null, formatMoney(item.total, item.currency)),
            h('dt', null, t('remaining')),
            h('dd', { 'data-strong': 'true' }, formatMoney(item.remaining, item.currency)))))
      }

      const account = data !== null && typeof data === 'object' && data.account !== null
        && typeof data.account === 'object' ? data.account : null
      if (account !== null && typeof account.email === 'string') {
        const who = typeof account.handle === 'string' ? `${account.handle} · ${account.email}` : account.email
        content.push(h('div', { key: 'account', className: 'sgq-account' }, who))
      }

      if (store.status === 'error') {
        content.push(h('div', { key: 'error', className: 'sgq-error' },
          h('p', null, store.error === null ? t('failure') : store.error),
          h('button', {
            type: 'button',
            className: 'sgq-retry',
            disabled: busy,
            onClick: () => { void read(true) },
          }, t('retry'))))
      }

      content.push(
        h('div', { key: 'foot', className: 'sgq-foot' },
          h('span', { className: 'sgq-stamp' }, t('updated', { time: timeText(data) })),
          h('button', {
            type: 'button',
            className: 'sgq-refresh',
            disabled: busy,
            onClick: () => { void read(true) },
          }, busy ? t('refreshing') : t('refresh'))),
        h('div', { key: 'hint', className: 'sgq-hint' }, t('auto', { minutes: AUTO_MINUTES })),
      )

      const panelNode = open && placement !== null
        ? ReactDOM.createPortal(
          h('div', {
            ref: panel,
            className: 'sgq-panel',
            role: 'dialog',
            'aria-label': t('title'),
            style: { left: `${placement.left}px`, bottom: `${placement.bottom}px`, width: `${placement.width}px` },
          }, content),
          document.body,
        )
        : null

      return h('span', { className: 'sgq-anchor' },
        h('button', {
          ref: button,
          type: 'button',
          className: 'sgq-pill',
          'data-tone': tone,
          'aria-haspopup': 'dialog',
          'aria-expanded': open ? 'true' : 'false',
          'aria-label': aria,
          onClick: () => { setOpen(!open) },
        },
        h('span', { className: 'sgq-icon' }, h(Gauge, { percent, size: compact ? 16 : 14 })),
        compact ? null : h('span', null, label)),
        panelNode)
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'stepgo-quota: dictionaries')

        // Re-render the seats when the page language changes; `t` reads the
        // active locale at call time.
        ctx.effect(() => ctx.locale.subscribe(() => { emit() }), 'stepgo-quota: locale changes')

        if (typeof document !== 'undefined') {
          ctx.effect(() => {
            const style = document.createElement('style')
            style.setAttribute('data-stepgo-quota-style', '')
            style.textContent = css
            document.head.appendChild(style)
            return () => { style.remove() }
          }, 'stepgo-quota: styles')
        }

        ctx.effect(() => {
          const timer = setInterval(() => { void read(false) }, INTERVAL_MS)
          return () => { clearInterval(timer) }
        }, 'stepgo-quota: auto refresh')

        ctx.effect(() => ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock', id: 'stepgo-quota', order: 6, locale: NS,
        }, function StepgoQuotaPill(props) {
          return h(QuotaSeat, { t: props.t, compact: false, short: false })
        })), 'stepgo-quota: composer seat')

        ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action', id: 'stepgo-quota', order: 60, locale: NS,
        }, function StepgoQuotaFooter(props) {
          return h(QuotaSeat, { t: props.t, compact: !props.wide, short: true })
        })), 'stepgo-quota: sidebar seat')
      },
    }
  },
})
