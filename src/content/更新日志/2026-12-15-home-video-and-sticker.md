---
version: "v1.72.0"
date: 2026-12-15
time: "11:30"
type: feature
description: 首页主图和叠图换成循环视频，灵动岛个人名片横幅加入动态视频，角色贴纸换成动态 WebP
---

## 首页主图与叠图视频

- 首屏拼图拼合完成后，主图 `home.mp4` 会在封面图上淡入循环播放；叠放图片 `home2.mp4` 同样支持循环视频（`hero.photo.main.video` / `hero.photo.overlay.video`）
- 两段视频均为 1080p / 30fps / H.264，主图约 898 KB、叠图约 309 KB，只在桌面端滚到对应阶段后按需加载；离开视口或减少动效模式会暂停，手机端不请求视频
- 封面图由视频首帧生成（`home.webp` / `home2-poster.webp`），拼图开场与播放前显示的都和视频画面对应

## 灵动岛个人名片横幅

- 展开灵动岛停在主页面板时，个人名片横幅会播放首页主图视频（`DynamicIsland.astro` + `dynamic-island-controller.ts`）
- 收起、切到其他面板或移到移动端宽度时自动暂停；横幅封面仍用 `homeConfig.avatarBanner`

## 角色贴纸动态 WebP

- 首屏左下角对话角色贴纸由静态图换成动态 WebP `doll.webp`（448×508，7 帧，约 169 KB），懒加载且手机端不加载桌面首屏
- `HeroSticker.astro` 与 `home-hero-dialogue.css` 同步适配了竖版比例并避免底部裁切
