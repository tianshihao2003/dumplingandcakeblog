---
version: "v1.69.1"
date: 2026-12-09
time: "16:10"
type: improvement
description: 恢复首屏加载动画，并去掉首屏隐藏图片、外部字体与歌单封面的无效加载
---

## 首屏加载动画

恢复参考站原版加载页：全屏底色 + 液态气泡小脸 + 环形进度 + 实时百分比；退场时气泡化掉、眼睛飞进灵动岛。

- 只在每个文档第一次打开时出现，Swup 站内跳转不会重复弹
- 进度按图片/字体加载推进，最多等 3 秒；超时停在 99% 直接退场（不再等 `window.load`）
- 加载期间 `HomeDataLayer`（桌面）/ `HomeHeroLegacy`（移动端）继续等 `firefly:page-loader-hidden` 事件，退场结束后再启动
- `prefers-reduced-motion` 下直接隐藏，不播退场动画；显隐由脚本控制（无 JS 时不会自动消失）

## 首屏加载优化

- 外部字体 CSS（ZeoSeven / Google Fonts）改为 `media="print"` 加载完再切 `all`，不再阻塞渲染
- 歌单封面等抽屉打开时才渲染，首屏不再一次拉二十多张远程封面
- 移动端旧首页在桌面端是隐藏的，背景图和头像改为懒加载，不再空载
- 侧栏资料卡背景图从 3.3MB 的 `profile.png` 换成 960px 的 `profile.webp`（约 148KB）

## 涉及文件

- `src/components/features/PageLoader.astro`
- `src/styles/components/page-loader.css`
- `src/utils/page-loader-controller.js`
- `src/components/features/FontManager.astro`
- `src/components/features/MusicPlayer.astro`
- `src/components/layout/HomeHeroLegacy.astro`
- `src/components/widget/Profile.astro`
