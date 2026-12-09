<p align="center">
  <img src="docs/assets/codara-mark.svg" width="88" height="88" alt="Codara 构川图标" style="border-radius: 20px;">
</p>

<h1 align="center">构川 · Codara</h1>

<p align="center"><strong>面向 Windows 的本地优先多智能体软件工程实验室</strong></p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-201E1C?style=flat-square" alt="Windows 优先">
  <img src="https://img.shields.io/badge/Architecture-Local--First-201E1C?style=flat-square" alt="本地优先">
  <a href="docs/DEVELOPMENT_LOG.md"><img src="https://img.shields.io/badge/Stage-Source%20Preview-201E1C?style=flat-square" alt="源码预览阶段"></a>
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-MIT-201E1C?style=flat-square" alt="MIT 许可证"></a>
</p>

<p align="center">
  <a href="README_EN.md">English</a> ·
  <a href="#三个工作台">三个工作台</a> ·
  <a href="#创建一次实验">创建一次实验</a> ·
  <a href="#从源码构建">从源码构建</a> ·
  <a href="CHANGELOG.md">更新日志</a> ·
  <a href="https://github.com/LexianLix/Codara/issues">问题反馈</a> ·
  <a href="https://myhexu.xyz/">作者主页</a>
</p>

> 同一个需求可以有多种实现。构川让你从同一份 Git 提交创建独立实验，记录各自的验收条件，再回到编辑器逐一检查每份改动。它基于 **Aexus Code** 与 **Code-OSS**，将日常编辑、Agent 协作与工程实验收敛进同一个本地桌面工作台。

**当前状态 · 源码预览**：第一阶段覆盖本地 Git 实验、历史追溯与安全清理，已通过 5 项 Windows Git 集成测试与 19 项 Electron 工作台测试。完整 Windows 安装包仍待验证，Arena 对比与自动质量验收处于规划阶段。详见 [开发日志](docs/DEVELOPMENT_LOG.md) · [功能矩阵](docs/FEATURE_MATRIX.md)。

## 三个工作台

```mermaid
flowchart LR
  HEAD["本地 Git HEAD"] --> LAB["LAB · 实验管理<br/>独立 Worktree + 验收条件"]
  LAB --> IDE["IDE · Code-OSS 编辑器<br/>逐行审查 / 终端 / 调试"]
  LAB --> ADE["ADE · Agent 协作台<br/>Ticket / 共享白板 / 多引擎"]
  IDE -. 验收对比 .-> HEAD
  ADE -. 协作交付 .-> HEAD
```

| 工作台 | 核心定位 | 关键能力 |
| --- | --- | --- |
| **IDE** | 日常代码工程 | 完整 Code-OSS 编辑器、集成终端、调试器、Git 与扩展生态 |
| **ADE** | 多智能体协作 | 沿用 Aexus Code 的 Agent 项目视图、组织关系、Ticket、共享白板与引擎适配器 |
| **LAB** | 平行实验工坊 | 从同一本地 Git 提交一键派生隔离 Worktree，沉淀验收条件与可追溯历史 |

## 创建一次实验

1. 从标题栏切换到 **LAB**，或在命令面板运行 **LAB: Open Experiments**。
2. 选择 **New Experiment**，指定本地 Git 仓库、实验名称和可选验收条件。
3. 在 **History** 中展开该实验，核对完整提交、Git 版本、源路径和实验目录。选择 **Open Worktree** 可在新窗口开发。
4. 用 **Remove Worktree** 清理已完成的实验。清理前需确认，存在改动、忽略文件、分支或其他提交的工作区会被保留。清理后仍可查阅历史。

实验使用已提交的 HEAD。源目录中的未提交改动留在原处，实验文件和历史记录保存在本机。Git Worktree 提供代码目录与索引隔离，进程和工具权限仍由本机环境管理。 [实验系统](docs/EXPERIMENT_SYSTEM.md) · [安全模型](docs/SECURITY_MODEL.md)

