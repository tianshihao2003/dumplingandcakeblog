---
version: "v1.73.3"
date: 2026-12-15
time: "18:00"
type: improvement
description: 全站评论区统一为文章同款 CommentSection UI，移除留言板/说说旧聊天室实现
---

## 全站评论区统一

检查确认此前评论区存在两套独立实现：
- 文章、友链、书架、影视与游戏、足迹、置顶说说、`/life/guestbook/` 使用 `src/components/comment/CommentSection.svelte`
- `/guestbook/` 使用 `features/GuestbookChat.svelte`，说说单条动态评论弹窗使用 `moments/MomentCommentChat.svelte`（复用 `guestbook-chat.css` 的聊天室 UI）

本次统一为同一套 `CommentSection`：

- `/guestbook/`：改为直接渲染共享 `Comment customPath="/guestbook/"`，沿用现有 43 条 Waline 评论。
- 说说评论弹窗：`MomentCommentChat.svelte` 重写为薄弹窗外壳，内部渲染共享 `CommentSection path="/moments/"`；保留点卡片评论按钮打开弹窗、Esc/遮罩关闭、引用当前动态提交（`contentPrefix`）的能力，弹窗 UI 与文章评论一致。
- `comment-api.ts`：展示时清理旧说说评论中的 `>>MOMENT>>…<<MOMENT<<` 引用标记和 `<!--moment-reply:…-->` 回复标记，旧数据也能正常渲染正文。
- 删除旧的 `GuestbookChat.svelte`、`GuestbookChatComposer.svelte`、`GuestbookChatMessage.svelte`、`GuestbookChatFallback.astro`、`styles/components/guestbook-chat.css`。
