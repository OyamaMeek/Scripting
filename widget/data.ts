import type { WidgetDisplaySize, WidgetFamily } from "scripting"

export type Limit = { minutes: number, remaining: number, resetAt: number | null }
export type Row = { name: string, at?: number, windows: Limit[], error?: string }
type Snapshot = { updatedAt: number, rows: Row[] }

function positive(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
}

function validLimit(value: unknown): value is Limit {
  if (!value || typeof value !== "object") return false
  const w = value as Partial<Limit>
  return positive(w.minutes) && typeof w.remaining === "number"
    && w.remaining >= 0 && w.remaining <= 100 && (w.resetAt === null || positive(w.resetAt))
}

function validRow(value: unknown): value is Row {
  if (!value || typeof value !== "object") return false
  const row = value as Partial<Row>
  if (typeof row.name !== "string" || !row.name || !Array.isArray(row.windows)) return false
  if (row.error !== undefined) return typeof row.error === "string" && !!row.error && !row.windows.length
  return positive(row.at) && row.windows.length > 0 && row.windows.every(validLimit)
}

export function parseSnapshot(text: string): Snapshot {
  const data = JSON.parse(text) as Partial<Snapshot> | null
  if (!positive(data?.updatedAt) || !Array.isArray(data.rows) || !data.rows.length
    || !data.rows.every(validRow)) throw new Error("额度文件格式无效")
  return { updatedAt: data.updatedAt, rows: data.rows }
}

export function isStale(at: number, now = Date.now()) {
  return now - at > 45 * 60000
}

export function display(w?: Limit, now = Date.now()) {
  if (!w) return "—"
  if (w.resetAt && w.resetAt <= now) return "待更新"
  return w.remaining + "%"
}

export function time(at: number, date = false) {
  const d = new Date(at)
  const pad = (n: number) => String(n).padStart(2, "0")
  const prefix = date ? (d.getMonth() + 1) + "/" + d.getDate() + " " : ""
  return prefix + pad(d.getHours()) + ":" + pad(d.getMinutes())
}

export function widgetLayout(family: WidgetFamily, size: WidgetDisplaySize, rows: number) {
  const small = family === "systemSmall"
  const large = family === "systemLarge" || family === "systemExtraLarge"
  const narrow = size.width < 330
  const horizontal = small ? 10 : narrow ? 13 : 16
  const vertical = small ? 10 : large ? 16 : size.height < 155 ? 9 : 12
  const column = small ? 33 : large ? 68 : narrow ? 46 : 52
  const gap = small ? 3 : narrow ? 10 : 16
  const header = small ? 20 : large ? 32 : 24
  const footer = small ? 18 : 0
  const rowHeight = Math.floor((size.height - 2 * vertical - header - footer) / rows)
  return { small, large, horizontal, vertical, column, gap, header, footer, rowHeight, meters: !small && rowHeight >= 24 }
}

export async function load(): Promise<Snapshot | string> {
  try {
    if (!FileManager.isiCloudEnabled) return "请为 Scripting 开启 iCloud"
    const path = FileManager.iCloudDocumentsDirectory + "/AI Quota.json"
    if (!FileManager.isiCloudFileDownloaded(path)) {
      if (!await FileManager.downloadFileFromiCloud(path)) return "等待 iCloud 下载额度文件"
    }
    const raw = await FileManager.readAsString(path)
    return parseSnapshot(raw)
  } catch {
    return "无法读取额度，请在 Scripting 中运行「AI 额度」并检查 iCloud 同步"
  }
}
