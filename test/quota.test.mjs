import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { fromUsed, fromFraction, claudeWindows, collect } from '../mac/quota.mjs'

test('已用百分比和剩余比例方向相反，未知值不能当成满额', () => {
  assert.equal(fromUsed(0), 100)
  assert.equal(fromUsed(100), 0)
  assert.equal(fromFraction(0), 0)
  assert.equal(fromFraction(1), 100)
  assert.equal(fromFraction(0.13611222803592682), 13.6)
  for (const invalid of [undefined, null, '0', -1, NaN, Infinity, 101]) {
    assert.throws(() => fromUsed(invalid))
    assert.throws(() => fromFraction(invalid))
  }
})

test('Claude 缺少额度时不产生读数，状态栏只投影额度字段', () => {
  assert.deepEqual(claudeWindows({}), [])
  assert.throws(() => claudeWindows({ five_hour: { used_percentage: null } }))
  const [window] = claudeWindows({ seven_day: { used_percentage: 100, resets_at: 1797657279 } })
  assert.deepEqual(window, { minutes: 10080, remaining: 0, resetAt: 1797657279000 })
})

test('单个客户端不可用时独立报告，拒绝将原始异常传到 iCloud', async () => {
  const [row] = await collect('Claude', () => readFileSync('missing-client-do-not-export'))
  assert.equal(row.name, 'Claude')
  assert.ok(row.error)
  assert.doesNotMatch(JSON.stringify(row), /missing-client|ENOENT/)
  assert.deepEqual(row.windows, [])
})
