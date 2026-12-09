# 路线图

## 第一阶段

核定 Aexus 与 Code-OSS 来源，形成 Codara 品牌配置和 LAB 的本地实验闭环。以真实 Windows Git 作为代码隔离、历史和清理的验收工具。Windows 原生构建与桌面联调结果记录于[开发日志](DEVELOPMENT_LOG.md)。

## 第二阶段

1. 在具备 MSVC 和 Windows SDK 的环境跑通桌面客户端、原生扩展与打包，验证 IDE/ADE/LAB 切换、终端、项目画布、原生目录选择和实验窗口。
2. 恢复上游测试所需的可追溯文档样本，修复有证据的 Windows 兼容问题。测试 Aexus-Codara 数据路径与现有 SSH 和 Agent 鉴权。
3. 在受控本地环境接入一个真实适配器、事件存储和一种真实 Quality Gate。运行记录包含退出状态、时长、证据和缺失指标。

## 后续

- 用独立环境管理运行边界，评估 Windows、WSL2、Docker 和专用 SSH 主机对比。再加入 Time Machine、Observatory 与 Arena 的基线和候选比较。
- 在可测试的权限、停止和预算约束下引入平等、竞争与流水线模式。待规则稳定后开放 Flow 的混合拓扑。
- 按真实使用场景增量加入 Code Atlas、Visual Studio、Agent Studio、Project Memory 和 Explore。
