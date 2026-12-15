# 灵动岛导航

桌面端（≥769px）顶部是灵动岛，移动端（≤768px）仍是原来的顶栏 + 底部 Dock。

## 两态

- **收起**：屏幕顶部中间一个小胶囊，两只眼睛会眨/张望，旁边是当前页面名。
- **展开**：点击或悬停，变成一整块圆角面板：
  - 顶部：主页 / 导航 / 文章 / 分类 / 动态 / 记录 / 关于
  - 右侧：设置（主题、公告）与搜索
  - 下方：个人名片 + 文章热力图 + 其他站点

## 导航项从哪来

`src/config/navBarConfig.ts` 的 `links` 是唯一入口：

```ts
export const navBarConfig: NavBarConfig = {
  links: [
    LinkPreset.Home,
    { name: "导航", url: "/projects/", icon: "material-symbols:public" },
    { name: "文章", url: "/posts/", children: [...] },
    // ...
  ],
};
```

- `LinkPreset` 会展开成真实链接。
- `children` 支持数字枚举或对象，构建时由 `resolveNavLinks()` 递归展开。
- `dynamicSource: "post-categories"` 的分类项，会在构建时扫描文章目录自动填子项；新增分类文件夹不用改配置。
- 二级菜单由 `nav-categories.ts` 的 `navCategoryConfig` 控制是否显示文章数与排除项。

## 其他站点

灵动岛里的「其他站点」只显示导航集合 `src/content/导航/我的网站/` 中指定的 6 项，顺序写在 `DynamicIsland.astro` 的 `PERSONAL_SITE_ORDER`：

```ts
const PERSONAL_SITE_ORDER = [
  "团子的面试题库",
  "团子和蛋糕的笔记",
  "ZeppLife刷步数",
  "COC阵型库",
  "图床",
  "团子的邮箱",
];
```

要增删，改这个数组即可；名称和链接读导航条目，图标统一使用博客自己的 `/favicon/favicon-light-192.png`。

## 个人名片

- 头像：`profileConfig.avatar`
- 横幅：封面用 `homeConfig.avatarBanner`；若 `homeConfig.hero.photo.main.video` 配了视频，展开个人面板时会播放该视频（收起/切面板/移动端自动暂停且不加载），留空则回退成头像模糊放大
- 昵称 / 职业：`homeConfig.displayName` / `occupation`
- 社交：`profileConfig.links`
- 热力图：构建期读文章 `published`，接口 `/api/allPostMeta.json` 供点格子看当周文章

## 断点与首屏闪烁

- 断点：≥769px 灵动岛；≤768px 移动 UI。
- 旧顶栏在 `Layout.astro` 的首屏内联 CSS 里直接隐藏，不用等灵动岛样式表加载，避免先闪一下旧胶囊。
- 灵动岛的样式在 `src/styles/layout/dynamic-island.css`；圆角变量 `--radius-large` 单独补成 12px（站点主题本身是直角）。
