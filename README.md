<div align="center">
  <img src="docs/assets/codara-icon.png" width="96" height="96" alt="构川 Codara 图标" />

  <h1>构川 · Codara</h1>

  <p>
    <strong>面向 Windows 的本地优先多智能体软件工程实验室 —— 在同一工作台融合 Code-OSS 编辑器、ADE 多智能体协作与 Git Worktree 平行实验工坊。</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Windows%20x64-201E1C?style=flat-square" alt="Windows 优先" />
    <img src="https://img.shields.io/badge/Base-Code--OSS%201.146%20%2B%20Aexus%20Code-1A636E?style=flat-square" alt="Code-OSS + Aexus Code" />
    <a href="docs/DEVELOPMENT_LOG.md"><img src="https://img.shields.io/badge/Stage-Source%20Preview%20(24%20Tests%20Pass)-2B7A58?style=flat-square" alt="Source Preview" /></a>
    <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-MIT-52525B?style=flat-square" alt="MIT License" /></a>
  </p>

  <p>
    <a href="README_EN.md">English</a> ·
    <a href="#工作台预览">工作台预览</a> ·
    <a href="#三个工作台">三个工作台</a> ·
    <a href="#创建一次实验">快速上手</a> ·
    <a href="#从源码构建">从源码构建</a> ·
    <a href="#文档与贡献">工程文档</a> ·
    <a href="CHANGELOG.md">更新日志</a>
  </p>
</div>

---

> **同一个需求可以有多种实现方案。** **构川（Codara）**基于 **Aexus Code** 与 **Code-OSS**，将日常编码（**IDE**）、多智能体编排协作（**ADE**）与可追溯平行实验（**LAB**）收敛进同一个 Windows 本地桌面工作台。你可以从同一份 Git 提交一键派生多个独立 Worktree 实验、各自记录验收条件，再回到熟悉的编辑器逐行审查与合并最优改动。

---

## 工作台预览

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/promo/aexus-19-ade-ide-mirror-symmetry-dark.png" alt="ADE 与 IDE 镜像协同视图" /><br /><sub><b>ADE ⇄ IDE 镜像协同工作台</b>（上游 Aexus Code 基线界面）</sub></td>
    <td align="center" width="50%"><img src="docs/promo/aexus-14-multi-engine-live-agent-sessions-dark.png" alt="多引擎智能体并行会话与 Diff 校验" /><br /><sub><b>多引擎实时 Agent 会话 &amp; 远端 Patch 校验</b>（上游基线）</sub></td>
  </tr>
</table>

> **项目当前阶段 · 源码预览（Phase 1）**：已完成 Windows 本地 Git 实验服务、历史追溯与安全清理，通过 **5 项 Windows Git 集成测试**与 **19 项 Electron 工作台测试**。完整 Windows 安装包打包、Arena 并排对比与自动质量门禁处于下一阶段路线图，详见 [开发日志](docs/DEVELOPMENT_LOG.md) 与 [功能矩阵](docs/FEATURE_MATRIX.md)。

---

## 三个工作台

```mermaid
flowchart LR
  HEAD["本地 Git HEAD"] --> LAB["LAB · 平行实验工坊\n独立 Worktree + 验收条件 + 历史追溯"]
  LAB --> IDE["IDE · Code-OSS 编辑器\n逐行审查 · 集成终端 · 调试器"]
  LAB --> ADE["ADE · Agent 协作台\nTicket · 共享白板 · 多引擎编排"]
  IDE -. 对比与验收 .-> HEAD
  ADE -. 协作交付 .-> HEAD
```

| 工作台 | 核心定位 | 关键能力 | 当前状态 |
| :--- | :--- | :--- | :--- |
| **IDE** | 日常代码工程 | 完整 Code-OSS 1.146 编辑器、集成终端、调试器、Git 与扩展生态 | 已就绪 |
| **ADE** | 多智能体协作 | 继承 Aexus Code 的 Agent 项目视图、组织架构、Ticket、共享白板与多引擎适配器 | 已就绪 |
| **LAB** | 平行实验工坊 | 从同一本地 Git HEAD 一键派生隔离 Worktree，绑定验收条件，支持安全清理与全历史追溯 | Phase 1 已验证 |

---

## 创建一次实验

1. 在标题栏切换至 **LAB**，或通过命令面板运行 `LAB: Open Experiments`。
2. 点击 **New Experiment**，选择本地 Git 仓库、填写实验名称与可选验收条件。
3. 在 **History** 中展开实验记录，核对完整 Commit Hash、Git 版本、源路径与实验目录，点击 **Open Worktree** 在新窗口独立开发。
4. 完成后点击 **Remove Worktree** 清理工作区（存在未提交改动、忽略文件、额外分支或提交时将触发保护确认，清理后仍保留实验历史记录）。

