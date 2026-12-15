# 侧边栏与小组件

配置在 `src/config/sidebarConfig.ts`。

## 布局

```ts
sidebarLayoutConfig = {
  position: "left" | "right" | "both",
  showBothSidebarsOnPostPage: true,
  leftComponents: [...],
  rightComponents: [...],
};
```

- 组件按数组顺序渲染，`enable` 控制显隐。
- 文章页默认隐藏双侧栏，把右侧位置留给文章目录浮层；`showBothSidebarsOnPostPage` 可以让文章页也显示侧栏。
- 页面级显隐由组件的 `showOnPages` / `hideOnPages` 控制，页面类型统一在 `src/utils/page-type.ts` 分类。

## 组件清单

侧栏组件的唯一注册表是 `src/components/widget/registry.ts`（导出 `widgetComponentMap` 和 `WidgetComponentType`），`SideBar.astro` 只从注册表取组件，不再逐个 import。

| 组件 | 内容 |
| --- | --- |
| `Profile.astro` | 头像、名字、社交 |
| `Announcement.astro` | 公告 |
| `Categories.astro` / `Tags.astro` | 分类、标签 |
| `RecentItems.astro` | 最近文章 |
| `Calendar.astro` | 日历 + 农历 |
| `SiteStats.astro` | 站点统计 |
| `Music.astro` | 音乐播放器 |
| `Weather.astro` | 天气 |
| `RelationshipTimer.astro` | 纪念日计时 |
| `DouyinHot.astro` | 抖音热榜 |
| `LifeStats.astro` | 生活数据 |
| `PostDirectory.astro` | 文章目录浮层 |

所有卡片共用 `widget-card` 外壳（`src/styles/components/widget-card.css`，`WidgetLayout` 自带 `widget-layout` 外壳），统一直角边框、10px 圆角、无阴影，hover 只改变边框颜色。需要拉取数据的小组件用 `src/utils/widget-cache.ts` 的 `fetchWidgetJson` 统一缓存与请求（`Weather`、`DouyinHot` 已接入）。

配置里写成：

```ts
{ type: "profile", enable: true, showOnPages: ["home"] }
```

## 新增一个组件

1. 在 `src/components/widget/` 新建 `.astro`；卡片外壳加 `widget-card` 类（或使用 `WidgetLayout`）。
2. 在 `src/components/widget/registry.ts` 的 `widgetComponentMap` 里登记，类型自动推导。
3. 在 `sidebarConfig.ts` 的组件数组里加一项。
4. 组件专属样式在组件内 `import`；数据请求走 `widget-cache.ts`。
5. `pnpm dev` 检查左右栏、移动端底部和文章页布局。

## sticky 失效

`#main-content-wrapper` 全局是 `overflow: hidden`。页面里需要 sticky 时，用 `html:has(#content-wrapper[data-no-sidebar="页面类型"]) #main-content-wrapper { overflow: visible }` 放开，参考 `styles/features/no-sidebar-pages.css`。
