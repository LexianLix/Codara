<div align="center">
  <img src="docs/assets/codara-icon.png" width="96" height="96" alt="Codara Icon" />

  <h1>Codara · 构川</h1>

  <p>
    <strong>A Windows-first, local-first multi-agent software engineering lab uniting Code-OSS editing, ADE multi-agent collaboration, and isolated Git Worktree experiments.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Windows%20x64-201E1C?style=flat-square" alt="Windows-first" />
    <img src="https://img.shields.io/badge/Base-Code--OSS%201.146%20%2B%20Aexus%20Code-1A636E?style=flat-square" alt="Code-OSS + Aexus Code" />
    <a href="docs/DEVELOPMENT_LOG.md"><img src="https://img.shields.io/badge/Stage-Source%20Preview%20(24%20Tests%20Pass)-2B7A58?style=flat-square" alt="Source Preview" /></a>
    <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-MIT-52525B?style=flat-square" alt="MIT License" /></a>
  </p>

  <p>
    <a href="README.md">简体中文</a> ·
    <a href="#preview">Preview</a> ·
    <a href="#workbenches">Workbenches</a> ·
    <a href="#build-from-source">Build</a> ·
    <a href="docs/ARCHITECTURE.md">Architecture</a> ·
    <a href="CHANGELOG.md">Changelog</a> ·
    <a href="https://github.com/LexianLix/Codara/issues">Issues</a>
  </p>
</div>

---

> **One task, multiple competing implementations.** **Codara** builds on **Aexus Code** and **Code-OSS** to unify daily coding (**IDE**), multi-agent orchestration (**ADE**), and reproducible parallel experiments (**LAB**) in one local Windows workbench. Fork isolated Git worktrees from the same commit, attach explicit acceptance criteria to each attempt, and review every diff line by line.

---

## Preview

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/promo/aexus-19-ade-ide-mirror-symmetry-dark.png" alt="ADE and IDE mirror symmetry workbench" /><br /><sub><b>ADE ⇄ IDE Mirror Workbench</b> (upstream Aexus Code baseline)</sub></td>
    <td align="center" width="50%"><img src="docs/promo/aexus-14-multi-engine-live-agent-sessions-dark.png" alt="Multi-engine live agent sessions and diff verification" /><br /><sub><b>Multi-Engine Agent Sessions &amp; Live Diffs</b> (upstream baseline)</sub></td>
  </tr>
</table>

> **Current Status · Source Preview (Phase 1)**: Local Git experiment lifecycle, history tracking, and safe worktree cleanup are implemented and verified with **5 Windows Git integration tests** and **19 Electron workbench tests**. Full Windows installer packaging, Arena side-by-side comparison, and automated quality gates are on the [roadmap](docs/ROADMAP.md).

---

## Workbenches

```mermaid
flowchart LR
  HEAD["Local Git HEAD"] --> LAB["LAB · Parallel Experiments\nIsolated Worktrees + Acceptance Criteria"]
  LAB --> IDE["IDE · Code-OSS Editor\nDiff Review · Terminal · Debugger"]
  LAB --> ADE["ADE · Agent Collaboration\nTickets · Shared Whiteboards · Multi-Engine"]
  IDE -. Review &amp; Merge .-> HEAD
  ADE -. Deliver .-> HEAD
```

| Workbench | Role | Key Capabilities |
| :--- | :--- | :--- |
| **IDE** | Daily Engineering | Full Code-OSS 1.146 editor, terminal, debugger, Git integration, and extensions |
| **ADE** | Multi-Agent Collaboration | Inherited Aexus project views, agent orgs, Tickets, shared whiteboards, and engine adapters |
| **LAB** | Parallel Experiment Lab | Detached Git worktrees from committed `HEAD`, acceptance conditions, guarded removal, and audit history |

---

## Build from Source

Requires **Git for Windows**, **Node.js 24.22.1**, **pnpm 12.16.0**, **Python 3**, **MSVC C++ Build Tools**, and the **Windows SDK** ([Code-OSS prerequisites](https://github.com/microsoft/vscode/wiki/How-to-Contribute#prerequisites)):

```powershell
git clone https://github.com/LexianLix/Codara.git
cd Codara
.\scripts\aexus-env.ps1 pnpm install --frozen-lockfile
.\scripts\aexus-env.ps1 pnpm run build-fast
.\scripts\aexus-env.ps1 .\scripts\code.bat
```

<details>
<summary><strong>Run LAB Git Integration Tests Without Native Electron Toolchain</strong></summary>

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm -C build install --frozen-lockfile --ignore-scripts
pnpm run transpile-client
node --test test/codara-lab/experiments.test.mts
```

</details>

---

## Documentation, License & Credits

Explore [docs/PRODUCT_SPEC.md](docs/PRODUCT_SPEC.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/EXPERIMENT_SYSTEM.md](docs/EXPERIMENT_SYSTEM.md), [docs/SECURITY_MODEL.md](docs/SECURITY_MODEL.md), and [CONTRIBUTING.md](CONTRIBUTING.md).

MIT-licensed ([LICENSE.txt](LICENSE.txt)) based on Aexus Code commit `27643ec` and Code-OSS 1.146.0, preserving full upstream notices in [ThirdPartyNotices.txt](ThirdPartyNotices.txt).

---

<p align="center">
  <strong>More Independent Projects by <a href="https://myhexu.xyz/">Lexian</a></strong><br/>
  <sub>Desktop Workbenches &amp; Open Textbooks:</sub>
  <a href="https://github.com/LexianLix/Codara">Codara</a> ·
  <a href="https://github.com/LexianLix/foliora">Foliora</a> ·
  <a href="https://github.com/LexianLix/neiora">Neiora</a> ·
  <a href="https://github.com/LexianLix/OpenCS-Textbooks">OpenCS-Textbooks</a> ·
  <a href="https://github.com/LexianLix/asteria">Asteria</a><br/>
  <sub>Mobile Apps &amp; Acoustic Tools:</sub>
  <a href="https://github.com/LexianLix/ondune">Ondune</a> ·
  <a href="https://github.com/LexianLix/manxia">Manxia</a> ·
  <a href="https://github.com/LexianLix/echora">Echora</a> ·
  <a href="https://myhexu.xyz/hexu/">Hexu</a><br/>
  <sub>AI Engineering Systems:</sub>
  <a href="https://github.com/LexianLix/PromptMesh">PromptMesh</a> ·
  <a href="https://github.com/LexianLix/CodeVoyager">CodeVoyager</a>
</p>
