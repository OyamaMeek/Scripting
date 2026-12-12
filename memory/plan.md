# AI 额度

1. Mac 并行查询 Codex app-server 和 agy usage。Claude 读取登录状态和用户主动启动的 Claude Code 会话状态栏数据，不修改全局配置。只保留额度、分组、时间及固定错误提示。
2. 将快照原子写入 Scripting 的 iCloud Documents。独立脚本提供桌面小组件及详情页，区分缺失、过期、重置和未登录。
3. 安装到本机用户目录及 iCloud scripts，使用 LaunchAgent 登录时及每 15 分钟同步。保留原脚本，提供可独立导入的压缩包及使用说明。
