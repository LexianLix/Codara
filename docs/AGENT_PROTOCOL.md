# Agent 协议

LAB 的第一阶段数据契约位于 `src/vs/platform/codaraLab/common/experimentTypes.ts`。ADE 现有 Ticket、白板权限、进程协议和独立引擎适配器继续在原有路径工作。LAB 当前没有向模型提交任务的入口。

| 类型 | 关联与含义 |
| --- | --- |
| `ICodeBaseline` | 源仓库、完整 Git 提交、可选源 ref 和采集时间。 |
| `IExperiment` | 实验 ID、基线、工作区状态、环境版本、条件与历史时间。 |
| `IExperimentTask` | 归属实验，携带可审核的任务指令和条件。 |
| `IExperimentRun` | 关联实验、任务、适配器、模型、工作目录和基线，包含运行状态与时间。 |
| `IExperimentEvent` | 按运行 ID 与序号组织状态、消息、工具和测试摘要。 |
| `IExperimentResult` | 逐项关联验收条件与证据，并记录可取得的用时、Token 和费用。 |

只有实验记录由第一阶段持久化。未来的适配器各自处理引擎发现、运行、取消和能力报告，控制面负责授权、预算、停止条件和事件顺序。需要支持队列、幂等执行、重启恢复及人工介入。成本、模型版本或 Token 缺失时写入 `null`，验收状态使用 `not-run` 或 `unavailable` 区分未执行和无法取证。

与 ADE 连接时，映射 `experimentId`、`runId` 与实际 `projectId`、`agentId`、Ticket。Worktree 路径与提交作为运行授权的一部分。写操作从已授权身份和任务派生，保留 Ticket 与白板现有管辖规则。实验运行可以在其他架构的隔离环境中实现，渲染端不得直接调用系统 shell。