> **安全边界说明**：实验基于已提交的 `HEAD` 派生，源目录未提交改动留在原处；Git Worktree 负责代码目录与索引隔离，进程及工具权限沿用本机环境约束。详见 [实验系统设计](docs/EXPERIMENT_SYSTEM.md) 与 [安全模型](docs/SECURITY_MODEL.md)。

---

## 从源码构建

Windows 完整桌面构建需要 **Git for Windows**、**Node.js 24.22.1**、**pnpm 12.16.0**、**Python 3**、**MSVC C++ Build Tools** 与 **Windows SDK**（参考 [Code-OSS 前置条件](https://github.com/microsoft/vscode/wiki/How-to-Contribute#prerequisites)）：

```powershell
git clone https://github.com/LexianLix/Codara.git
cd Codara
.\scripts\aexus-env.ps1 pnpm install --frozen-lockfile
.\scripts\aexus-env.ps1 pnpm run build-fast
.\scripts\aexus-env.ps1 .\scripts\code.bat
```

<details>
<summary><strong>免 Electron 编译环境：单独验证 LAB 本地 Git 集成测试</strong></summary>

可在缺少 MSVC/Electron 原生编译工具链的机器上直接运行临时仓库集成测试：

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm -C build install --frozen-lockfile --ignore-scripts
pnpm run transpile-client
node --test test/codara-lab/experiments.test.mts
```

</details>

---

## 文档与贡献

| 主题 | 文档入口 |
| :--- | :--- |
| 产品规划 | [产品规格](docs/PRODUCT_SPEC.md) · [功能矩阵](docs/FEATURE_MATRIX.md) · [路线图](docs/ROADMAP.md) |
| 架构与界面 | [上游分析](docs/UPSTREAM_ANALYSIS.md) · [系统架构](docs/ARCHITECTURE.md) · [界面规范](docs/UI_UX_SPEC.md) |
| 实验与安全 | [实验系统](docs/EXPERIMENT_SYSTEM.md) · [Agent 协议](docs/AGENT_PROTOCOL.md) · [安全模型](docs/SECURITY_MODEL.md) |
| 协作与日志 | [贡献指南](CONTRIBUTING.md) · [Agent 协作约定](AGENTS.md) · [开发日志](docs/DEVELOPMENT_LOG.md) |

欢迎通过 [Issues](https://github.com/LexianLix/Codara/issues) 提交反馈（请附 Windows 与 Git 版本及复现步骤，切勿包含密钥或私有路径）。安全漏洞请参考 [SECURITY.md](SECURITY.md)。

---

## 致谢与许可证

构川基于 [Aexus Code (`27643ec`)](https://github.com/Daijunfan/Aexus-Code/tree/27643ecdb82fdbc23829ed7b0141715c0050e0f3) 与 [Code-OSS 1.146.0](https://github.com/microsoft/vscode/tree/69047191fc427f2f92828279aae1d90d8eeda7ab)，感谢 Daijunfan、Microsoft 与上游社区贡献者。仓库采用 [MIT License](LICENSE.txt)，完整第三方声明见 [ThirdPartyNotices.txt](ThirdPartyNotices.txt)。

---

<p align="center">
  <strong><a href="https://myhexu.xyz/">Lexian</a> 独立作品矩阵</strong><br/>
  <sub>桌面工作台 &amp; 开源教材：</sub>
  <a href="https://github.com/LexianLix/Codara">构川 Codara</a> ·
  <a href="https://github.com/LexianLix/foliora">阅屿 Foliora</a> ·
  <a href="https://github.com/LexianLix/neiora">邻栖 Neiora</a> ·
  <a href="https://github.com/LexianLix/OpenCS-Textbooks">知序 OpenCS</a> ·
  <a href="https://github.com/LexianLix/asteria">Asteria</a><br/>
  <sub>移动应用 &amp; 声场：</sub>
  <a href="https://github.com/LexianLix/ondune">音潋 Ondune</a> ·
  <a href="https://github.com/LexianLix/manxia">漫匣 Manxia</a> ·
  <a href="https://github.com/LexianLix/echora">聆汐 Echora</a> ·
  <a href="https://myhexu.xyz/hexu/">禾序 Hexu</a><br/>
  <sub>AI 工程系统：</sub>
  <a href="https://github.com/LexianLix/PromptMesh">PromptMesh</a> ·
  <a href="https://github.com/LexianLix/CodeVoyager">CodeVoyager</a>
</p>
