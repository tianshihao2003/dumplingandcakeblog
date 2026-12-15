---
version: "v1.72.2"
date: 2026-12-15
time: "15:10"
type: improvement
description: 规范侧栏小组件架构：统一注册表、卡片外壳与数据缓存，清理闲置组件并去掉卡片悬浮阴影
---

## 侧栏小组件重构

- 新增唯一注册表 `src/components/widget/registry.ts`，`SideBar.astro` 只从注册表取组件，`WidgetComponentType` 自动从注册表键推导
- 统一卡片外壳到 `src/styles/components/widget-card.css`（`widget-card` / `widget-layout`），Profile、Weather、DouyinHot、Advertisement 与 WidgetLayout 共用边框、圆角、背景和无阴影 hover 规范
- 去掉侧栏卡片悬浮时的 `box-shadow`，只保留边框颜色变化
- `weather.css`、`douyin-hot.css` 改为由对应组件自行 `import`；清理 `widget-responsive.css` 中已无对应 DOM 的旧 `.widget-container` / `#dynamic-sidebar` 死样式
- Weather、DouyinHot 改用统一的 `src/utils/widget-cache.ts` 做缓存与请求，并将脚本改为模块脚本、通过 `data-*` 属性定位 DOM，去掉全局 ID
- 删除 5 个未使用的旧小组件：`AiSummary.astro`、`AnnouncementMarquee.astro`、`DailyQuote.astro`、`PortalStats.astro`、`QuickNav.astro`
- 移除 `WidgetLayout` 重复渲染时的重复 `id`，以及 `RecentItems` 内部的重复 `id`
