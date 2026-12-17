---
version: "v1.75.1"
date: 2026-12-17
time: "22:45"
type: improvement
description: 闪念评论弹窗改用留言板聊天室样式与配色，保留悬浮卡片和引用动态机制
---

## 闪念评论弹窗适配留言板

- `MomentCommentChat.svelte` 恢复完整聊天室能力（成员侧栏、公告、规则、楼中楼回复、登录、编辑、删除、分页加载），外层仍是悬浮卡片弹窗，内部改用 `GuestbookChatComposer.svelte`、`GuestbookChatMessage.svelte` 与 `guestbook-chat.css`
- 弹窗内消息列表独立滚动、输入框固定在卡片底部；顶部标题栏、成员按钮、同步状态、刷新与关闭按钮补齐样式；点击闪念的评论按钮仍会引用对应动态
- 保留 `>>MOMENT>>…<<MOMENT<<` 引用标记的写入与解析，`GuestbookChatMessage.svelte` 新增可选 `momentQuote` 展示
- `utils/moment-chat.ts` 的 `normalizeMomentComment` 兼容统一评论区用原生 `pid/rid` 提交的回复
- 验证：`pnpm check` 0 错误，Biome 本次改动无新增错误；Playwright 实测桌面端与移动端弹窗、引用条、发送引用评论及消息滚动正常
