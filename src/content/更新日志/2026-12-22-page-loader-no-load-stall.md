---
version: "v1.75.2"
date: 2026-12-22
time: "10:00"
type: fix
description: 修复首次打开首页时加载页停在 100% 很久：退场不再等 window.load，最长等 3 秒、超时停在 99% 直接退场
---

## 加载页不再被 window.load 拖住

首次打开首页（冷缓存 / 慢网）时，加载页进度会在 100% 停很久才消失。根因是进度超时兜底先把数字画到 100%，而真正隐藏要等 `window.load`（会被远程图片、字体等拖到几十秒）。

- `initPageLoader` 在 `show()` 后立即进入 `hideWhenReady()`，不再监听 `window.load` 才启动退场
- 首屏就绪等待上限从 8 秒降为 3 秒（`DEFAULT_MAX_WAIT`）；超时分支停在 99%（`PROGRESS_TIMEOUT_CAP`）直接退场，不再画到 100%
- 快网下仍会等首屏图片与字体就绪；退场动画时长与流程保持不变
- 涉及文件：`src/utils/page-loader-controller.js`
