---
version: "v1.69.3"
date: 2026-12-12
time: "12:00"
type: improvement
description: 站名改为 DangoCake's Blog，首页大字单独用 DangoCake
---

## 站名换成 DangoCake's Blog

UI 上能看到的站名都换了：

- 浏览器标签页标题、分享卡片 `og:site_name`、SEO 结构化数据、RSS 标题
- 导航栏左上角标题
- 首页对话气泡、门户公告
- 页脚品牌名、巨型字 `DANGOCAKE`、版权行

首页那行手写大字（`profileConfig.displayName`）单独用短一点的 `DangoCake`，其余位置保持全名。

## 大字换了字体

原来的 Permanent Marker 只有大写字形，写什么都会显示成全大写。换成同风格的
Kalam 700（同为 SIL OFL 1.1，自托管在 `public/fonts/kalam-700-latin.woff2`），
小写能正常显示了；字号也跟着放宽一档，铺满同一张封面。

作者名「团子和蛋糕」、站点描述与关键词没动。
