# AI 额度

在 iPhone 桌面查看 Codex、Antigravity 和 Claude 的剩余百分比。中号小组件同时列出 5 小时和每周额度，大号增加重置时间。点开脚本可以查看各组的采集时间和进度条。

## 在 iPhone 上使用

1. 使用与 Mac 相同的 iCloud 账号，在 Scripting 中选择 iCloud 脚本存储。
2. 打开「AI 额度」（AI Quota），首次运行时如有提示，允许访问文件。已经同步到脚本列表时无需导入。使用本地脚本存储时可单独导入 [AI Quota.scripting](./AI%20Quota.scripting)，仍需允许 Scripting 访问 iCloud。
3. 长按桌面空白处，选择编辑、添加小组件，找到 Scripting，添加中号小组件。长按小组件，选择编辑小组件，将脚本设为「AI 额度」。参数留空。

Mac 在登录时和每 15 分钟更新一次。Mac 休眠、断网、iCloud 传输和 iOS 调度都会影响更新时间。小组件请求每 15 分钟刷新一次，实际时间由系统决定。超过 45 分钟的读数标为旧数据。读取时已过重置时间会显示「待更新」。破折号表示缺少对应时间窗口。

## 数据来源

- Codex 使用本机 app-server 的 `account/rateLimits/read`，显示 Codex 主额度。
- Antigravity 使用 `agy usage --json`，按客户端的额度组展示。小号中的 AG Gemini 和 AG C/G 分别代表 Gemini 和 Claude/GPT。后者只计算 Antigravity 内的用量。
- Claude 使用本机 Claude Code 的[状态栏额度字段](https://code.claude.com/docs/en/statusline)。在 Mac 上登录后，用以下命令启动需要同步的交互式会话。

```sh
claude auth login
claude-quota
```

`claude-quota` 只为本次会话指定状态栏，保留全局设置。若命令不在 PATH 中，运行 `~/.local/bin/claude-quota`。收到含额度信息的回复后，下一次同步会显示最近一次发生变化的读数。普通 `claude` 会话不会更新这个读数，未返回额度的套餐或登录方式可能一直显示「等待会话」。未登录时显示「未登录」。

## 在新 Mac 上安装

需要 Node.js 22.18 或更高版本、Scripting 的 iCloud 脚本目录、可在终端运行的 `codex`、`agy` 和 `claude`。在仓库根目录执行一次 `node mac/install.mjs`。安装器遇到同名脚本、程序目录、命令或 LaunchAgent 会停止。已安装的 Mac 无需重复执行。

安装器复制独立的程序和脚本，更新仓库不会自动改变安装内容。客户端自行管理登录凭据。同步程序只向 Scripting 的 iCloud 目录写入 `AI Quota.json`，其中包含分组名称、额度、时间及状态。Claude 快照保存在本机程序目录中。无需在手机输入密钥。

在 Mac 上立即查询并检查同步任务可运行

```sh
node "$HOME/Library/Application Support/AI Quota/main.mjs" sync
launchctl print "gui/$(id -u)/local.scripting.ai-quota"
```

要停止自动同步，执行 `launchctl bootout "gui/$(id -u)" "$HOME/Library/LaunchAgents/local.scripting.ai-quota.plist"`，并将该 plist 移出 LaunchAgents 目录以避免下次登录时启动。安装的其他文件位于 `~/Library/Application Support/AI Quota`、`~/.local/bin/claude-quota` 和 Scripting 的 iCloud 目录（`scripts/AI Quota`、`AI Quota.json`）。

## 验证

`node --test test/*.test.mjs` 检查换算、错误隔离及显示边界。同步后运行 `node test/live.mjs`，检查实际 iCloud 快照的时间、可读性和敏感字段。该检查需要 Codex 和 Antigravity 已登录。

使用本机 Scripting 类型声明和 TypeScript 5.9 检查小组件，在仓库根目录执行

```sh
D=/Applications/Scripting.app/Wrapper/Scripting.app/Frameworks/ScriptingKit.framework/scripting-js/dts
tsc --strict --skipLibCheck --noEmit --target es2022 --lib es2022 --module esnext --moduleResolution bundler --jsx preserve --baseUrl "$D" "$D/global.d.ts" widget/*.tsx widget/data.ts
```

重新打包时进入 `widget` 目录执行 `zip -X -0 '../AI Quota.scripting' index.tsx widget.tsx data.ts script.json`。
