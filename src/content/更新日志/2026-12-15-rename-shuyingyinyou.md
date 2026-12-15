---
version: "v1.72.2"
date: 2026-12-15
time: "17:10"
type: improvement
description: 内容目录「影视」更名为「书影音游」，覆盖书籍、影视、音乐、游戏四类；同步脚本、文档与插件路径一并更新
---

## 目录更名

- Obsidian 源库 `blog/影视/` → `blog/书影音游/`（只保留 `book` / `anime`）
- 博客仓 `src/content/影视/` → `src/content/书影音游/`（`book` / `anime` / `music` / `game` 全保留）
- 集合键仍是 `bangumi`，页面路由（`/movies-games/`、`/books/`、`/music/`）和界面文案不变

## 同步更新

- `src/content.config.ts` 的 bangumi `base`、根 `.gitignore` 放行目录
- `scripts/lib/content-sync.mjs` 同步范围与 `scripts/.content-sync-state.json` 基线 key
- `scripts/下载影视/index.py`、`scripts/下载音乐/fetch-lrc.py` 的输出目录
- `scripts/README.md`、`docs-site/guide/{content,structure,pages}.md`、`CLAUDE.md`、`AGENTS.md`、Obsidian 库 `AGENTS.md`
- AstrBot BlogWriter 的落盘路径与测试断言、`博客站同步` skill 三处留存（生效 skill / 库内副本 / 使用说明）
