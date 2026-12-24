---
version: "v1.76.9"
date: 2026-12-24
time: "21:45"
type: improvement
description: Umami 统计改为自托管追踪脚本 + 官方 defer 写法，不再因 Umami 实例慢响应拖住首页加载
---

## Umami 统计改为自托管追踪脚本

此前追踪脚本直接从 `https://umami.tsh520.cn/script.js` 加载，但该实例实测 5–12 秒甚至超时；为了不拖住 `DOMContentLoaded` 与首页 PageLoader，脚本被改成 `load` 后空闲时动态注入（`window.__umamiInjected`）。现按官方标准（tracker configuration / bypass ad-blockers）改为：

- **追踪脚本自托管**：`public/umami.js` 从 `${PUBLIC_UMAMI_BASE}/script.js` 原样保存（4595 字节，sha256 `be444c289ac019af8486b50fe2bbf2fdb2890812fb945dc78940b6781a68ac52`，顶部不加注释），从本站同源加载，不阻塞 `DOMContentLoaded`；**Umami 升级后需手动重新下载覆盖 `public/umami.js`**
- **组件输出标准 defer 脚本**：`src/components/analytics/UmamiAnalytics.astro` 在 `<head>` 输出 `<script defer src="/umami.js" data-website-id data-host-url data-domains data-exclude-hash="true" data-exclude-search="true" data-swup-ignore-script>`；移除 `load` / `requestIdleCallback` 动态注入与 `window.__umamiInjected`
- **配置拆分脚本地址与实例地址**：`siteConfig.analytics.umamiAnalytics` 的 `scriptUrl` 固定为 `/umami.js`，新增 `hostUrl`（= `PUBLIC_UMAMI_BASE`，默认 `https://umami.tsh520.cn`，同时作为 `data-host-url` 与分享统计 API base）与 `domains`（默认 `"blog.tsh520.cn"`，可配置多域名）
- **消费方改用实例地址**：`VisitorCount.astro`（文章浏览量）、`HomeDataLayer.astro`（桌面首页 UV/PV）、`HomeDataLayerLegacy.astro`（移动端首页 UV/PV）的 API base 一律取 `hostUrl`，不再从 `scriptUrl` 推导 origin；`Layout.astro` 同步传递 `hostUrl` / `domains`
- **文档同步**：`docs/deploy-edgeone-pages.md`、`docs-site/guide/{configs,deploy,features}.md`、`CLAUDE.md` §3.10 已补充说明
- 涉及文件：`src/components/analytics/UmamiAnalytics.astro`、`src/config/siteConfig.ts`、`src/types/config.ts`、`src/layouts/Layout.astro`、`src/components/common/VisitorCount.astro`、`src/components/layout/HomeDataLayer.astro`、`src/components/layout/HomeDataLayerLegacy.astro`、`public/umami.js`
