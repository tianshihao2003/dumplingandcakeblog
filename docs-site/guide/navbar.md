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

灵动岛里的「其他站点」固定显示 7 项，顺序、展示名（英文名）、兜底链接与团子图标写在 `DynamicIsland.astro` 的 `PERSONAL_SITES`：

```ts
const PERSONAL_SITES = [
  { host: "notes.tsh520.cn", name: "DangoCake's Notes", url: "https://notes.tsh520.cn/?pageNum=2", icon: "/assets/ziyuan/sites/notes.webp" },
  { host: "gallery.tsh520.cn", name: "DangoCake's Gallery", url: "https://gallery.tsh520.cn/", icon: "/assets/ziyuan/sites/album.webp" },
  // … QBank / Image / Email / Zepp / COC
];
```

匹配方式：**按 URL 的 hostname** 去导航集合 `src/content/导航/我的网站/` 里找对应条目（`notes.tsh520.cn` 带 `?pageNum=2`、`qb.tsh520.cn` 带 `#/`、`email.0824.uk` 带 `/inbox` 也能匹配）；找到就用导航条目上的 `url`，找不到（例如 gallery 已不在书签里）就用内置兜底 URL。**不要按 `entry.data.name` 精确匹配**——Chrome 书签同步会改中文名/删条目，曾导致整块「其他站点」不渲染。图标用 `public/assets/ziyuan/sites/` 下的团子图标。

导航页 `/projects/` 的「我的网站」分类与灵动岛「其他站点」保持一致：同样的 7 项英文展示名 + 团子图标，另有 `DangoCake's Blog`（`blog.webp`）、`DangoCake's umami`（Umami 公开分享页，`umami.webp`）、`DangoCake's waline`（`waline.webp`），共 10 条，全部用 `public/assets/ziyuan/sites/` 下的团子图标。`scripts/同步书签/index.js` 顶部 `PROTECTED_CATEGORIES = ["我的网站"]` / `PROTECTED_URLS` 是书签同步白名单：Chrome 书签不会改名、移动或删除「我的网站」里博客手写的条目（Chrome 新增的 URL 仍会加进来）；要增删白名单改这两个常量。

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
