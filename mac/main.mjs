import { spawnSync } from 'node:child_process'
import { captureClaude, sync } from './quota.mjs'

const [mode, ...args] = process.argv.slice(2)
if (mode === 'capture') {
  captureClaude()
} else if (mode === 'claude') {
  const quote = text => "'" + text.replaceAll("'", "'\\''") + "'"
  const command = [process.execPath, process.argv[1]].map(quote).join(' ') + ' capture'
  const settings = JSON.stringify({ statusLine: { type: 'command', command } })
  const child = spawnSync('claude', ['--settings', settings, ...args], { stdio: 'inherit' })
  if (child.error) throw child.error
  process.exitCode = child.status ?? 1
} else if (mode === 'sync') {
  const snapshot = await sync()
  console.log(JSON.stringify(snapshot))
  if (snapshot.rows.every(row => row.error)) process.exitCode = 1
} else {
  throw new Error('请指定 sync 或 claude')
}
