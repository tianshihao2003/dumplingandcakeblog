# EdgeOne Pages 部署指南（GitHub 集成）

> 博客生产部署为 **EdgeOne Pages**：push 到 `main` 后 EdgeOne 拉取仓库自动构建并托管，线上地址 `https://blog.tsh520.cn/`。
> 本文档是控制台操作手册，2026-09 从 GitHub Pages 迁移而来（迁移记录见第四节）。

## 一、部署架构

```text
Push main（日常写作 / PagesCMS 后台 / 友链自动脚本）
    ↓ GitHub Webhook
EdgeOne Pages 项目（GitHub 集成，自动构建）
    ↓ pnpm build → dist/（生成图标 → astro build → pagefind）
EdgeOne Pages 托管（blog.tsh520.cn 直接绑定 Pages 项目）
    ↓ DNS（blog.tsh520.cn CNAME → Pages 分配的默认域名）
用户浏览器
```

- 无独立 CDN 加速层：EdgeOne Pages 托管本身即边缘分发
- 无 GitHub Actions 部署工作流（`pages.yml` 已删除）；`build.yml` 保留作 CI 质量门（`astro check` + `pnpm build`，与 EdgeOne 构建一致）
- 后台 PagesCMS 独立部署在 Vercel（`cms.tsh520.cn`），只写 git 仓库，与博客托管无关（见 `deploy-pagescms-vercel.md`）

## 二、EdgeOne 控制台配置（首次一次性）

### 1. 创建 Pages 项目

1. 打开 EdgeOne 控制台 → **Pages** → **新建项目**（或复用现有项目）
2. 选择 Git 提供商 **GitHub** → 关联仓库 `tianshihao2003/dumplingandcakeblog`
3. 分支：`main`

### 2. 构建设置

| 配置项 | 值 |
|---|---|
| 构建命令 | `pnpm build`（内部 = `node scripts/生成图标/index.js` → `astro build` → `pagefind --site dist`） |
| 输出目录 | `dist` |
| Node.js | 24.x（固定 24.11.0，见根目录 `.nvmrc`；Astro 7.5.3 要求 >=22.23.4，平台预装的 22.21.1 不够） |
| 包管理器 | pnpm（仓库 `.npmrc` 强制；`packageManager` 固定 `pnpm@9.14.4`） |

### 3. 环境变量（13 个，必填）

这些变量对应渲染期/构建期密钥，值从 GitHub 仓库 **Settings → Secrets and variables → Actions** 复制（两边必须保持同步；改任何一边都要同步另一边）：

| 变量名 | 用途 |
|---|---|
| `PUBLIC_AMAP_KEY` | 高德地图 |
| `PUBLIC_AMAP_KEY_PLACES` | 高德地点 |
| `PUBLIC_UMAMI_BASE` | Umami 实例地址（如 `https://umami.tsh520.cn`）：同时作为追踪脚本的 `data-host-url` 与分享统计接口的 API base |
| `PUBLIC_UMAMI_USERNAME` | Umami 服务端代理账号 |
| `PUBLIC_UMAMI_PASSWORD` | Umami 服务端代理密码 |
| `PUBLIC_UMAMI_WEBSITE_ID` | Umami 站点 ID |
| `PUBLIC_UMAMI_SHARE_ID` | Umami 分享 ID（首页统计 fallback） |
| `PUBLIC_WALINE_SERVER` | Waline 评论后端地址 |
| `PUBLIC_IMAGEBED_URL` | 图床地址 |
| `PUBLIC_IMAGEBED_AUTH_CODE` | 图床上传鉴权码 |
| `PUBLIC_IMAGEBED_FOLDER` | 图床上传目录 |
| `PUBLIC_IMAGEBED_API_TOKEN` | 图床 API Token |
| `PUBLIC_TTS_SERVER` | 文章朗读 TTS 服务地址，留空降级浏览器系统语音 |

> 缺失任何变量构建仍会成功，但对应功能静默降级（评论无后端、统计空白），务必逐项核对。

