---
version: "v1.77.0"
date: 2026-12-25
time: "10:40"
type: removal
description: 移除友链自动截图工作流、截图脚本与 public/assets/friends-shots/ 截图产物（友链页已不需要封面图）
---

## 友链自动截图整体移除

2026-12-12 友链页复刻成参考站版式后，前端已不再消费站点截图与状态徽标；这次把自动截图相关的产物与配置一并清掉：

- 删除 `.github/workflows/friend-screenshots.yml`（原每周日 3:23 全量补漏 + push `src/content/友链/**` 自动触发、提交 `public/assets/friends-shots/*.webp`）
- 删除 `scripts/友链截图/index.mjs` 脚本
- 删除 `public/assets/friends-shots/` 目录（60 张 webp，约 1.4MB）
- `package.json` 移除不再使用的 devDeps：`playwright`、`github-slugger`（同步更新 `pnpm-lock.yaml`）
- 同步更新 `CLAUDE.md` 第 0 / 2 / 3.5 / 15 / 16 节与 `docs/deploy-edgeone-pages.md` 中关于友链截图的说明

保留不动：`.github/workflows/friend-status.yml`、`scripts/友链状态检测/index.mjs` 与 `public/friends-status.json`（状态检测按站长要求先留着）。
