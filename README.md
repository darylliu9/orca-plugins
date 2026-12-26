# Daryl Orca Plugins

整理时间 2026-12-27-00:04（北京时间）

本仓库公开了 Daryl 为自己维护的两款 Orca 插件源码。每款插件都有独立的目录、清单、版本、测试和本机安装入口。

| 插件 | 版本 | 插件键 | 来源与许可 |
| --- | --- | --- | --- |
| [项目看板](plugins/project-board/README.md) | 0.3.4 | darylliu9.project-board | boge-si/orca-project-board 0.3.3，保留 [MIT 许可](plugins/project-board/LICENSE) |
| [Codex Project Bridge](plugins/codex-project-bridge/README.md) | 1.1.1 | darylliu9.codex-project-bridge | darylliu9 原作 1.1.0，原仓库未附独立许可 |

## 在仓库根目录安装

~~~powershell
npm.cmd --prefix ./plugins/project-board ci --ignore-scripts
npm.cmd --prefix ./plugins/project-board run build
orca plugin install ./plugins/project-board/dist/project-board --json
orca plugin install ./plugins/codex-project-bridge --json
~~~

核对每次安装的来源、版本与权限，按 Orca 提示使用对应指纹确认。打开右侧栏中的 Daryl 维护版，或运行以下命令。

~~~powershell
orca plugin open darylliu9.project-board --panel project-board
orca plugin open darylliu9.codex-project-bridge --panel codex-project-bridge
~~~

## 升级与回退

Orca 按插件键分别保存设置。切换前核对看板当前项目、分组、手动关联和共享状态，以及导入面板的语言。新旧键互不覆盖，关闭旧入口请用插件设置中的「停用」。回退时先停用对应维护版，再启用原来的 boge-si.project-board 或 local.codex-project-bridge。共用的 MCP 共享文件按项目保存，同时仅使用一个版本编辑分组。
