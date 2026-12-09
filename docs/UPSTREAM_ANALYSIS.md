# 上游分析

## 版本与来源

| 角色 | 版本或提交 | 证据 |
| --- | --- | --- |
| Aexus Code 本次开发基线 | `27643ecdb82fdbc23829ed7b0141715c0050e0f3`（`main`，2026-11-26） | [固定源码](https://github.com/Daijunfan/Aexus-Code/tree/27643ecdb82fdbc23829ed7b0141715c0050e0f3) |
| Aexus Code 版本声明 | `product.json` 为 1.1.0，远程同名 tag 指向 `5ab3cd8a345271a4380f0b4ed9fc02622dee4b92` | [Tag](https://github.com/Daijunfan/Aexus-Code/tree/v1.1.0) |
| Aexus 首次导入 Code-OSS | `852663dea5f1cc9ab22b59dfdb063322792fb20c`，提交说明记录原始版本 1.146.0 和 Microsoft 提交 `69047191fc427f2f92828279aae1d90d8eeda7ab` | [导入提交](https://github.com/Daijunfan/Aexus-Code/commit/852663dea5f1cc9ab22b59dfdb063322792fb20c) · [Code-OSS 固定源码](https://github.com/microsoft/vscode/tree/69047191fc427f2f92828279aae1d90d8eeda7ab) |

检查时当前工作目录已有 `.git` 和指向 Aexus-Bot 的 `upstream`。Aexus Code 通过提交 SHA 抓取到独立的 `refs/remotes/aexus-code/main`，在本地创建 `codara/phase-1`。随后补全这条上游分支的开发历史，用导入提交做相对比较。原 Aexus-Bot 引用保留在本地。Codara 的公开 `main` 从 Aexus Code 基线继续开发。

## 源码归属

| 区域 | 导入后检查结论 |
| --- | --- |
| `src/vs/editor/` | Code-OSS 编辑器是主线。导入提交到固定基线仅有 `abstractCodeEditorService.ts` 改动。 |
| `extensions/git/`、调试工作台 | 两目录在上述相对比较中无文件差异。Codara 沿用其 Git 与调试入口。 |
| `src/vs/workbench/contrib/terminal/` | 以 Code-OSS 终端为基础。Aexus 加入项目路由、SSH 目标和终端网格，也更改部分布局与动作。 |
| `src/vs/workbench/contrib/workbenchMode/`、`services/workbenchMode/`、标题栏及项目导航 | Aexus 双模式及布局补丁。在 Codara 中增量注册 LAB。 |
| `src/vs/platform/ade/`、`src/vs/workbench/contrib/ade/`、`extensions/aexus-agents/` | Aexus 的控制面、项目画布、Agent 运行和 CLI 扩展。 |
| `src/vs/platform/codaraLab/`、`src/vs/workbench/contrib/codaraLab/`、`test/codara-lab/` | Codara 新增的实验接口、Git 服务、LAB 视图及集成测试。 |

使用 `git diff --name-status 852663de 27643ecd -- <目录>` 复查文件来源。上游已在 Code-OSS 路径内做过裁剪、主题、配置与布局改动，因此按目录和固定提交差异定位。

## 核心链路

| 能力 | 已阅读的源码与测试入口 |
| --- | --- |
| IDE/ADE 切换 | `titlebarPart.ts` 的分段控件 → `WorkbenchModeService` → 工作区模式键和 `WorkbenchModeLayoutContribution` → Explorer 或 ADE 视图容器。测试位于 `workbenchMode/test/browser`。 |
| ADE 项目与组织 | `adeProjectsService.ts` 管理 Project Page 选择，`adeEditorService.ts` 打开编辑器，`adeMissionCanvasRenderer.ts` 绘制关系。服务端用 `adeJurisdictionPolicy.ts` 检查单父级组织树、有连通约束的部门及可见域。 |
| 持久化与 Ticket | `adeControlCenterService.ts` 处理指令、Ticket 转派、outbox 和归档，`adeSqliteStore.ts` 使用 SQLite WAL 管理目录库及项目 `state.db`。浏览器用 `adeControlCenterIpc.ts` 获取状态。相关测试包括 `adeTicketLifecycleAndDestroyArchive.test.ts` 和 `adeJurisdictionAndDepartmentMath.test.ts`。 |
| 白板与共享资料 | `adeJurisdictionPolicy.ts` 判定白板访问，`adeControlCenterService.ts` 写入条目、便笺与授权，`adeDynamicStorageEngine.ts` 管理附件、校验、跨端传输与清理。 |
| CLI 与 Agent 通信 | `adeCliManifest.ts` 定义 45 个命令，`adeCliTransport.ts` 与 `adeControlServer.ts` 实现 challenge-response 双向 HMAC。Agent 运行槽按项目和 Agent 关联，通过本地 Unix socket、Windows 命名管道或 SSH 中继通信。相关测试在 `adeControlServer.test.ts` 及扩展 `test/`。 |
| 八种引擎 | `extensions/aexus-agents/src/` 中的 `claude.ts`、`codex.ts`、`acp.ts`、`kilo.ts`、`pi.ts` 等实现适配。Cloud Host 路径由 `cloudTransport.ts`、`adeCloudHostService.ts` 与 `adeCloudHostFileSystemProvider.ts` 贯通。 |

源码与文档存在可见偏差。上游 README 的 Windows 下载说明对应版本标签，公开 Releases 页面未列可下载发布。固定版本的若干测试依赖 `Rebuild/`，该目录未被跟踪。官方描述的功能须按源码和可复现测试逐项确认。 [上游 README](https://github.com/Daijunfan/Aexus-Code/blob/27643ecdb82fdbc23829ed7b0141715c0050e0f3/README.md) · [上游 Releases](https://github.com/Daijunfan/Aexus-Code/releases)

## 许可与品牌

仓库的 MIT 许可证含 Microsoft 和 Daijunfan 署名。Codara 保留上游声明、第三方声明、扩展许可和 Open VSX 配置。产品元数据使用 Codara 的应用名、应用数据目录、URI 协议与安装标识。Aexus 源码目录、协议标识和历史文档保留原名。现有图标以源码自带资源构建，安装器与独立图标等发布资产有待验证。