> **Umami 追踪脚本已自托管（2026-12-24）**：`public/umami.js` 是从 `${PUBLIC_UMAMI_BASE}/script.js` 原样下载的副本（当前 4595 字节，sha256 `be444c289ac019af8486b50fe2bbf2fdb2890812fb945dc78940b6781a68ac52`，顶部不加注释）。页面 `<head>` 用官方 `defer` 写法同源加载 `/umami.js`，带 `data-host-url`（= `PUBLIC_UMAMI_BASE`）、`data-domains`（`siteConfig.analytics.umamiAnalytics.domains`，默认 `blog.tsh520.cn`）、`data-exclude-hash="true"`、`data-exclude-search="true"`；不再直连 Umami 实例加载追踪脚本。**Umami 升级后需手动重新下载覆盖 `public/umami.js`**，再核对统计上报正常。

### 4. 首次构建与预览验证

触发构建直到成功，用分配的预览域名（非正式域名）验证关键路径：

- 首页渲染、Swup 导航、主题切换
- 文章页、分类页、归档页
- 账单 `/bills/`、笔记本 `/笔记本/`、日程 `/schedules/`（内容直接展示）
- `/search/`（pagefind）、`sitemap.xml`、`robots.txt`、RSS
- 评论 / 首页统计 / 音乐 / 相册 / 朋友圈 /circle/ / 友链状态徽标
- 404 页、`trailingSlash` 尾斜杠路由

## 三、域名绑定与切换（零宕机）

1. 预览验证通过后，在 Pages 项目绑定 `blog.tsh520.cn`，按控制台指引完成域名校验
2. 修改 DNS：`blog.tsh520.cn` 的 CNAME 记录指向 Pages 项目分配的默认域名
3. **剥离旧配置**：EdgeOne 站点加速中 `blog.tsh520.cn` 的加速配置必须移除（同一域名不能同时挂在站点加速和 Pages 下，避免解析/回源冲突）；旧 GitHub Pages 站点随工作流删除自动停用
4. 验证：`nslookup blog.tsh520.cn` 确认 CNAME 指向 Pages 默认域名，浏览器实测关键路径，观察 1-2 天

## 四、迁移记录（2026-09-04：GitHub Pages → EdgeOne Pages）

**迁移前**（2026-08-22 ~ 09-04，提交 `a86280f`）：GitHub Actions（`pages.yml`）构建 → GitHub Pages 托管 → DNS → EdgeOne 站点加速（纯 CDN 回源）。
**迁移后**：EdgeOne Pages 直接拉仓库构建托管，链路缩短一跳。

代码侧变更：

- 删除 `.github/workflows/pages.yml`（GitHub Pages 部署）与 `public/CNAME`
  - 注：这两项在 2026-09-04 迁移时**漏删了**，`pages.yml` 仍随每次 push 触发部署（部署的是没绑自定义域名的 github.io 站点，属无效构建）；已于 **2026-09-21** 补删
- `build.yml` / `biome.yml` / `friend-circle.yml` 保留不动
  - 注：`friend-screenshots.yml` 已于 **2026-12-25** 删除（友链页不再需要截图，`public/assets/friends-shots/` 与 `scripts/友链截图/index.mjs` 一并移除）
  - 注：`friend-status.yml` 已于 **2026-12-25** 删除（友链页不再消费 `public/friends-status.json`，`public/friends-status.json` 与 `scripts/友链状态检测/index.mjs` 一并移除，不再每日自动 commit 消耗构建额度）
  - 注：`friend-circle.yml` 于 **2026-12-25** 新增：每天一次（`23 6 * * *`，UTC 06:23 = 北京时间 14:23）用上游 v6.0.6 `fcircle_core` 抓取友链页文章，自动 commit `public/circle-data.json` 与 `scripts/朋友圈/data.db`（`/circle/` 数据源由外部 `cir.tsh520.cn` 改为站内同源）

注意事项：

- 友链朋友圈抓取每天一次（`23 6 * * *`，UTC 06:23）自动 commit `public/circle-data.json` 与 `scripts/朋友圈/data.db`（有变化时），会触发 EdgeOne 构建（约每日 1 次），留意构建配额；不需要时调 `friend-circle.yml` 的 cron 或关闭 workflow
- PagesCMS 后台在后台编辑保存同样 push main → 触发构建，属正常
- 回滚：DNS 指回旧配置可秒级回滚；`pages.yml`/`CNAME` 在 git 历史中可随时恢复