## 从源码构建

Windows 完整开发构建需要 Git for Windows、Node.js **24.22.1**、pnpm **12.16.0**、Python 3、MSVC C++ Build Tools 和 Windows SDK。 [Code-OSS 前置条件](https://github.com/microsoft/vscode/wiki/How-to-Contribute#prerequisites)

```powershell
git clone https://github.com/LexianLix/Codara.git
cd Codara
.\scripts\aexus-env.ps1 pnpm install --frozen-lockfile
.\scripts\aexus-env.ps1 pnpm run build-fast
.\scripts\aexus-env.ps1 .\scripts\code.bat
```

<details>
<summary><strong>单独验证 LAB 的 Git 服务</strong></summary>

以下流程在临时 Git 仓库中运行集成测试，可在缺少 Electron 原生编译工具的环境执行。

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm -C build install --frozen-lockfile --ignore-scripts
pnpm run transpile-client
node --test test/codara-lab/experiments.test.mts
```

</details>

## 文档与贡献

| 主题 | 文档 |
| --- | --- |
| 产品范围 | [产品规格](docs/PRODUCT_SPEC.md) · [功能矩阵](docs/FEATURE_MATRIX.md) · [路线图](docs/ROADMAP.md) |
| 工程与界面 | [上游分析](docs/UPSTREAM_ANALYSIS.md) · [架构](docs/ARCHITECTURE.md) · [界面规范](docs/UI_UX_SPEC.md) |
| 实验与权限 | [实验系统](docs/EXPERIMENT_SYSTEM.md) · [Agent 协议](docs/AGENT_PROTOCOL.md) · [安全模型](docs/SECURITY_MODEL.md) |
| 开发记录 | [贡献指南](CONTRIBUTING.md) · [协作约定](AGENTS.md) · [开发日志](docs/DEVELOPMENT_LOG.md) |

提交反馈时，请附 Windows 版本、Git 版本、复现步骤和实际结果。公开附件前请移除密钥、私有路径与仓库信息。安全问题请走私有报告入口。 [问题反馈](https://github.com/LexianLix/Codara/issues) · [安全报告](SECURITY.md)

## 致谢与许可证

构川是个人维护的开源项目，以 Aexus Code 提交 `27643ec` 为基线，继承 Code-OSS 1.146.0。感谢 Daijunfan、Microsoft 和上游贡献者。 [Aexus Code](https://github.com/Daijunfan/Aexus-Code/tree/27643ecdb82fdbc23829ed7b0141715c0050e0f3) · [Code-OSS](https://github.com/microsoft/vscode/tree/69047191fc427f2f92828279aae1d90d8eeda7ab)

仓库采用 [MIT 许可证](LICENSE.txt)，并保留[第三方声明](ThirdPartyNotices.txt)、[组件清单](cgmanifest.json)与[许可证清单](cglicenses.json)。外部 Coding Agent、扩展与模型服务适用各自许可及服务条款。

---

<p align="center">
  <strong><a href="https://myhexu.xyz/">Lexian</a> 独立作品矩阵</strong><br/>
  <sub>桌面工作台 &amp; 开源教材：</sub>
  <a href="https://github.com/LexianLix/Codara">构川 Codara</a> ·
  <a href="https://github.com/LexianLix/foliora">阅屿 Foliora</a> ·
  <a href="https://github.com/LexianLix/neiora">邻栖 Neiora</a> ·
  <a href="https://github.com/LexianLix/OpenCS-Textbooks">知序 OpenCS</a><br/>
  <sub>移动应用 &amp; 声场：</sub>
  <a href="https://github.com/LexianLix/ondune">音潋 Ondune</a> ·
  <a href="https://github.com/LexianLix/echora">聆汐 Echora</a> ·
  <a href="https://github.com/LexianLix/manxia">漫匣 Manxia</a> ·
  <a href="https://myhexu.xyz/hexu/">禾序 Hexu</a>
</p>
