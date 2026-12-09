<p align="center">
  <img src="docs/assets/codara-mark.svg" width="88" height="88" alt="Codara mark" style="border-radius: 20px;">
</p>

<h1 align="center">Codara · 构川</h1>

<p align="center"><strong>A Windows-first, local-first multi-agent software engineering lab</strong></p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-201E1C?style=flat-square" alt="Windows-first">
  <img src="https://img.shields.io/badge/Architecture-Local--First-201E1C?style=flat-square" alt="Local-First">
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/License-MIT-201E1C?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> ·
  <a href="#workbenches">Workbenches</a> ·
  <a href="#build-from-source">Build from source</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/LexianLix/Codara/issues">Issues</a>
</p>

Codara brings everyday development, agent collaboration, and engineering experiments into one desktop workbench built on Aexus Code and Code-OSS. Use a Git commit as a shared starting point, create independent experiment workspaces, and keep an acceptance condition with each experiment.

**Project status · Source preview.** Five Windows Git integration tests and nineteen Electron workbench tests have passed. Full Windows desktop startup and packaging await verification. Arena and automated quality gates are on the roadmap. [Development log](docs/DEVELOPMENT_LOG.md) · [Feature matrix](docs/FEATURE_MATRIX.md)

## Workbenches

| Workbench | What it provides |
| --- | --- |
| **IDE** | Code-OSS editing, terminal, debugging, Git, and extensions. |
| **ADE** | Aexus project views, agent organization, Tickets, shared whiteboards, and engine adapters. |
| **LAB** | Local Git experiments, isolated working trees and indexes, acceptance conditions, and history. |

In **LAB**, select **New Experiment** and choose a local Git repository. Codara records the committed HEAD and prepares a detached worktree. Expand a record in **History** to see its commit, paths, Git version, and acceptance condition. **Open Worktree** opens it in a separate window. **Remove Worktree** requires confirmation and preserves the history.

Git Worktree isolates the working directory and index. Processes run with the permissions of the local environment. [Experiment system](docs/EXPERIMENT_SYSTEM.md) · [Security model](docs/SECURITY_MODEL.md)

## Build from source

A Windows desktop build needs Git for Windows, Node.js **24.22.1**, pnpm **12.16.0**, Python 3, MSVC C++ Build Tools, and the Windows SDK. [Code-OSS prerequisites](https://github.com/microsoft/vscode/wiki/How-to-Contribute#prerequisites)

```powershell
git clone https://github.com/LexianLix/Codara.git
cd Codara
.\scripts\aexus-env.ps1 pnpm install --frozen-lockfile
.\scripts\aexus-env.ps1 pnpm run build-fast
.\scripts\aexus-env.ps1 .\scripts\code.bat
```

The [Chinese README](README.md#从源码构建) also gives a Git integration test path for machines without the Electron native compiler toolchain.

## Contributing and license

See the [contribution guide](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md), and [roadmap](docs/ROADMAP.md). Use [GitHub Issues](https://github.com/LexianLix/Codara/issues) for bugs and feature requests. Report security issues through the private channel described in [SECURITY.md](SECURITY.md).

Codara is MIT-licensed and preserves the notices of Daijunfan, Microsoft, and other contributors. It is based on Aexus Code commit `27643ec` and Code-OSS 1.146.0. [License](LICENSE.txt) · [Third-party notices](ThirdPartyNotices.txt) · [Upstream analysis](docs/UPSTREAM_ANALYSIS.md)
