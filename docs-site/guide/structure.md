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
├── public/              # 静态资源、字体、图床缓存
├── docs/                # 仓库内部文档与计划
├── docs-site/           # 本主题文档站（VitePress）
├── scripts/             # 图标、同步、图床、CLI
└── astro.config.mjs
```

## 内容集合

`src/content.config.ts` 定义 **10 个集合**，集合键名是英文，磁盘目录是中文：

`posts`、`spec`、`moments`、`bangumi`、`places`、`daohang`、`ziyuan`、`friends`、`tombstones`、`changelog`。

其中 Obsidian 源库只维护 `文章`（posts）、`动态`（moments）、`书影音游`（bangumi，仅 `book` / `anime`）；其余集合与书影音游 `music` / `game` 只在博客仓 `src/content` 维护。

文章分类 = 文件夹路径，例如：

```text
src/content/文章/技术分享/Astro.md  → 分类「技术分享」
```

## 内容副本

`src/content` 里 `文章/动态/书影音游(book|anime)` 与 `B:\Obsidian Vault Collection\Obsidian Vault content\blog` 三方同步：

1. 在 Obsidian 改稿
2. 回仓库根执行 `pnpm sync`（远端用 GitHub/PagesCMS 改过就先 `git pull`，同步会反写回源库；双改冲突会停下不覆盖）
3. 需要时 `pnpm images` 图床化（自动刷新同步基线）
4. 提交、推送

直接删 `src/content` 同步范围内的文件没用，下次同步会从库里恢复。
