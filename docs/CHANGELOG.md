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
