---
version: "v1.75.0"
date: 2026-12-17
time: "22:30"
type: feature
description: 复刻明仔 my-blog 的全屏聊天室留言板，无页脚、消息区内部滚动、输入框固定底部
---

## 留言板全屏聊天室

按参考项目 `my-blog` 的留言板页面复刻：

- 恢复并接入 `GuestbookChat.svelte`、`GuestbookChatComposer.svelte`、`GuestbookChatMessage.svelte`、`GuestbookChatFallback.astro` 与 `guestbook-chat.css`
- 同步 `guestbookConfig` 公告、`utils/guestbook-chat`、`utils/guestbook-chat-markup`、`types/guestbook-chat` 与 71 个 `gb*` i18n 词条
- 留言板改为全屏沉浸布局：隐藏页脚、侧栏底部组件、移动端 Dock 与右下角悬浮坞；消息列表内部滚动，输入框固定在视口底部
- 移动端保留聊天室自己的顶部返回/菜单栏，输入框贴底并适配安全区
- 桌面端/移动端均保持页面不滚动（`100dvh` 锁定），背景与留言气泡配色沿用本站主题令牌
