# 功能矩阵

| 区域 | 当前源码状态 | 验收状态 |
| --- | --- | --- |
| IDE 编辑器、终端、调试、Git、扩展 | 直接沿用 Code-OSS 及 Aexus 接线 | 客户端及扩展转译覆盖。桌面交互见开发日志 |
| ADE 项目、组织树、Ticket、白板、CLI、SSH | 保留上游实现与协议，默认收紧权限 | 上游部分测试有 Windows 或缺失文件问题。真实 Agent 和 SSH 待验收 |
| LAB Experiments | 原生入口、真实 Git Worktree、实验条件与历史 | Windows Git 集成验证。桌面链路见开发日志 |
| Arena | 后续以相同基线和条件运行独立候选 | 规划 |
| Time Machine | 后续按事件与可恢复文件检查点回放 | 规划 |
| Code Atlas | 后续利用语言服务和分析器显示依赖与修改影响 | 规划 |
| Visual Studio | 后续集成预览、元素定位、视觉比较及回归 | 规划 |
| Flow | 后续提供任务拓扑、并行、条件、循环和人工批准 | 规划 |
| Agent Studio | 沿用 ADE 适配器，LAB 能力、角色和权限配置待接入 | 规划 |
| Project Memory | 后续管理设计决策、文档及来源 | 规划 |
| Explore | 后续提供默认只读的开源研究 | 规划 |
| Observatory | 后续汇总真实的事件、用量、错误和测试结果 | 规划 |
| Quality Gates | 当前存储文本条件，实际执行和证据收集待接入 | 数据契约 |
| Environment | 继承 Aexus 终端和 SSH 接线，LAB 使用本地 Git | WSL2、Docker、远程实验及 SDK 管理待实现 |
