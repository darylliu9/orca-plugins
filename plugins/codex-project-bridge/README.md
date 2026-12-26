# Codex Project Bridge（Daryl 维护版）

整理时间 2026-12-27-00:04（北京时间）

维护版 1.1.1 从默认 Codex Desktop 实例批量添加本地项目到 Orca。侧栏预选已展开的项目，支持按名称或路径筛选、手动勾选及全选。

Import local projects from Codex Desktop into Orca. Start with expanded projects, pick a few folders by name or path, or add everything that is available. Daryl maintains this plugin for personal use and shares its source in the public `darylliu9/orca-plugins` repository.

[中文说明](#中文说明) · [本机安装与回退](../../README.md)

## Install

Use Orca Desktop **1.4.315 or newer** and Codex Desktop on the same machine. Run this command in the plugin directory. The publisher is **darylliu9**.

~~~sh
orca plugin install . --json
~~~

Review the access shown by Orca. The CLI prints the approval command for that exact release. On Linux, use `orca-ide` in place of `orca`. Windows has been tested with Orca 1.4.315. macOS and Linux support is unverified.

Open the right sidebar panel from Plugins or run the following command.

~~~sh
orca plugin open darylliu9.codex-project-bridge
~~~

## Import projects

1. Expand the projects you want in Codex Desktop. Open the panel or press **Refresh** to rescan and reset the selection. Choose **中文** or **EN** to switch languages.
2. Check the proposed paths and types. **Expanded**, **Select all**, **Clear** and **Import selected** apply only to visible matches. Clear the search field to work with all projects. Hidden selections are preserved.
3. Press **Import selected**. Each batch rechecks up to four paths against the current project lists, then registers each path individually. **Stop after this batch** keeps earlier successes. Failed projects stay selected for retry. Refresh after a timeout or interruption.

Orca registers the existing directories. The plugin makes no requests to clone repositories, initialize Git, create branches or worktrees, launch agents, or transfer conversations. A project with multiple roots appears once per directory. Aliases of the same directory are merged. The plugin checks for a local `.git` directory or file, including linked worktrees. Other paths are added as ordinary folders. Existing Orca projects and inaccessible paths are disabled.

## Local access and compatibility

The trusted worker runs with your OS account's privileges. It reads selected settings from `~/.codex/.codex-global-state.sqlite` in read-only mode, checks local paths and calls `orca repo list` and `orca repo add` with `--environment local`. Only the interface language preference is saved by the plugin. There is no telemetry or external service in the plugin.

The default profile is the current OS user's `~/.codex`. If the SQLite file is absent, the plugin reads the legacy `.codex-global-state.json` file. Codex Desktop's internal settings may change. A missing expansion flag leaves a project unchecked. If the panel is empty, open a local project in Codex Desktop and refresh. If the CLI is unavailable, check the Orca CLI installation and restart Orca. When reporting issues, redact personal paths and keep your Codex state files private.

## 中文说明

安装需要 Orca Desktop 1.4.315 或更高版本。本目录是 Daryl 维护版，发布者标识为 **darylliu9**，基于 darylliu9/codex-project-bridge 1.1.0 的提交 810a80916fe1af22f444743157408b2fce7b389e。原作者为 darylliu9，原始仓库未附独立许可证。先从稳定目录安装，根据 Orca 显示的版本与权限完成审批。Windows 已实测，macOS 和 Linux 尚待实机验证。

1. 在 Codex 中展开常用项目，打开 Orca 同名右侧栏。右上角可切换中英文。点击刷新会重新读取默认实例并重置勾选。
2. 无搜索条件时，「全选」覆盖所有可导入目录。搜索时只选择、清空或导入当前匹配项，隐藏选项会保留。清除搜索可查看完整选择。
3. 点击「导入选中项目」。每批最多 4 个目录，逐项添加。可在当前批次结束后停止。失败项保留勾选，修复后可重试。遇到超时或中断时，刷新核对进度。

插件以当前用户权限运行，通过本机 Orca CLI 登记目录。已有项目及不可访问目录会禁用，同一真实目录的多个别名会合并。目录本身含 `.git` 文件或目录时按 Git 项目处理，其余按普通文件夹处理。插件只处理项目入口，分支、工作树、会话和项目文件由原应用管理。

默认读取当前系统用户的 `~/.codex`，优先使用只读 SQLite，库文件缺失时兼容旧版 JSON。展开标记缺失时可手动勾选。反馈问题时请隐去私人路径，并保留本地状态文件在自己的电脑上。

## Development

Orca loads TypeScript directly. The plugin has no runtime npm dependencies. Run the tests and mocked panel scenarios from this plugin directory.

~~~sh
orca plugin validate .
orca plugin test .
orca plugin check .
~~~

Optional type checking uses generated Orca definitions and local development dependencies.

~~~sh
orca plugin types .
npm install --prefix .orca --no-save --no-package-lock --ignore-scripts typescript@5.9.3 @types/node@24
.orca/node_modules/.bin/tsc --noEmit
~~~