## 五、常见问题

| 问题 | 排查 |
|---|---|
| 构建失败 | 先看 Node 版本是否 ≥ 24.11.0（根目录 `.nvmrc` 固定 `24.11.0`，EdgeOne Pages 会自动识别；Astro 7.5.3 要求 >=22.23.4，平台预装的 22.21.1 不够）、pnpm 是否 9.14.x、构建命令是否为 `pnpm build`；与 `build.yml` 的 CI 行为对照 |
| 功能静默缺失（评论/统计空白） | 检查 13 个环境变量是否逐项填齐（见第二节表） |
| 需要换域名 | 改 `src/config/siteConfig.ts:16` 的 `site_url`（sitemap/robots/RSS/canonical 自动跟随）+ 控制台重新绑定域名；注意 `src/config/musicConfig.ts` 等硬编码的 `*.tsh520.cn` 子域不受影响 |
| 线上全站 404，但 `/xxx` 与 `/xxx/index.html` 都 200 | 平台不再把带尾斜杠的目录请求解析到 `index.html`（2026-11-18 起出现，产物本身完好）。检查仓库根 `edgeone.json` 是否存在且已随最新部署生效，见第六节 |

## 六、尾斜杠路由（2026-11-19）

**现象**：`/about`、`/about/index.html` 均 200，但 `/about/` 返回 404；全站站内链接、canonical、sitemap 都是带尾斜杠的写法，于是看起来「全站 404」。预览域名正常、自定义域名异常，构建日志无报错。

**原因**：Astro 目录路由产物是 `xxx/index.html`，带尾斜杠的请求需要托管层把它映射到该文件。EdgeOne Pages 自 2026-11-18 起在自定义域名层不再做这个隐式映射（无斜杠 → `index.html` 的内部规则仍在）。**不是构建问题**：`dist/` 产物、CSS/JS 资源、`/xxx/index.html` 直取都正常。

**修法**：仓库根目录的 `edgeone.json` 用 `rewrites` 显式补回映射，随构建部署生效：

```json
{
  "rewrites": [
    { "source": "/:level1/", "destination": "/:level1/index.html" },
    { "source": "/:level1/:level2/", "destination": "/:level1/:level2/index.html" },
    { "source": "/:level1/:level2/:level3/", "destination": "/:level1/:level2/:level3/index.html" },
    { "source": "/:level1/:level2/:level3/:level4/", "destination": "/:level1/:level2/:level3/:level4/index.html" },
    { "source": "/:level1/:level2/:level3/:level4/:level5/", "destination": "/:level1/:level2/:level3/:level4/:level5/index.html" }
  ]
}
```

规则要点（依据 [edgeone.json 官方文档](https://edgeone.ai/document/edgeone-json)）：

- `:levelN` 是**单级**路径占位符，只能逐层枚举，定位不到多级路径；同一条 `source` 里占位符名不能重复，所以每层换一个名字。
- `source` 必须以 `/` 开头；`rewrites` 最多 100 条；`source` 每条最多一个 `*`。
- 当前产物最深 4 级（`/posts/分类/子分类/文章/`），第 5 条是余量；再加深要照格式补。
- **不要**用 `"source": "/*"` → `/index.html` 的 SPA fallback 冒充修复：它会让不存在的路径返回首页 200（软 404），污染搜索索引。

**部署后验证**（每条都该 200，且标题对得上）：

```bash
curl -s -o /dev/null -w "%{http_code} %{url_effective}\n" https://blog.tsh520.cn/about/
curl -s -o /dev/null -w "%{http_code}\n" "https://blog.tsh520.cn/categories/技术分享/"
curl -s -o /dev/null -w "%{http_code}\n" "https://blog.tsh520.cn/posts/博客指南/博客使用指南/"
```

若个别路径仍 404：先排除边缘缓存（加 `?v=时间戳` 或控制台清缓存）→ 仍失败则提 EdgeOne 工单，备选方案是改 `astro.config.mjs` 的 `trailingSlash: "never"`（全站 URL 形态变化，涉及 sitemap/canonical/旧链接，需单独评估）。