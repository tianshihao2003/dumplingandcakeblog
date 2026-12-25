---
version: "v1.78.1"
date: 2026-12-25
time: "11:35"
type: improvement
description: /projects/ 导航页「我的网站」的博客、站点统计、Waline 评论三条改为 DangoCake's 英文名并换上新团子头像
---

## 「我的网站」剩余三条统一英文名与团子头像

「我的网站」分类里还没改名的博客、站点统计、Waline 评论后台三条，这次统一成与其它 7 条一致的 `DangoCake's` 英文命名，并换上新的团子头像（128×128 WebP，`public/assets/ziyuan/sites/`）：

| 文件（原中文文件名保留） | 名字 | 图标 |
| --- | --- | --- |
| `src/content/导航/我的网站/团子和蛋糕的博客.md` | DangoCake's Blog | `blog.webp` |
| `src/content/导航/我的网站/站点统计.md` | DangoCake's umami | `umami.webp` |
| `src/content/导航/我的网站/评论管理后台.md` | DangoCake's waline | `waline.webp` |

- url 与 description 原样保留；其它 7 个条目和灵动岛 `PERSONAL_SITES` 不动
- 三条均走本地团子图标，不再引用外部图床或 `material-symbols:monitoring`
- 涉及文件：上述 3 个导航 md、`public/assets/ziyuan/sites/{blog,umami,waline}.webp`（新增）
