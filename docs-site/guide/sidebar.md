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

`src/components/widget/` 下常用小组件：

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
| `QuickNav.astro` | 快捷导航 |
| `RelationshipTimer.astro` | 纪念日计时 |
| `DouyinHot.astro` | 抖音热榜 |
| `LifeStats.astro` | 生活数据 |
| `PostDirectory.astro` | 文章目录浮层 |

配置里写成：

```ts
{ type: "profile", enable: true, showOnPages: ["home"] }
```

## 新增一个组件

1. 在 `src/components/widget/` 新建 `.astro`（有交互就放对应 controller 到 `src/utils/`）。
2. 在 `sidebarConfig.ts` 的组件数组里加一项。
3. 样式放到 `src/styles/widgets/`，经 `main.css` 引入。
4. `pnpm dev` 检查左右栏、移动端抽屉、文章页三种布局。

## sticky 失效

`#main-content-wrapper` 全局是 `overflow: hidden`。页面里需要 sticky 时，用 `html:has(#content-wrapper[data-no-sidebar="页面类型"]) #main-content-wrapper { overflow: visible }` 放开，参考 `styles/features/no-sidebar-pages.css`。
