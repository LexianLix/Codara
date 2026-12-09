# 开发日志

## 2026-12-07 · 第一阶段

在 `D:\project\software` 检出 Aexus Code 的固定提交 `27643ecdb82fdbc23829ed7b0141715c0050e0f3`，创建本地分支 `codara/phase-1`，保留原有仓库引用。对照导入的 Code-OSS 源码，梳理 ADE 工作台、Agent、Ticket、白板、IPC 和 SSH 路径。产品配置建立 Codara 标识，保留上游授权与第三方声明。

新增 LAB 侧栏、本地 Git 实验服务、历史、清理与运行数据契约。LAB 选择用户指定的本地仓库。每个实验绑定已提交 HEAD，保存 detached worktree 信息和验收条件。Windows 实测中修复了从当前工作区发起 `git worktree remove` 导致的权限拒绝，清理操作以源仓库为 Git 上下文。

### Windows 环境

Git for Windows 2.47.1、Python 3.13.1 和 OpenSSH 可用。系统 PATH 首选的 Node.js 24.19.0 与 pnpm 11.25.0 低于仓库要求，因此通过独立用户目录使用 Node.js 24.22.1 与 pnpm 12.16.0。没有检测到 MSVC C++ Build Tools 与 Windows SDK。已检测到 Docker CLI 和 WSL 的 Docker Desktop 发行版，尚未验证可运行的 Linux 或容器开发环境。

### 通过

| 检查 | 结果 |
| --- | --- |
| 根目录、`build` 与 `extensions` 锁文件安装 | `pnpm install --frozen-lockfile --ignore-scripts` 及子目录安装通过。此路径用于转译和静态检查。 |
| `pnpm run build-fast` | 客户端、资源、扩展与 Aexus Agent 扩展产物生成成功。全量构建和增量构建都通过。 |
| `pnpm run typecheck-client`、`pnpm run valid-layers-check` | 通过。 |
| LAB TypeScript ESLint 和视图 CSS Stylelint | 通过。 |
| `node --test test/codara-lab/experiments.test.mts` | 5 项通过。涵盖中文及空格路径、同基线并发请求、工作区与源仓库隔离、跨服务实例历史重读、事务中断后的清理重试、检测被替换的 Git 注册、避免外部过滤器、阻止删除未跟踪和忽略文件、暂存改动、索引标记、分支和 reflog 中的提交。 |
| 工作台 Electron 单元测试 | 19 项通过。使用固定版本 Electron 测试运行器执行模式、插件侧栏与 IDE 会话测试，覆盖 LAB 路由和权限默认值。 |

### 失败

| 检查 | 结果 |
| --- | --- |
| `pnpm install --frozen-lockfile` | pnpm 可执行版未传入上游要求的 `npm_config_node_gyp`。使用相同版本及打包的 node-gyp 直接执行前置检查，确认缺少受支持的 Windows C/C++ 工具链。 |
| `pnpm run electron` | Electron 43.8.6 已取得，准备程序因 Windows SDK 的 `signtool.exe` 缺失而退出。 |
| 用原始 Windows Electron 启动开发产物 | 使用独立测试配置目录启动。创建主窗口前发现 `@vscode/policy-watcher` 的原生绑定缺失，应用退出。 |
| ADE 平台 Node 测试 | 36 项通过、27 项待执行、15 项失败。失败包含缺少 SQLite 原生绑定、Windows 上监听测试用的 POSIX socket 路径失败，以及代理配置断言。 |
| Agent 扩展 Windows 测试 | 98 项通过、2 项跳过、10 项失败。换回固定提交的 `runtime.ts` 对照后，失败用例相同，包含缺失的 `Rebuild/` 文件、PATH 断言、模拟 SSH/POSIX 工具和 Pi 会话复用断言。 |

### 未验证

- 完整应用启动、安装包、系统对话框、桌面视图与真实 Git 服务连通后的人工操作。模式和布局已在 Electron 测试运行器验证，Git 集成独立实测。
- 真实 Agent 引擎鉴权、模型调用、SSH、WSL2、Docker、远程实验、不同分辨率及高对比主题。
- 独立运行环境的隔离、实验自动执行、Arena 和 Quality Gates 的结果收集。相关能力尚未接入。

### 下一阶段

先在装有 MSVC 和 Windows SDK 的环境建立可启动开发版，完成三工作台桌面冒烟、LAB 全链路和 ADE 数据路径验证。再引入首个有明确权限和停止条件的 LAB 运行适配器，以及可执行并保留真实结果的质量门槛。
