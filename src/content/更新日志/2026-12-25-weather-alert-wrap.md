---
version: "v1.76.11"
date: 2026-12-25
time: "10:35"
type: fix
description: 修复天气小组件气象预警长文本横向溢出卡片：预警独立成行换行显示，超长截断
---

## 天气小组件气象预警不再溢出卡片

- 原因：气象预警标题被放进右栏 `.weather-right` 的轮播 `.weather-slide` 里，而 `.weather-slide` 是 `white-space: nowrap` + 右对齐、`.weather-right` 又 `flex-shrink: 0`，36 字的预警标题（如「2026年12月24日16时河南省郑州市新郑市气象台发布大风蓝色预警信号」）整行向右冲出侧栏卡片边界
- 修复：预警从右栏轮播拆出，改为卡片内独立一行 `.weather-alerts`（占满卡片宽度、`white-space: normal` + `overflow-wrap: anywhere` 自动换行、左侧色条 + 淡色背景、超过 3 行截断）；红/橙/黄/蓝四级颜色与暗色模式样式沿用原类名；多条预警仍按 3 秒轮播；右栏保留「高低温 / AQI」短文本轮播并允许换行兜底
- 涉及文件：`src/components/widget/Weather.astro`、`src/styles/components/weather.css`
