# How to Use Mira · Mira 开发者中英双语实战指南（v0.1.2）

> **⚠️ 非官方社区实战教程 / Unofficial Community Guide**  
> 本项目是由开发者与 Vibe Coder 社区维护的 **非官方** Mira 使用指南（MIT 开源协议），与 Mirasim, Inc. / Mira 官方无隶属关系。  
> This is an **unofficial community-authored field guide** for Mira and is not affiliated with Mirasim, Inc. / [mira.pro](https://mira.pro).
>
> - **目标部署站点 Live Site**: `https://how-to-use-mira.pages.dev` (Cloudflare Pages)
> - **官方主页 Official Site**: [https://mira.pro](https://mira.pro)

---

## 为什么做这份实战教程？ / Why This Field Guide?

[Mira](https://mira.pro)（原 Mirasim，2026-12-02 更名）是一个多人智能体工作台（Multiplayer AI Agent Workspace），支持零侵入运行 **Claude Code、Codex、Kimi Code、DSH、Pi、Antigravity、Qwen Code、ZCode、Grok Build、OpenCode、MiniMax Code** 共 **11 种原生 Agent**，提供 **AFV 本地明文落盘隐私**、多账号轮换、**2×–5× Mira Credits 实时竞价**、`/goal` 任务图编排、**Space Network**、**Mira Bot**、**35 平台 Live Data** 与 **`mirasim ui-cli`** 全量 JSON 控制。

本教程站点同步至 **`Mira v0.1.2`（2026-12-31 连发 `v0.1.1`、`v0.1.2` 两版，无独立 `v0.1.0` 条目；2027-01-01 同步；9 厂商 29 模型目录于 2026-12-31 复核无变动）**，重点补齐官网菜单说明缺少的 **14 篇代码仓端到端实操指南（28 MDX）** 与 **6 个定制交互工具**（另含通用通关进度条）：

1. **`MiraSetupWizard`**：30 秒按系统（macOS / Windows / Linux / 无头 `install.sh`）、迁移来源（Orca / Conductor / T3 Code / OpenCode / `CC Switch`）与计费路线生成校验命令；
2. **`BillingQuotaCalculator`**：对比自有订阅多号轮换（`$0` 平台费）、BYO API Key 与 Mira Credits（`2×–5×` 竞价 + 个人 Plus `$19/30 天` 加赠 `50%` 回本测算），醒目标注三源互不自动回落红线；
3. **`WorkflowSimulator`**：演练运行中引导（含 `v0.0.893+` Pi 实时纠偏）、中途切 Agent 与 `v0.1.1+` 智能体用量耗尽自动切换续跑、跨设备模型同步、Fork Tree 分叉回退与脏 Worktree 删除拦截；
4. **`SpaceSandboxAdvisor`**：选型本机免费 E2EE（`1+3+100`）/ 空间 Plus / 托管云空间，并核查 macOS Seatbelt / Linux `bubblewrap+socat+setpriv` / Windows 限制；
5. **`SkillMcpGenerator`**：一键生成 `.mirasim/skills`、自定义 MCP + `mcp health` 探活与 35 平台 Live Data 实战模板；
6. **`MiraCheatSheetExplorer`**：全量检索 `mirasim` 与 `ui-cli` 实战命令、快捷键与隐私遥测关闭三件套，配合 `localStorage`（`how-to-use-mira-progress`）记录 14 篇通关进度。

---

## 14 篇中英双语目录 / Curriculum (28 MDX)

| 模块 Module | 中文路径 (`zh`) | English Path (`en`) | 焦点内容 Focus |
| --- | --- | --- | --- |
| **1. 导览 Overview** | `/zh/docs/` | `/en/docs/` | AFV 本地落盘隐私、11 原生 Agent、Mira vs Orca vs Cursor vs Conductor |
| **2. 安装与迁移** | `/zh/docs/getting-started/install-and-migrate/` | `/en/docs/getting-started/install-and-migrate/` | `MiraSetupWizard`、SHA-256 校验安装、强制登录、Orca/Conductor/`CC Switch` 迁移 |
| **3. 账号与计费** | `/zh/docs/getting-started/accounts-and-billing/` | `/en/docs/getting-started/accounts-and-billing/` | `BillingQuotaCalculator`、多号轮换、BYO Key、2×–5× Credits、新「倍率 ×」列、Plus 回本与礼品卡规则 |
| **4. 会话与 Worktree** | `/zh/docs/core/sessions-and-worktrees/` | `/en/docs/core/sessions-and-worktrees/` | `WorkflowSimulator`、中途切 Agent、Pi 实时纠偏、Fork/Rewind 与脏树护栏 |
| **5. 视图与灵动岛** | `/zh/docs/core/views-workspace-and-island/` | `/en/docs/core/views-workspace-and-island/` | 7 大视图、粘贴 Git 克隆、Git 图谱、全景画布、HTML 批注与 macOS Turn Island |
| **6. `/goal` 与自动化** | `/zh/docs/core/goals-and-automations/` | `/en/docs/core/goals-and-automations/` | `/goal` 四阶段验收、Windows 限制与最短 10 分钟 Cron / `--command` |
| **7. 空间与沙盒** | `/zh/docs/core/spaces-and-sandboxes/` | `/en/docs/core/spaces-and-sandboxes/` | `SpaceSandboxAdvisor`、Space Network 10 台组网、Seatbelt / `bubblewrap` 边界 |
| **8. Mira Bot 与助手** | `/zh/docs/advanced/mira-bot-and-assistants/` | `/en/docs/advanced/mira-bot-and-assistants/` | Bot 协调器（仅 Claude Code/Codex）、助手市场、`T-1…` 下钻与本机群聊 |
| **9. Skills / MCP / Live Data** | `/zh/docs/advanced/skills-mcp-and-live-data/` | `/en/docs/advanced/skills-mcp-and-live-data/` | `SkillMcpGenerator`、`.mirasim/skills`、`mcp health`、60+ 连接器与 35 平台数据 |
| **10. Computer Use 与发布** | `/zh/docs/advanced/computer-use-and-apps/` | `/en/docs/advanced/computer-use-and-apps/` | 三种浏览器隔离模式、TCC 权限、空间应用与公开空间 0 抽成发布 |
| **11. CLI / `ui-cli` / 手机端** | `/zh/docs/advanced/cli-uicli-and-mobile/` | `/en/docs/advanced/cli-uicli-and-mobile/` | `mirasim` 与 `ui-cli` JSON 协议、声明式 `config` 树、`mira.pro/spaces` 与手机闭环 |
| **12. 五大实战剧本** | `/zh/docs/recipes/real-world-playbooks/` | `/en/docs/recipes/real-world-playbooks/` | 5 套真实代码仓端到端可复制 SOP |
| **13. 更新雷达** | `/zh/docs/reference/whats-new/` | `/en/docs/reference/whats-new/` | `v0.0.859 → v0.1.2` 重点变更与目录兼容说明 |
| **14. 速查与 FAQ** | `/zh/docs/reference/cheatsheet-and-faq/` | `/en/docs/reference/cheatsheet-and-faq/` | `MiraCheatSheetExplorer`、全量命令/快捷键与 8 大避坑 FAQ |

---

## 本地开发与 Cloudflare Pages 部署 / Local Dev & Deployment

本站采用 **Next.js 16 + Fumadocs 16 + React 19 + Tailwind CSS v4** 纯静态导出（`output: 'export'`, `trailingSlash: true`, `NEXT_PUBLIC_BASE_PATH=""`），零服务端依赖：

```bash
# 1. 安装依赖（要求 Node.js 24+）
npm install

# 2. 启动本地开发服务器
npm run dev
# 访问 http://localhost:3000/zh/ 或 http://localhost:3000/en/

# 3. 类型校验与静态构建（生成 out/）
npx fumadocs-mdx && npx tsc --noEmit && npm run build
```

**Cloudflare Pages (`how-to-use-mira.pages.dev`) 绑定设置**：
- **Framework preset**: `Next.js (Static HTML Export)` / None
- **Build command**: `npm run build`
- **Build output directory**: `out`
- **Environment variable**: `NODE_VERSION=24`
- 缓存与安全响应头已通过 [`public/_headers`](./public/_headers) 配置，切勿配置 SPA 通配 `_redirects`。

---

## 开源协议 / License

[MIT License](./LICENSE) © 2026 uniqueann
