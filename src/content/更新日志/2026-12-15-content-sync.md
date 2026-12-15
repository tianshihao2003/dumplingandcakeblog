---
version: "v1.72.1"
date: 2026-12-15
time: "16:20"
type: improvement
description: 内容同步升级为三方同步，支持把 GitHub 远端改动拉回 Obsidian，并在同篇双改时停下报冲突
---

## 内容同步升级

- `pnpm sync` 改为三方同步（基线 `scripts/.content-sync-state.json`，仅本地）：只处理 Obsidian 源库保留的 `文章`、`动态`、`书影音游(book|anime)`，`页面/友链/导航/资源/足迹/更新日志` 与书影音游 `music/game` 只在博客仓维护，同步脚本不再碰它们
- 从 GitHub / PagesCMS 更新并 `git pull` 后，只有博客仓改过的文件会自动反写回 Obsidian 源库；只有源库改过的才推送到博客仓；两边同时改同一篇会列出冲突并退出、不覆盖任何一边
- 本地图片路径与图床 URL 先按 `.imagebed-cache.json` 归一成同一标识再比较，避免同一张图的两种写法被误判成冲突
- `pnpm images` 上传并改写图床 URL 后自动刷新同步基线；新增 `pnpm sync:dry` 预检
- 新增参数 `--clean` 同步源库删除；博客仓侧删除的文件会移入 Obsidian 库 `.trash/content-sync-<时间>/`，可恢复
