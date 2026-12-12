import { HStack, List, Navigation, NavigationStack, ProgressView, Script, Section, Spacer, Text, VStack, Widget } from "scripting"
import { display, isStale, load, time, type Row } from "./data"

function Details({ row }: { row: Row }) {
  return <Section header={<Text>{row.name}</Text>}>
    {row.error ? <Text foregroundStyle="secondaryLabel">{row.error}</Text> : null}
    {row.windows.map(w => {
      const title = w.minutes === 300 ? "5 小时" : w.minutes === 10080 ? "每周" : w.minutes + " 分钟"
      const remaining = display(w)
      return <VStack key={w.minutes} spacing={6} alignment="leading">
        <HStack>
          <Text>{title}</Text>
          <Spacer/>
          <Text fontWeight="semibold" monospacedDigit>{remaining}</Text>
        </HStack>
        {remaining !== "待更新" ? <ProgressView value={w.remaining} total={100}
          tint={w.remaining <= 15 ? "systemOrange" : "systemTeal"}/> : null}
        <Text font="caption" foregroundStyle="secondaryLabel">
          {w.resetAt ? time(w.resetAt, true) + " 重置" : "未提供重置时间"}
        </Text>
      </VStack>
    })}
    {row.at ? <Text font="caption" foregroundStyle={isStale(row.at) ? "systemOrange" : "secondaryLabel"}>
      {(isStale(row.at) ? "旧数据 · " : "采集于 ") + time(row.at, true)}
    </Text> : null}
    {row.name === "Claude" ? <Text font="caption" foregroundStyle="secondaryLabel">
      请在 Mac 登录 Claude Code，用额度工具启动会话。收到支持额度的回复后，数据随下一次同步更新。
    </Text> : null}
  </Section>
}

async function main() {
  const access = await Script.requestAccess(["fileSystem"])
  const result = access.includes("fileSystem") ? await load() : "请允许脚本读取 iCloud 文件"
  if (typeof result !== "string") Widget.reloadAll()
  await Navigation.present({
    element: <NavigationStack>
      <List navigationTitle="AI 剩余额度">
        {typeof result === "string" ? <Text>{result}</Text> :
          <Section>
            <Text foregroundStyle={isStale(result.updatedAt) ? "systemOrange" : "secondaryLabel"}>
              {(isStale(result.updatedAt) ? "同步延迟 · " : "Mac 同步于 ") + time(result.updatedAt, true)}
            </Text>
          </Section>}
        {typeof result !== "string" ? result.rows.map(row => <Details key={row.name} row={row}/>) : null}
      </List>
    </NavigationStack>,
  })
}

main().finally(Script.exit)
