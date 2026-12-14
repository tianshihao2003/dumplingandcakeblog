---
version: "v1.71.0"
date: 2026-12-14
time: "10:30"
type: removal
description: 去掉页脚的大字文案和两个按钮，首页引导气泡补一句导航提示
---

## 页脚去掉 CTA 那一块

页脚巨型字下方的「记录技术，也记录生活里那些值得留下的瞬间。」和「开始阅读 / RSS 订阅」两个按钮整块删掉，版权条直接跟在涂鸦下面。

- `footerConfig` 的 `tagline`、`actions` 两个字段删除，`FooterConfig` 类型与 `FooterAction` 类型一起删
- `DoodleCrewFooter.svelte` 里对应的 props、模板和 `actionClass` 删掉，分镜时间线不再算文案/按钮的延迟
- `doodle-crew-footer.css` 里 `.dcf-cta` / `.dcf-tagline` / `.dcf-word` / `.dcf-actions` / `.dcf-btn` 以及 `dcf-word` 关键帧一并清掉

## 首页引导气泡多一句

「上方的小糯米是导航栏。往下滑，封面会碎成拼图，再合拢成一张照片。」排在欢迎语之后，
和原来那句下滑提示合成一条；滚动分镜仍是三段：欢迎 → 悬停说小糯米 + 下滑提示 → 到第二屏说五幕影像。
