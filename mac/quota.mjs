import { execFile, spawn } from 'node:child_process'
import { readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { promisify } from 'node:util'

const run = promisify(execFile)
const options = { timeout: 60000, killSignal: 'SIGKILL' }
export const cloud = join(homedir(), 'Library/Mobile Documents/iCloud~com~thomfang~Scripting/Documents')
export const local = join(homedir(), 'Library/Application Support/AI Quota')
const capture = join(local, 'claude.json')

export function save(path, value) {
  const temp = path + '.' + process.pid + '.new'
  writeFileSync(temp, JSON.stringify(value), { mode: 0o600, flag: 'wx' })
  renameSync(temp, path)
}

function percent(value) {
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError()
  return Math.round(value * 10) / 10
}

export function fromUsed(used) {
  return percent(100 - percent(used))
}

export function fromFraction(fraction) {
  if (!Number.isFinite(fraction)) throw new TypeError()
  return percent(fraction * 100)
}

function limit(minutes, remaining, resetAt) {
  if (!Number.isSafeInteger(minutes) || minutes <= 0) throw new RangeError()
  if (!Number.isSafeInteger(resetAt) || resetAt < 0) throw new RangeError()
  return { minutes, remaining, resetAt: resetAt || null }
}

function seconds(value) {
  if (value == null) return 0
  if (!Number.isFinite(value)) throw new TypeError()
  return value * 1000
}

function row(name, windows, at = Date.now()) {
  if (!windows.length || !Number.isSafeInteger(at) || at <= 0) throw new TypeError()
  return { name, at, windows: windows.sort((a, b) => a.minutes - b.minutes) }
}

function unavailable(name, error) {
  return [{ name, error, windows: [] }]
}

export async function collect(name, query) {
  try {
    const rows = await query()
    if (!rows.length) throw new TypeError()
    return rows
  } catch (error) {
    const reason = error.code === 'ENOENT' ? '缺少客户端' : error.killed ? '查询超时' : '查询失败'
    return unavailable(name, reason)
  }
}

async function codex() {
  const child = spawn('codex', ['app-server'], { ...options, stdio: ['pipe', 'pipe', 'ignore'] })
  const messages = createInterface({ input: child.stdout })
  const send = message => child.stdin.write(JSON.stringify(message) + '\n')
  const fail = error => child.stdout.destroy(error)
  child.on('error', fail)
  child.stdin.on('error', fail)
  try {
    send({ id: 1, method: 'initialize', params: { clientInfo: { name: 'ai_quota', version: '1.0' } } })
    for await (const line of messages) {
      const message = JSON.parse(line)
      if (message.error) throw new Error()
      if (message.id === 1) {
        send({ method: 'initialized' })
        send({ id: 2, method: 'account/rateLimits/read' })
      }
      if (message.id === 2) {
        const { rateLimitsByLimitId, rateLimits } = message.result
        const limits = rateLimitsByLimitId?.codex ?? rateLimits
        const windows = [limits.primary, limits.secondary].filter(Boolean).map(w =>
          limit(w.windowDurationMins, fromUsed(w.usedPercent), seconds(w.resetsAt)))
        return [row('Codex', windows)]
      }
    }
    throw new Error()
  } finally {
    messages.close()
    child.stdin.end()
    child.kill()
  }
}

async function antigravity() {
  const { stdout } = await run('agy', ['usage', '--json'], options)
  const { status, command } = JSON.parse(stdout)
  if (status !== 'SUCCESS' || command.name !== 'usage') throw new Error()
  return command.data.groups.map(group => {
    const names = { 'Gemini Models': 'Gemini', 'Claude and GPT models': 'Claude/GPT' }
    const label = Object.hasOwn(names, group.name) ? names[group.name] : group.name
    if (typeof label !== 'string' || !/^[\w .+()/&-]{1,64}$/.test(label)) throw new TypeError()
    const windows = group.buckets.map(w => {
      const minutes = w.window === 'weekly' ? 10080 : w.window === '5h' ? 300 : null
      return limit(minutes, fromFraction(w.remaining_fraction), w.reset_time ? Date.parse(w.reset_time) : 0)
    })
    return row('Antigravity · ' + label, windows)
  })
}

export function claudeWindows(limits) {
  return [['five_hour', 300], ['seven_day', 10080]].flatMap(([key, minutes]) => {
    const w = limits[key]
    return w == null ? [] : [limit(minutes, fromUsed(w.used_percentage), seconds(w.resets_at))]
  })
}

export function captureClaude() {
  const { rate_limits } = JSON.parse(readFileSync(0, 'utf8'))
  const windows = claudeWindows(rate_limits ?? {})
  if (!windows.length) return
  const prior = existsSync(capture) && JSON.parse(readFileSync(capture, 'utf8'))
  if (JSON.stringify(prior.windows) !== JSON.stringify(windows)) save(capture, row('Claude', windows))
  console.log(windows.map(w => (w.minutes === 300 ? '5h' : '7d') + ' 剩余 ' + w.remaining + '%').join('  ·  '))
}

async function claude() {
  const { stdout } = await run('claude', ['auth', 'status', '--json'], options).catch(error => {
    if (error.code === 1 && error.stdout) return error
    throw error
  })
  const { loggedIn } = JSON.parse(stdout)
  if (loggedIn === false) return unavailable('Claude', '未登录')
  if (loggedIn !== true) throw new TypeError()
  if (!existsSync(capture)) return unavailable('Claude', '等待会话')
  const { windows, at } = JSON.parse(readFileSync(capture, 'utf8'))
  return [row('Claude', windows.map(w => limit(w.minutes, percent(w.remaining), w.resetAt ?? 0)), at)]
}

export async function sync() {
  const groups = await Promise.all([
    collect('Codex', codex), collect('Antigravity', antigravity), collect('Claude', claude),
  ])
  const snapshot = { updatedAt: Date.now(), rows: groups.flat() }
  save(join(cloud, 'AI Quota.json'), snapshot)
  return snapshot
}
