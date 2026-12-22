---
version: "v1.76.3"
date: 2026-12-22
time: "17:40"
type: improvement
description: 影视与游戏页接入新分页：每页 12 条，只挂载当前页卡片，筛选/排序/搜索/日历联动并自动回到第 1 页
---

## 影视页分页

- `/movies-games/` 每页 12 条（常见 3–6 列网格的常用倍数，90 条约 8 页）：网格 DOM 只挂载当前页卡片，其余条目保存在内存数组，减少首屏封面与 DOM 渲染压力
- 复用新分页组件同一套 UI 与页码算法（`.article-list-pagination` + `getArticleListPaginationItems`）：上一页 / 下一页、最多 5 个页码与省略号、点击页码跳页、首尾禁用，亮/暗色与窄屏（≤520px 隐藏按钮文字）自适应
- 与左栏筛选联动：搜索（防抖）/ 类型 / 观看状态 / 标签 / 日历日期与月份 / 排序 / 清空 变化时重算总页数并回到第 1 页；无结果时显示空态并隐藏分页；翻页后滚动回结果区顶部；Swup 切页后重新初始化
- 实现集中在 `src/pages/movies-games/index.astro`（内联脚本）与 `src/styles/features/movies-games.css`（`.is-page-hidden`）
- 验证：`pnpm check` 0 错误；dev 4321 浏览器实测翻页/首尾页/筛选/排序/搜索/日历/无结果/Swup 切页/移动端/暗色均正常
