---
title: 用 Cloudflare R2 + 腾讯 EdgeOne + GitHub Actions 部署 Afilmory 相册
published: 2026-12-10
tags:
  - EdgeOne
  - Cloudflare R2
  - GitHub Actions
  - 静态部署
  - 图库
  - CDN
description: 把 Afilmory 照片站拆成 R2 存图、GitHub Actions 构建、EdgeOne 托管和国内 CDN 加速的完整实践，包含回源配置、缓存和踩坑记录。
author: 团子和蛋糕
---

## 为什么要自己折腾

Afilmory 本身支持好几种部署方式：Docker、Vercel、Cloudflare Pages，或者纯静态托管。我想要的组合比较具体：

- 原图放在对象存储，不塞进 Git；
- 构建放在 GitHub Actions，不依赖某家平台的构建环境；
- 网站托管在国内访问快的平台上；
- 图片走 CDN，缓存命中后不要太慢。

最后落下来的方案是：

```
Cloudflare R2 存原图
  → GitHub Actions 跑 builder
  → EdgeOne Makers 托管静态站
  → EdgeOne CDN 加速 R2 图片
```

这篇文章记录完整配置和踩过的坑。域名、桶名都用示例代替。

## 整体架构

```
构建时：
  R2（S3 API，只读）
    └─ 列出并下载 photos/
         └─ builder 生成缩略图 + manifest
              └─ vite build
                   └─ dist
                        └─ edgeone makers deploy
                             └─ EdgeOne Makers

运行时：
  浏览器
    ├─ gallery.example.cn   → Makers：HTML/JS/CSS/缩略图
    └─ img.example.cn       → EdgeOne CDN
                                 ├─ 命中：直接返回
                                 └─ 未命中：回源 origin.example.com → R2
```

关键点：**Makers 项目本身不绑定 R2。** 它只接收 `dist` 静态文件。R2 是在构建时被读取，在运行时通过 manifest 里的图片 URL 间接关联的。

## 准备工作

- 一个已备案的域名（国内加速需要）
- Cloudflare 账号（R2）
- 腾讯云账号（EdgeOne）
- GitHub 仓库
- 本地能跑 `pnpm`

## 第一步：R2 存原图

### 1. 建桶和自定义域

建一个桶，例如 `my-gallery`，原图放在 `photos/` 下。

然后给桶绑一个自定义域，例如：

```
origin.example.com
```

这个域名只给 EdgeOne 回源用，不直接暴露给访客。绑定后确认：

- 状态是“活动”
- 访问权限“已启用”
- `r2.dev` 的公共开发 URL 建议禁用（有限速，不适合生产）

### 2. CORS

