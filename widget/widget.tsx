import { HStack, Spacer, Text, VStack, Widget } from "scripting"
import { display, isStale, load, time, type Row } from "./data"

const small = Widget.family === "systemSmall"
const large = Widget.family === "systemLarge" || Widget.family === "systemExtraLarge"
const width = small ? 36 : 62

function Value({ row, minutes }: { row: Row, minutes: number }) {
  const w = row.windows.find(item => item.minutes === minutes)
  const text = display(w)
  const dim = !w || text === "待更新" || (row.at && isStale(row.at))
  return <VStack spacing={2} alignment="trailing" frame={{ width }}>
    <Text font={small ? "caption2" : "subheadline"} fontWeight="semibold"
      lineLimit={1} minScaleFactor={0.6} monospacedDigit
      foregroundStyle={dim ? "secondaryLabel" : w.remaining <= 15 ? "systemOrange" : "label"}>
      {text}
    </Text>
    {large && w?.resetAt && text !== "待更新"
      ? <Text font="caption2" lineLimit={1} minScaleFactor={0.65} foregroundStyle="secondaryLabel">{time(w.resetAt, true)}</Text>
      : null}
  </VStack>
}

function Line({ row }: { row: Row }) {
  const name = small ? row.name.replace("Antigravity · ", "AG ").replace("Claude/GPT", "C/G") : row.name
  const stale = row.at && isStale(row.at)
  return <HStack spacing={small ? 2 : 6}>
    <Text font={small ? "caption2" : "footnote"} fontWeight="medium" lineLimit={1} minScaleFactor={0.55}>
      {name + (stale ? " · 旧" : "")}
    </Text>
    <Spacer minLength={0}/>
    {row.error
      ? <Text font="caption" foregroundStyle="secondaryLabel">{row.error}</Text>
      : <HStack spacing={small ? 2 : 6}>
          <Value row={row} minutes={300}/>
          <Value row={row} minutes={10080}/>
        </HStack>}
  </HStack>
}

async function main() {
  const result = await load()
  const content = typeof result === "string" ? <Text font="caption">{result}</Text> :
    <VStack spacing={small ? 4 : large ? 18 : 6} alignment="leading">
      <HStack spacing={small ? 2 : 6} font="caption2" foregroundStyle="secondaryLabel">
        <Text fontWeight="semibold">{small ? "剩余" : "AI 剩余额度"}</Text>
        <Spacer minLength={0}/>
        <Text frame={{ width, alignment: "trailing" }}>{small ? "5h" : "5 小时"}</Text>
        <Text frame={{ width, alignment: "trailing" }}>每周</Text>
      </HStack>
      {result.rows.map(row => <Line key={row.name} row={row}/>)}
      <Text font="caption2" foregroundStyle={isStale(result.updatedAt) ? "systemOrange" : "secondaryLabel"} lineLimit={1} minScaleFactor={0.65}>
        {(isStale(result.updatedAt) ? "同步延迟 " : "同步 ") + time(result.updatedAt, isStale(result.updatedAt))}
      </Text>
    </VStack>
  Widget.present(content, { policy: "after", date: new Date(Date.now() + 15 * 60000) })
}

main()
