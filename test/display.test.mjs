import assert from 'node:assert/strict'
import test from 'node:test'
import { display, parseSnapshot, isStale, widgetLayout } from '../widget/data.ts'

test('四行额度在截图尺寸及窄屏下保留边距、服务名称与等宽数字列', () => {
  for (const [family, width, height, inset, label, line] of [
    ['systemMedium', 344, 164, 16, 170, 27],
    ['systemMedium', 292, 141, 13, 134, 24],
    ['systemSmall', 141, 141, 10, 45, 18],
    ['systemLarge', 344, 360, 16, 140, 50],
  ]) {
    const grid = widgetLayout(family, { width, height }, 4)
    assert.ok(grid.horizontal >= inset)
    assert.ok(grid.column >= (family === 'systemSmall' ? 32 : 46))
    assert.ok(width - 2 * (grid.horizontal + grid.column + grid.gap) >= label)
    assert.ok(grid.rowHeight >= line)
    assert.ok(2 * grid.vertical + grid.header + grid.footer + 4 * grid.rowHeight <= height)
  }
})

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
