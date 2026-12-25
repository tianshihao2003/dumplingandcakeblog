---
version: "v1.78.0"
date: 2026-12-25
time: "11:40"
type: removal
description: 移除友链状态检测工作流、脚本与 public/friends-status.json（已无前端消费，却每天自动提交消耗 EdgeOne 构建额度）；朋友圈抓取 cron 从每 6 小时调成每天一次
---

## 停掉友链状态检测 + 朋友圈抓取改为每天一次

友链状态检测的产物 `public/friends-status.json` 自 2026-12-12 友链页复刻后前端就不再消费，但 `friend-status.yml` 仍每天 5:17 自动 commit 一次并触发 EdgeOne 构建。这次按站长要求一并清掉，同时把朋友圈抓取频率降下来：

- 删除 `.github/workflows/friend-status.yml`（原每天 5:17 检测友链延迟并自动提交 `public/friends-status.json`）
- 删除 `scripts/友链状态检测/index.mjs` 与 `public/friends-status.json`（全仓已无引用）
- `.github/workflows/friend-circle.yml` 的 schedule 从 `23 */6 * * *`（每 6 小时）改为 `23 6 * * *`（每天一次，UTC 06:23 = 北京时间 14:23，避开整点），`workflow_dispatch` 手动触发保留
- 同步更新 `CLAUDE.md` 第 0 / 2 / 3.5 节、`docs/deploy-edgeone-pages.md`、`docs-site/guide/{configs,pages}.md` 里关于友链状态检测与朋友圈抓取频率的说明
- 涉及文件：`.github/workflows/friend-status.yml`（删）、`scripts/友链状态检测/index.mjs`（删）、`public/friends-status.json`（删）、`.github/workflows/friend-circle.yml`
