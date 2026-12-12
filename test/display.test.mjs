import assert from 'node:assert/strict'
import test from 'node:test'
import { display, parseSnapshot, isStale } from '../widget/data.ts'

test('损坏或空的快照不能显示为正常', () => {
  for (const input of ['null', '{}', '[]', '{"updatedAt":1,"rows":[]}', '{']) {
    assert.throws(() => parseSnapshot(input))
  }
})

test('到达重置时间隐藏旧值，未知的重置时间不影响有效读数', () => {
  const now = Date.now()
  assert.equal(display({ remaining: 0, resetAt: null }, now), '0%')
  assert.equal(display({ remaining: 13.6, resetAt: now + 1 }, now), '13.6%')
  assert.equal(display({ remaining: 13.6, resetAt: now }, now), '待更新')
  assert.equal(display(undefined, now), '—')
  assert.ok(isStale(now - 46 * 60000, now))
  assert.ok(!isStale(now - 14 * 60000, now))
})
