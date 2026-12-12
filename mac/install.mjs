import { execFileSync } from 'node:child_process'
import { chmodSync, constants, copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { cloud, local } from './quota.mjs'

const label = 'local.scripting.ai-quota'
const plist = join(homedir(), 'Library/LaunchAgents', label + '.plist')
const widget = join(cloud, 'scripts/AI Quota')
const launcher = join(homedir(), '.local/bin/claude-quota')
const find = command => execFileSync('/usr/bin/which', [command], { encoding: 'utf8' }).trim()

if (process.platform !== 'darwin' || !existsSync(join(cloud, 'scripts'))) {
  throw new Error('请在 Mac 的 Scripting 中启用 iCloud 脚本存储')
}
for (const path of [plist, local, widget, launcher]) {
  if (existsSync(path)) throw new Error('已存在，未覆盖 ' + path)
}

const paths = ['node', 'codex', 'agy', 'claude'].map(find)
const config = {
  Label: label,
  ProgramArguments: [paths[0], join(local, 'main.mjs'), 'sync'],
  WorkingDirectory: local,
  EnvironmentVariables: { PATH: [...new Set(paths.map(path => dirname(path))), '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':') },
  RunAtLoad: true,
  StartInterval: 900,
  ProcessType: 'Background',
}
const xml = execFileSync('/usr/bin/plutil', ['-convert', 'xml1', '-o', '-', '--', '-'], {
  input: JSON.stringify(config),
})
for (const dir of [local, widget, dirname(plist), dirname(launcher)]) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
}
for (const file of ['main.mjs', 'quota.mjs']) {
  copyFileSync(join(import.meta.dirname, file), join(local, file), constants.COPYFILE_EXCL)
}
for (const file of ['data.ts', 'widget.tsx', 'index.tsx', 'script.json']) {
  copyFileSync(join(import.meta.dirname, '../widget', file), join(widget, file), constants.COPYFILE_EXCL)
}
copyFileSync(join(import.meta.dirname, 'claude-quota'), launcher, constants.COPYFILE_EXCL)
chmodSync(launcher, 0o755)
writeFileSync(plist, xml, { flag: 'wx', mode: 0o600 })
execFileSync('/bin/launchctl', ['bootstrap', 'gui/' + process.getuid(), plist], { stdio: 'inherit' })
console.log('已安装 AI 额度，后台任务每 15 分钟同步一次。')
