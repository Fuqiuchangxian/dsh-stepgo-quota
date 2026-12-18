/**
 * Host half of the StepGo quota bundle: runs the StepGo CLI's `usage` command
 * and serves its parsed reading over the authenticated `/api` fetch channel.
 * The Client half owns the pill and the dialog; it never runs a command itself.
 */

import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'

export const inject = ['connection']

/** Route the Client reads; the browser calls its document-relative form. */
const ROUTE = '/api/stepgo-quota'

const DEFAULTS = {
  binary: '',
  timeoutMs: 20000,
  cacheMs: 10000,
}

const ANSI_ESCAPE = /\x1B\[[0-9;]*[A-Za-z]/g
const BAR_CHARS = /[█▓▒░▏▎▍▌▋▊▉]/
const PERIOD_WORDS = [
  'month', 'week', 'day', 'quarter', 'year', 'annual',
  'daily', 'weekly', 'monthly', 'yearly', 'quarterly',
  'lifetime', 'forever', 'total', 'unlimited', 'one-time', 'trial',
  '月', '周', '日', '年', '季', '永久',
]

/**
 * Candidate executables in lookup order: an explicit `binary` wins, otherwise
 * the installer's shim locations, then the bare name resolved through PATH.
 * @param binary - configured executable, or an empty string.
 * @returns paths to try.
 */
function candidates(binary) {
  const configured = typeof binary === 'string' ? binary.trim() : ''
  if (configured !== '') return [configured]
  const home = homedir()
  if (process.platform === 'win32') {
    return [
      join(home, '.stepgo', 'bin', 'stepgo.exe'),
      join(home, '.local', 'bin', 'stepgo.exe'),
      'stepgo.exe',
      'stepgo',
    ]
  }
  return [
    join(home, '.stepgo', 'bin', 'stepgo'),
    join(home, '.local', 'bin', 'stepgo'),
    '/opt/homebrew/bin/stepgo',
    '/usr/local/bin/stepgo',
    'stepgo',
  ]
}

/**
 * Child environment with the shim directories prepended, so a Host launched
 * from the desktop dock finds the same `stepgo` a login shell would.
 * @returns environment for the child process.
 */
function childEnv() {
  const home = homedir()
  const pathKey = Object.keys(process.env).find(key => key.toUpperCase() === 'PATH') ?? 'PATH'
  const current = process.env[pathKey] ?? ''
  const extra = process.platform === 'win32'
    ? [join(home, '.stepgo', 'bin'), join(home, '.local', 'bin')]
    : [join(home, '.stepgo', 'bin'), join(home, '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin']
  const parts = [...extra, ...current.split(delimiter).filter(Boolean)]
  return { ...process.env, [pathKey]: parts.join(delimiter) }
}

/**
 * Run one candidate and resolve with its combined output.
 * @param file - executable path or bare name.
 * @param timeoutMs - kill deadline.
 * @returns the executable that ran and its stdout.
 */
function execOnce(file, timeoutMs) {
  return new Promise((resolve, reject) => {
    execFile(
      file,
      ['usage'],
      { timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024, env: childEnv(), windowsHide: true },
      (error, stdout, stderr) => {
        if (error) {
          const failure = new Error(
            (stderr || '').trim()
            || error.message
            || `stepgo usage failed with code ${String(error.code)}`,
          )
          failure.code = error.code
          reject(failure)
          return
        }
        resolve({ binary: file, stdout })
      },
    )
  })
}

/**
 * Try every candidate until one runs; a missing or unexecutable path moves on.
 * @param list - candidate executables.
 * @param timeoutMs - per-candidate deadline.
 * @returns the first successful run.
 */
async function runStepgo(list, timeoutMs) {
  let last
  for (const file of list) {
    try {
      return await execOnce(file, timeoutMs)
    } catch (error) {
      last = error
      const code = error && typeof error === 'object' ? error.code : undefined
      if (code === 'ENOENT' || code === 'EACCES') continue
      throw error
    }
  }
  const reason = last ? String(last.message || last) : 'stepgo was not found'
  throw new Error(`Could not run \`stepgo usage\`: ${reason}`)
}

/**
 * Split one amount chunk into its currency prefix and numeric value.
 * @param chunk - text such as ` ¥810.34`.
 * @returns currency and value, or null when no number is present.
 */
function readAmount(chunk) {
  if (typeof chunk !== 'string') return null
  const match = chunk.match(/([^0-9]*)([0-9][0-9,]*(?:\.\d+)?)/)
  if (!match) return null
  const value = Number(match[2].replace(/,/g, ''))
  if (!Number.isFinite(value)) return null
  return { currency: match[1].trim().slice(0, 4), value }
}

/**
 * Parse the human-readable `stepgo usage` report into plans and an account.
 * Unmatched lines are kept in `raw`, so a CLI format change stays debuggable.
 * @param text - command output.
 * @returns parsed reading.
 */
function parseUsage(text) {
  const raw = String(text ?? '').replace(ANSI_ESCAPE, '').replace(/\r/g, '').trim()
  let account = null
  const plans = []
  let current = null

  for (const original of raw.split('\n')) {
    const line = original.trim()
    if (line === '') continue

    if (account === null && line.startsWith('@')) {
      const [handle, email] = line.split('·')
      const name = (email ?? '').trim()
      account = { handle: handle.trim(), email: name === '' ? null : name }
      continue
    }

    if (BAR_CHARS.test(line) && line.includes('%')) {
      const percent = line.match(/[0-9]{1,3}\s*%/)
      const value = percent === null ? null : Number(percent[0].replace(/[^0-9]/g, ''))
      if (value !== null && Number.isFinite(value) && current !== null) {
        current.percent = Math.min(100, Math.max(0, value))
        continue
      }
    }

    if (line.includes('·') && !/Used|Total|Remaining/i.test(line)) {
      const [left, right] = line.split('·')
      const label = left.trim()
      const tail = right.trim()
      const period = PERIOD_WORDS.some(word => tail.toLowerCase().startsWith(word))
      if (label !== '' && !label.startsWith('@') && !label.includes('@') && period) {
        current = { name: label, period: tail, percent: null, used: null, total: null, remaining: null, currency: '' }
        plans.push(current)
        continue
      }
    }

    if (/Used|Total|Remaining/i.test(line)) {
      const part = line.match(/Used\s*(.*?)Total\s*(.*?)(?:·\s*Remaining\s*(.*))?$/i)
      if (part === null) continue
      const used = readAmount(part[1])
      const total = readAmount(part[2])
      const remaining = readAmount(part[3] ?? '')
      if (used === null && total === null && remaining === null) continue
      if (current === null) {
        current = { name: null, period: null, percent: null, used: null, total: null, remaining: null, currency: '' }
        plans.push(current)
      }
      const money = used ?? total ?? remaining
      current.used = used === null ? null : used.value
      current.total = total === null ? null : total.value
      current.remaining = remaining === null ? null : remaining.value
      current.currency = money === null ? '' : money.currency
    }
  }

  const plansOut = plans.map((plan) => {
    const percent = plan.percent !== null
      ? plan.percent
      : (plan.used !== null && plan.total !== null && plan.total > 0
        ? Math.round((plan.used / plan.total) * 100)
        : null)
    const remaining = plan.remaining !== null
      ? plan.remaining
      : (plan.used !== null && plan.total !== null ? plan.total - plan.used : null)
    return { ...plan, percent, remaining }
  })

  return { raw, account, plans: plansOut }
}

/**
 * Build the plugin.
 * @param ctx - Host context carrying Connection.
 * @param config - row configuration from `cordis.patch.yml`.
 */
export function apply(ctx, config) {
  const settings = { ...DEFAULTS, ...(config ?? {}) }
  const timeoutMs = Number(settings.timeoutMs) > 0 ? Number(settings.timeoutMs) : DEFAULTS.timeoutMs
  const cacheMs = Number(settings.cacheMs) >= 0 ? Number(settings.cacheMs) : DEFAULTS.cacheMs
  const binaries = candidates(settings.binary)

  let cache = null
  let cachedAt = 0
  let pending = null

  /**
   * Read the quota, reusing a recent reading unless a refresh is requested.
   * @param force - ignore the cache and run the command again.
   * @returns parsed reading plus run metadata.
   */
  function read(force) {
    if (!force && cache !== null && Date.now() - cachedAt < cacheMs) return Promise.resolve(cache)
    if (pending !== null) return pending
    pending = runStepgo(binaries, timeoutMs)
      .then(({ binary, stdout }) => {
        const reading = parseUsage(stdout)
        if (reading.plans.length === 0) {
          throw new Error('`stepgo usage` printed no recognizable plan')
        }
        cache = { ...reading, fetchedAt: new Date().toISOString(), binary }
        cachedAt = Date.now()
        return cache
      })
      .finally(() => { pending = null })
    return pending
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: ROUTE,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const force = new URL(request.url).searchParams.get('refresh') === '1'
      try {
        const value = await read(force)
        return Response.json({ ok: true, ...value }, {
          headers: { 'cache-control': 'no-store' },
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        return Response.json({ ok: false, error: message }, {
          status: 200,
          headers: { 'cache-control': 'no-store' },
        })
      }
    },
  }), 'stepgo-quota: usage route')
}
