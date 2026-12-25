---
version: "v1.77.1"
date: 2026-12-25
time: "11:00"
type: improvement
description: /projects/ 导航页「我的网站」「常用网站」排到最前；CLAUDE.md §18.2 新增推送节流（EdgeOne 构建额度）
---

## 导航页分类顺序调整 + 推送节流规范

- 导航页（`/projects/`）分类顺序：`src/pages/projects.astro` 的 `CATEGORY_META` 里「我的网站」`order: -10`、「常用网站」`order: -9`，左栏与内容区分区（共用 `sortedCategories`）都变成「我的网站」→「常用网站」→ 其余分类（其余分类 order 值不动，相对顺序不变）
- `CLAUDE.md` 新增 §18.2「推送节流（EdgeOne 构建额度）」：push main 会触发 EdgeOne Pages 自动构建并消耗每月额度，日常改动尽量攒批/合并成一次推送，不要每完成一个小任务就 push；验证仍按 §18.1 分级，紧急修复可单独推但事后说明
- `AGENTS.md` 部署与收尾两处同步加了一句推送节流提醒（含推送前先 `git fetch`，`origin/main` 前进时先 rebase）