R2 桶 → 设置 → CORS 策略：

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length"],
    "MaxAgeSeconds": 3600
  }
]
```

图片是公开资源，不带 Cookie，`*` 就够用。前端会用 `crossOrigin="anonymous"` 读缩略图做取色、复制，没有 CORS 会失败。

> 如果 EdgeOne 也加一遍 `Access-Control-Allow-Origin`，会出现重复头，浏览器直接报错。只在一处配。

### 3. 只读 API Token

R2 → 管理 R2 API 令牌 → 创建：

- 权限：Object Read only
- 范围：只选这个桶

记下 Access Key ID、Secret Access Key 和 S3 endpoint。endpoint 不要带桶路径。

## 第二步：EdgeOne 加速图片

在 EdgeOne 里给图片域名开加速，例如：

```
img.example.cn
```

源站配置：

| 配置项 | 值 |
|---|---|
| 源站类型 | IP/域名 |
| 源站 | `origin.example.com` |
| 回源协议 | HTTPS |
| 回源端口 | 443 |
| 回源 HOST 头 | **使用源站域名** |

最后一项最容易错。默认是“使用加速域名”，R2 收到的 Host 是 `img.example.cn`，会直接 404。必须让 Host 等于 R2 绑定时的 `origin.example.com`。

DNS 加一条 CNAME：

```
img  CNAME  EdgeOne 分配的 CNAME
```

如果 DNS 在 Cloudflare，必须设成 DNS only（灰云），否则会双重代理。

然后：

- 给 `img.example.cn` 部署证书，开强制 HTTPS
- 缓存 TTL 先跟随源站；稳定后可以改 7 天或 30 天
- 开启分片回源，原图可能几十 MB
- 不要在 EdgeOne 重复加 CORS，让 R2 的头透传

## 第三步：EdgeOne Makers 托管站点

Makers 项目选 **“直接上传”**，不要选 Git 构建，也不要选模板。

绑定站点域名：

```
gallery.example.cn
```

按提示加 CNAME，等 HTTPS 签发。项目里不需要填构建命令和输出目录，因为 CLI 传的是成品目录。

## 第四步：GitHub Actions 构建并部署

### 1. Secrets

仓库设置里加：

| Secret | 用途 |
|---|---|
| `R2_ENDPOINT` | R2 S3 endpoint，不带桶路径 |
| `R2_BUCKET` | 桶名 |
| `R2_ACCESS_KEY_ID` | 只读 Token |
| `R2_SECRET_ACCESS_KEY` | 只读 Token |
| `EDGEONE_API_TOKEN` | Makers 部署 Token |

### 2. workflow

核心步骤：

```yaml
- run: pnpm install --frozen-lockfile
- run: pnpm build:manifest
- run: pnpm --filter @afilmory/web exec vite build
- run: npx -y edgeone@1.7.8 makers deploy ./apps/web/dist -n my-gallery --area global -t "$EDGEONE_TOKEN"
```

环境变量：

```yaml
S3_REGION: auto
S3_ENDPOINT: ${{ secrets.R2_ENDPOINT }}
S3_BUCKET_NAME: ${{ secrets.R2_BUCKET }}
S3_ACCESS_KEY_ID: ${{ secrets.R2_ACCESS_KEY_ID }}
S3_SECRET_ACCESS_KEY: ${{ secrets.R2_SECRET_ACCESS_KEY }}
S3_CUSTOM_DOMAIN: https://img.example.cn
S3_PREFIX: photos/
```

注意两点：

- 用 `vite build`，不要用 `pnpm --filter web build`。后者会先跑 `precheck`，把 builder 再跑一遍。
- `S3_CUSTOM_DOMAIN` 一定是 CDN 域名，不能填 R2 源站。它决定 manifest 里 `originalUrl` 的域名。

## 关键：项目是怎么关联到 R2 的

这是最容易糊涂的地方。Makers 项目没有 R2 绑定，关联分两段：

### 构建时

`pnpm build:manifest` 用 S3 API 列出 `photos/`，下载原图，生成：

- `apps/web/public/thumbnails/*.jpg`
- `apps/web/src/data/photos-manifest.json`

manifest 里每张图长这样：

```json
{
  "s3Key": "photos/0.png",
  "originalUrl": "https://img.example.cn/photos/0.png",
  "thumbnailUrl": "/thumbnails/0_dbc995b6.jpg"
}
```

`originalUrl` 的域名来自 `S3_CUSTOM_DOMAIN`，所以浏览器看到的是 CDN 域名。

### 运行时

- 缩略图是相对路径，随 `dist` 进 Makers，从站点域名加载
- 原图从 `img.example.cn` 加载，EdgeOne 缓存未命中时回源 `origin.example.com`，再到 R2

也就是说：**R2 是源，Actions 是搬运工，Makers 只托管成品，EdgeOne CDN 是图片门面。**

## 踩坑记录

### 1. `--site china` 不是区域参数

EdgeOne CLI 的非匿名部署用 `--area global` 或 `--area chinese-mainland`。`--site china` 只对匿名部署有意义。用错会让人以为项目区域不对。

### 2. CLI 报 522，但部署其实成功了

日志里已经出现 `Deploy Success`，随后 CLI 去请求 `DescribePagesEncipherToken`，遇到 EdgeOne API 522，进程以 exit 1 结束。

处理方式：给部署命令加重试。workflow 里最多重试 3 次，避免一次 API 抖动把整条流水线标红。

### 3. 回源 HOST 写成加速域名

这是 404 的头号原因。R2 只认它绑定的自定义域名，回源 Host 必须和它一致。

### 4. 浏览器缓存了 NXDOMAIN

DNS 已经生效，`curl` 也 200，但 Chrome 还报 `ERR_NAME_NOT_RESOLVED`。清 `chrome://net-internals/#dns` 的 host cache，或者用无痕窗口；必要时管理员执行 `ipconfig /flushdns`。

### 5. 图片换了但页面还是旧的

R2 源站返回 `Cache-Control: max-age=14400`，EdgeOne 跟着缓存 4 小时。覆盖同名文件后要么刷 CDN 缓存，要么让文件名带内容哈希。

### 6. GitHub PAT 不能更新 workflow 文件

push 报：

```
refusing to allow a Personal Access Token to create or update workflow
```

说明 PAT 缺 `workflow` scope。换一个带该权限的 token，或者用 GitHub CLI 的 token。

### 7. builder 启动检查 Perl

Afilmory 的 builder 在启动时会执行 `perl -v`，没有 Perl 直接退出。GitHub 的 ubuntu runner 自带 Perl；换到精简容器或其他 CI 时要注意。

### 8. 图片数量上限

builder 默认 `maxFileLimit: 1000`。图多要改 `builder.config.ts`。

## 验证

```bash
# 站点
curl -I https://gallery.example.cn

# 缩略图
curl -I https://gallery.example.cn/thumbnails/xxx.jpg

# 原图 + CORS + 缓存
curl -D - -o /dev/null \
  -H "Origin: https://gallery.example.cn" \
  https://img.example.cn/photos/xxx.jpg
```

重点看：

- `Content-Type: image/...`
- `Access-Control-Allow-Origin: *`
- `EO-Cache-Status: HIT`（第一次可能是 MISS）

## 成本和限制

- GitHub Actions：公开仓库的标准 runner 计算免费；缓存 10 GB/仓库。
- R2：10 GB·月存储免费，出网免费；超出按量。
- EdgeOne Makers：免费版有配额，具体看控制台。
- EdgeOne 图片 CDN：国内加速和流量是否计费取决于套餐，开之前先确认。
- 纯静态托管没有 `apps/ssr` 的动态 OG/社交卡片。
- R2 没有中国大陆节点，第一次回源会慢；缓存命中后由 EdgeOne 节点直接返回。国内为主、预算允许的话，可以把原图换到腾讯 COS。

## 总结

这套组合的好处是职责很清楚：

- R2 只管存原图，出网免费；
- Actions 只管构建，公开仓库不烧分钟数；
- Makers 只管托管静态文件；
- EdgeOne CDN 只管国内加速和缓存。

真正要记住的只有一句：**Makers 不绑定 R2，R2 是通过构建时的 S3 读取和 manifest 里的 CDN URL 间接接进来的。**

把这条链路想明白，以后加图、换域名、调缓存都不会无从下手。
