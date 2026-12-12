import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cloud } from '../mac/quota.mjs'
import { display, parseSnapshot } from '../widget/data.ts'

const raw = readFileSync(join(cloud, 'AI Quota.json'), 'utf8')
const { updatedAt, rows } = parseSnapshot(raw)
assert.ok(Date.now() - updatedAt < 30 * 60000)
assert.doesNotMatch(raw, /@|token|password|cookie|email|account|bearer|\/Users\//i)
assert.ok(rows.some(r => r.name === 'Claude'))
for (const name of ['Codex', 'Antigravity']) {
  assert.ok(rows.some(r => r.name.startsWith(name) && r.windows.length > 0))
}
for (const row of rows) {
  console.log(row.name, row.error ?? row.windows.map(w => display(w)).join(' / '))
}
