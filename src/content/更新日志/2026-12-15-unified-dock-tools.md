---
version: "v1.74.1"
date: 2026-12-15
time: "20:10"
type: improvement
description: 移动端筛选按钮并入统一悬浮坞，与桌面端共用一套按钮 UI/动效，修复与评论、回顶部按钮重叠
---

## 移动端悬浮坞统一

- `MainGridLayout` 新增 `dock-tools` 命名插槽，用 `Astro.slots.render("dock-tools")` 把页面专属按钮渲染进 `UnifiedDock` 的 `.ud-dock` 内部
- `UnifiedDock` 将 `.ud-btn` / `.ud-btn-icon` / `.ud-btn-label` 基础样式移到全局块，新增 `.ud-btn.is-active` 选中态；通过槽位注入的页面按钮也能复用同一套悬停/选中旋转动效
- 影视与游戏 `/movies-games/`：6 个移动端筛选按钮改为 `.ud-btn` + `ud-btn-icon` / `ud-btn-label`，并入统一悬浮坞，不再单独使用 fixed 容器；去掉旧的描边样式和 `is-island-hidden` 显隐控制
- 动态 `/moments/`：3 个移动端筛选按钮同样并入统一悬浮坞，复用 `.ud-btn` 样式与纵向 flex 列；窄屏（≤1023px）不再把左栏堆在内容上方，平板常驻坞内、手机随 MobileDock 显隐
- 修复移动端加载更多/筛选按钮与评论、回顶部按钮互相覆盖的问题：回顶部按钮出现时会沿同一列平滑上推，不再压住筛选按钮
- 平板 769–1023px 筛选按钮直接排在统一悬浮坞列里；桌面端 >1023px 筛选按钮仍隐藏，桌面布局不变
