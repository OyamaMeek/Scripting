## [2026-12-12 13:41] 在 iPhone 查看三项 AI 服务的额度

- **需求/问题描述**
  > 由 Mac 每 15 分钟同步 Codex、Antigravity、Claude 额度到 Scripting 小组件，保留 Claude 全局设置。

- **实际实现的功能与改动**
  - 新增本机查询、按组展示剩余额度及重置时间、iCloud 同步、可选 Claude 会话命令和独立导入包。
  - 已安装 LaunchAgent。首次后台运行退出码为 0。iCloud 确认脚本和快照已上传。
  - 5 项测试、TypeScript 检查、实时快照检查、安装文件比对和 ZIP 校验通过。Claude Code 未登录，未验证登录后的真实额度和 iPhone 实机界面。

- **涉及文件**
  - `mac/{quota.mjs,main.mjs,install.mjs,claude-quota}`
  - `widget/{data.ts,index.tsx,widget.tsx,script.json}`、`AI Quota.scripting`
  - `test/{quota.test.mjs,display.test.mjs,live.mjs}`
  - `README.md`、`.gitignore`、`memory/*.md`、`docs/CHANGELOG.md`

- **Git 提交** `900fa46 feat: 用 Mac 同步 AI 额度到 Scripting 小组件`

---

## [2026-12-12 13:58] 调整 AI 额度小组件排版

- **需求/问题描述**
  > 改善用户截图中的文字贴边、数字列偏移和信息拥挤问题。

- **实际实现的功能与改动**
  - 按小组件尺寸设置内边距和行高，表头与数值共用居中列。中大号将同步时间移入标题行，增加服务图标和剩余进度条。
  - 6 项测试、TypeScript 检查、真实快照读取、导入包和安装内容比对通过。iCloud 已确认上传 1.0.1，未验证新版实机渲染。

- **涉及文件**
  - `widget/{widget.tsx,data.ts,script.json}`、`AI Quota.scripting`、`test/display.test.mjs`
  - `memory/{gotchas,plan,progress,verify}.md`、`docs/CHANGELOG.md`

- **Git 提交** `702aed3 fix: 改善 AI 额度小组件的边距和数字列排版`

---

## [2026-12-25 20:09] 取消本机额度自动同步

- **需求/问题描述**
  > 停止 AI 额度自动任务。
- **实际实现的功能与改动**
  - 卸载本机 LaunchAgent，将配置移至程序目录备份。保留脚本、小组件和最近一次快照。
  - launchctl 已查不到该服务，登录启动目录中已无对应配置，备份通过 plutil 检查。
- **涉及文件**
  - `memory/progress.md`、`docs/CHANGELOG.md`
- **Git 提交** `16be037 docs: 记录本机额度自动同步已停用`

---
