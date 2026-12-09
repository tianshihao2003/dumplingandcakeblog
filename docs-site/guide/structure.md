# 项目结构

```text
dumplingandcakeblog/
├── src/
│   ├── assets/          # 参与 Astro 优化的图片、字体
│   ├── components/      # 按功能域分组：layout / widget / features / mdX ...
│   ├── config/          # 站点、首页、导航、侧栏、评论等配置
│   ├── content/         # 内容副本（从 Obsidian 库同步）
│   ├── i18n/            # 只有中文一份
│   ├── layouts/         # Layout / MainGridLayout
│   ├── pages/           # 路由
│   ├── styles/          # main.css + tokens / components / features / pages
│   ├── types/           # 配置与内容类型
│   └── content.config.ts
├── public/              # 静态资源、字体、相册、图床缓存
├── docs/                # 仓库内部文档与计划
├── docs-site/           # 本主题文档站（VitePress）
├── scripts/             # 图标、同步、图床、CLI
└── astro.config.mjs
```

## 内容集合

`src/content.config.ts` 定义 **10 个集合**，集合键名是英文，磁盘目录是中文：

`posts`、`spec`、`moments`、`bangumi`、`places`、`daohang`、`ziyuan`、`friends`、`tombstones`、`changelog`。

文章分类 = 文件夹路径，例如：

```text
src/content/文章/技术分享/Astro.md  → 分类「技术分享」
```

## 内容副本

`src/content` 是 `B:\Obsidian Vault Collection\Obsidian Vault content\blog` 的复制副本：

1. 在 Obsidian 改稿
2. 回仓库根执行 `pnpm sync`
3. 需要时 `pnpm images` 图床化
4. 提交、推送

直接删 `src/content` 里的文件没用，下次同步会从库里恢复。
