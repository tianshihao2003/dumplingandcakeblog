---
version: "v1.76.7"
date: 2026-12-22
time: "19:10"
type: improvement
description: 文章列表改为每页 6 篇（列表/网格一致，共 6 页），同页随机封面确定性去重
---

## 每页 6 篇与随机封面去重

- `siteConfig.pagination.postsPerPage` 由 10 改为 6：32 篇常规文章生成 `/posts/`～`/posts/6/` 共 6 页（前 5 页各 6 篇，末页 2 篇），列表与网格两种视图每页均为 6 条；置顶轮播保持不变，不计入分页
- 随机封面改为确定性分配（`src/utils/image-utils.ts#processCoverImageSync`）：缺 `image`/`image: "api"` 的文章按文章 id hash 选 `covers/1.webp–36.webp`，刷新和构建结果稳定
- 新增 `resolveCoverImagesForEntries()`：同组内若随机封面冲突按 id 升序确定性线性探测去重；已接入文章列表同页（置顶轮播 + 当前页常规文章）、首页牌堆 + 分类剧场、相关文章与侧栏最近更新；带真实 `image` 的文章不参与
- 验证：`pnpm check` 0 错误；dev 4321 实测 `/posts/` 1–6 页与列表/网格模式每页条数、同页 6 张随机封面全不重复且无裂图、刷新后封面不变、分页 1–6 与上一页/下一页/页码跳转正常；首页随机封面同样无重复
