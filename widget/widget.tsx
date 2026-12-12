import { Capsule, HStack, Image, Text, VStack, Widget, ZStack } from "scripting"
import { display, isStale, load, time, widgetLayout, type Row } from "./data"

type Layout = ReturnType<typeof widgetLayout>

function service(name: string) {
  if (name === "Codex") return { icon: "terminal.fill", color: "systemMint" } as const
  if (name === "Claude") return { icon: "sun.max.fill", color: "systemOrange" } as const
  return { icon: "sparkles", color: "systemBlue" } as const
}

function Name({ row, grid }: { row: Row, grid: Layout }) {
  const [provider, group] = row.name.split(" · ")
  const stale = row.at && isStale(row.at)
  const { icon, color } = service(provider)
  const compact = row.name.replace("Antigravity · ", "AG ").replace("Claude/GPT", "C/G")
  return <HStack spacing={grid.small ? 0 : 5} frame={{ maxWidth: "infinity", alignment: "leading" }}>
    {grid.small ? null : <Image systemName={icon} font={14} frame={{ width: 17 }}
      foregroundStyle={row.error ? "secondaryLabel" : color}/>}
    <Text font={grid.small ? 11 : grid.large ? 15 : 13} fontWeight="medium"
      lineLimit={1} minScaleFactor={0.7} foregroundStyle={row.error ? "secondaryLabel" : "label"}>
      {grid.small ? compact : provider}
    </Text>
    {group && !grid.small ? <Text font={grid.large ? 12 : 11} lineLimit={1} minScaleFactor={0.7}
      foregroundStyle="secondaryLabel">{group}</Text> : null}
    {stale ? <Text font={10} foregroundStyle="systemOrange">旧</Text> : null}
  </HStack>
}

function Value({ row, minutes, grid }: { row: Row, minutes: number, grid: Layout }) {
  const limit = row.windows.find(w => w.minutes === minutes)
  const text = display(limit)
  const active = limit && text !== "待更新"
  const stale = row.at && isStale(row.at)
  const low = active && limit.remaining <= 15
  const color = stale ? "systemGray" : low ? "systemOrange" : service(row.name).color
  const width = grid.column
  return <VStack spacing={grid.large ? 5 : 2} frame={{ width, alignment: "center" }}>
    <Text font={grid.small ? 11 : grid.large ? 17 : 14} fontWeight="semibold"
      lineLimit={1} minScaleFactor={0.7} monospacedDigit
      foregroundStyle={!active || stale ? "secondaryLabel" : low ? "systemOrange" : "label"}>
      {text}
    </Text>
    {active && grid.meters ? <ZStack alignment="leading">
      <Capsule fill="tertiarySystemFill" frame={{ width, height: 3 }}/>
      {limit.remaining > 0 ? <Capsule fill={color} frame={{ width: width * limit.remaining / 100, height: 3 }}/> : null}
    </ZStack> : null}
    {grid.large && active && limit.resetAt
      ? <Text font={11} lineLimit={1} minScaleFactor={0.7} foregroundStyle="secondaryLabel">{time(limit.resetAt, true)}</Text>
      : null}
  </VStack>
}

function Line({ row, grid }: { row: Row, grid: Layout }) {
  return <HStack spacing={grid.gap} frame={{ height: grid.rowHeight }}>
    <Name row={row} grid={grid}/>
    {row.error
      ? <Text font={grid.small ? 11 : 12} foregroundStyle="secondaryLabel" lineLimit={1}
          frame={{ width: 2 * grid.column + grid.gap, alignment: "center" }}>{row.error}</Text>
      : <HStack spacing={grid.gap}>
          <Value row={row} minutes={300} grid={grid}/>
          <Value row={row} minutes={10080} grid={grid}/>
        </HStack>}
  </HStack>
}

function Board({ rows, updatedAt }: { rows: Row[], updatedAt: number }) {
  const grid = widgetLayout(Widget.family, Widget.displaySize, rows.length)
  const stale = isStale(updatedAt)
  const stamp = <HStack spacing={3} foregroundStyle={stale ? "systemOrange" : "secondaryLabel"}>
    <Image systemName={stale ? "clock.badge.exclamationmark" : "arrow.triangle.2.circlepath"} font={10}/>
    <Text font={11} lineLimit={1} minScaleFactor={0.7} monospacedDigit>
      {(stale ? "延迟 " : "") + time(updatedAt, stale)}
    </Text>
  </HStack>
  const cell = { width: grid.column, alignment: "center" } as const
  return <VStack spacing={0} padding={{ horizontal: grid.horizontal, vertical: grid.vertical }}>
    <HStack spacing={grid.gap} frame={{ height: grid.header }}>
      <HStack spacing={7} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <Text font={grid.small ? 11 : 13} fontWeight="bold" lineLimit={1} minScaleFactor={0.75}>
          {grid.small ? "剩余" : "剩余额度"}
        </Text>
        {grid.small ? null : stamp}
      </HStack>
      <HStack spacing={grid.gap} font={grid.small ? 10 : 11} foregroundStyle="secondaryLabel">
        <Text frame={cell}>{grid.small ? "5h" : "5 小时"}</Text>
        <Text frame={cell}>每周</Text>
      </HStack>
    </HStack>
    {rows.map(row => <Line key={row.name} row={row} grid={grid}/>)}
    {grid.small ? <HStack frame={{ height: grid.footer }}>{stamp}</HStack> : null}
  </VStack>
}

async function main() {
  const result = await load()
  const content = typeof result === "string" ? <Text font="caption" padding={16}>{result}</Text> : <Board {...result}/>
  Widget.present(content, { policy: "after", date: new Date(Date.now() + 15 * 60000) })
}

main()
