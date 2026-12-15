---
version: "v1.72.1"
date: 2026-12-15
time: "11:35"
type: improvement
description: 首页技术栈文案与两侧时间线更新，延后文案淡化起点，版权年份改为 2023
---

## 首页文案与时间线

- 影像层技术陈述换成新版：JAVA → ASTRO / TYPESCRIPT → PYTHON → SQL / DOCKER / LINUX / GIT / GITHUB → AI AGENT，10 个关键词均补齐图标
- 两侧时间线更新为 5 条：2023 JAVA 入门、2024 站点 Astro、2024 前端折腾、2025 Python 入门、2026 AI Agent

## 首屏引导与版权

- 文案逐词淡化起点从 `0.26` 延后到 `0.32`，滚到该节时先完整露出整段文字再开始淡化（`home-blinds-controller.ts`）
- 页脚版权年份从 `2025-2026` 改为 `2023-2026`（`footerConfig.ts`，同步更新博客使用指南示例）
