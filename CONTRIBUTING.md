# 参与 Codara · 构川开发

通过 [GitHub Issues](https://github.com/LexianLix/Codara/issues) 报告缺陷或讨论功能。请说明实际行为、预期行为和复现步骤。Windows 构建问题请附 Windows、Git、Node.js、pnpm 版本和相关错误，发送前移除密钥及私有仓库信息。安全问题参见[安全报告](SECURITY.md)。

## 开发与验证

1. Fork 本仓库并拉取源码。Windows 工具链和启动命令见 [README](README.md#从源码构建)。
2. 在独立分支提交集中改动。实验服务放在 `src/vs/platform/codaraLab/`，LAB 视图放在 `src/vs/workbench/contrib/codaraLab/`。
3. 在修改实验生命周期、Git 调用或权限时，使用临时仓库验证。保留失败信息与复现命令。

```powershell
pnpm run transpile-client
pnpm run typecheck-client
node --test test/codara-lab/experiments.test.mts
```

提交 PR 时说明问题、实现和验证结果。涉及界面可附实机截图，涉及运行权限、Git 或 IPC 可参考[安全模型](docs/SECURITY_MODEL.md)和[仓库协作约定](AGENTS.md)。ADE 与 Code-OSS 的历史接线及测试入口见[上游分析](docs/UPSTREAM_ANALYSIS.md)和[固定版本的 Aexus Code 贡献指南](https://github.com/Daijunfan/Aexus-Code/blob/27643ecdb82fdbc23829ed7b0141715c0050e0f3/CONTRIBUTING.md)。
