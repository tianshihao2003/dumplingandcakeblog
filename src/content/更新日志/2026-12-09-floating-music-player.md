---
version: "v1.69.2"
date: 2026-12-09
time: "16:30"
type: feature
description: 桌面端左下角换成参考站的悬浮唱片音乐播放器，并移除旧展开按钮
---

## 桌面端悬浮音乐播放器

- 首页右下角默认是一张会转的唱片，点击展开成胶囊/控制条：歌名、歌手、进度、上一首/播放/下一首、模式、歌词、歌单、音量。
- 只在首页显示；往下滚过首屏时跟着首屏一起往上淡出，非首页不出现。
- 播放中唱片右侧会出现逐字歌词云；支持拖动唱片换位置，位置记在 localStorage。
- 移动端（≤768px）不显示，仍由底部 MobileDock 负责音乐入口。
- 桌面右下角的旧「展开」按钮和它的按钮栈已隐藏；回顶部按钮保持在原位。
- 默认展示的第一首歌改为《知我》（国风堂 / 哦漏），其余曲目仍按发布时间排序。
- 首页首屏左下角新增引导贴纸：复用第三屏那套贴纸 + 思考泡泡样式；进首屏自动问好，鼠标在首屏移动切换为拼图说明，到第二屏切换为继续下滑提醒，每次换话贴纸自动回弹，点击仍可循环。

## 涉及文件

- 新增 `src/components/features/FloatingMusicPlayer.astro`
- 新增 `src/styles/components/music-player.css`
- 新增 `src/utils/music-player-controller.ts`
- `src/components/layout/UnifiedDock.astro`（桌面隐藏 toggle/stack）
- `src/layouts/Layout.astro`（挂载播放器）
- i18n 补充歌词模式与播放模式文案
