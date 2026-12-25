# 构建与部署

## 本地构建

```bash
pnpm build
```

流程：生成图标 → `astro build` → `pagefind --site dist`。

构建前先关掉 `pnpm dev`，两者会抢 `node_modules/.astro/data-store.json` 的锁。

> **Node 版本**：根目录 `.nvmrc` 固定 `24.11.0`，`package.json` 的 `engines.node` 要求 `>=24`。EdgeOne Pages 会识别 `.nvmrc` 自动切换 Node 版本；Astro 7.5.3 要求 Node >= 22.23.4，平台原先预装的 22.21.1 不够，会导致构建失败。

## 部署方式

当前站点推送到 `main` 后由 **EdgeOne Pages** 自动执行 `pnpm build` 并发布到 `blog.tsh520.cn`。

`.github/workflows/build.yml` 只是质量门（`astro check` + `build`），不是发布器。

## 上线前检查

```bash
pnpm build
pnpm check
pnpm exec biome ci ./src --reporter=github
```

再在浏览器里走一遍：首页滚动、灵动岛展开、文章页、移动端首页、评论、搜索。

## 环境变量

EdgeOne Pages 项目里按 `.env.example` 配：

- `PUBLIC_UMAMI_*`
- `PUBLIC_WALINE_SERVER`
- `PUBLIC_IMAGEBED_*`
- `PUBLIC_AMAP_KEY*`
- `PUBLIC_TTS_SERVER`

漏配不会构建失败，但对应功能会静默降级。

> Umami 追踪脚本已自托管在 `public/umami.js`（同源 `defer` 加载，`PUBLIC_UMAMI_BASE` 同时作为 `data-host-url` 与分享统计 API base）；Umami 升级后需手动重新下载覆盖 `public/umami.js`。

## 文档站部署

`docs-site/` 是独立的 VitePress 项目：

```bash
cd docs-site
pnpm install
pnpm dev      # http://localhost:5174
pnpm build    # 输出 docs-site/.vitepress/dist
```

可以单独给 EdgeOne Pages / Cloudflare Pages 建一个项目，构建目录填 `docs-site`，输出目录填 `.vitepress/dist`。

## 缓存

- 静态资源走 Astro 指纹文件名，可长缓存。
- Pagefind 索引在 `dist/pagefind/`，每次构建重生成。
- 图床图片由图床负责缓存。
