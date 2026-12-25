---
version: "v1.77.1"
date: 2026-12-25
time: "10:55"
type: feature
description: 把友链朋友圈数据抓取搬进博客仓库自己的 GitHub Actions，/circle/ 改为读取站内同源 /circle-data.json，不再依赖 fork 仓库与 cir.tsh520.cn
---

## 朋友圈数据链路迁回本仓库

原先 `/circle/` 的数据来自外部 `https://cir.tsh520.cn/data.json`，由 fork 仓库 `tianshihao2003/hexo-circle-of-friends` 的 CI 每 2 小时生成。fork 仓库的 Actions 被 GitHub 禁用后，数据停在 2026-10-14（文章停在 10-13）。这次改为在本博客仓库里跑同一套抓取程序：

- **新增 `.github/workflows/friend-circle.yml`**：每 6 小时（`23 */6 * * *`，避开整点）和手动 `workflow_dispatch` 触发；下载上游 `Rock-Candy-Tea/hexo-circle-of-friends` v6.0.6 的 `linux-x86_64-unknown-linux-musl.zip`（URL 与 sha256 均 pin 在 `env` 里校验），解压后的 `fcircle_core` 只放在 `$RUNNER_TEMP`，**不会提交进仓库**；跑完把生成的 `data.json` 写到 `public/circle-data.json`、`data.db` 回写到 `scripts/朋友圈/data.db` 并自动 commit/push
- **新增 `scripts/朋友圈/`**：`fc_settings.yaml`（`LINK` 指向 `https://blog.tsh520.cn/friends/` + `theme: "firefly"`、`SIMPLE_MODE: true`、`DATABASE: sqlite`、`OUTDATE_CLEAN: 60`）与 `css_rules.yaml`（基于上游 v6.0.6，在 `link_page_rules` 里补回上游缺失的 `firefly` 主题选择器：`.friend-card` 的 `data-title` / `data-siteurl`，`.friend-card-avatar__img` 的 `data-src`），另外 `data.db` 作为 sqlite 历史库随仓库保存
- **`src/config/circleConfig.ts`**：`dataUrl` 从 `https://cir.tsh520.cn/data.json` 改为站内同源 `/circle-data.json`（构建时由 `public/circle-data.json` 直出），`src/pages/circle.astro` 无需改动
- **`public/circle-data.json`**：先用旧的 `cir.tsh520.cn/data.json` 作为初始文件（50 位好友 / 33 活跃 / 366 篇），避免上线后 `/circle/` 空白，之后由新 workflow 覆盖更新
- **文档同步**：`CLAUDE.md` 第 0 / 2 / 3.4 / 15 节改为新链路，`docs-site/guide/pages.md`、`docs-site/guide/configs.md`、`docs/deploy-edgeone-pages.md` 与两份 README 同步更新；fork 仓库 `tianshihao2003/hexo-circle-of-friends` 保留不动仅作备份

⚠️ 后续改 `src/components/features/FriendCard.astro` 的 `data-title` / `data-siteurl` / `data-src` 时，必须同步改 `scripts/朋友圈/css_rules.yaml` 的 `firefly` 选择器，否则朋友圈抓不到友链。
