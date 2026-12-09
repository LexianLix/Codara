# Codara 仓库协作约定

- 把 Codara 实验逻辑放在 `src/vs/platform/codaraLab/`，桌面工作台入口放在 `src/vs/workbench/contrib/codaraLab/`。共用 Code-OSS 编辑器、终端、Git、窗口与控件能力。
- 通用协议使用纯数据类型。Git、运行、环境和文件变更由受限的桌面服务处理。保留 ADE 现有 IPC 与 Agent 插件的能力边界。
- 更新上游时记录确切提交并复查来源、署名、许可证与上游改动。保存实验工具、包版本和验证命令。未知指标使用 `null` 或明确的不可用状态。
- 从提交创建实验。把 Worktree 视为源代码隔离。需要执行不可信任务时，使用独立的运行环境与明确的权限限制。
- 合并、发布、删除分支、不可逆操作和扩大权限须获得用户授权。清理只针对指定实验并保留历史。相关边界见[安全模型](docs/SECURITY_MODEL.md)。
- 每次改变实验行为后运行 `pnpm run transpile-client`、`node --test test/codara-lab/experiments.test.mts` 与 `pnpm run typecheck-client`。记录实际成功、失败和未验证项。
