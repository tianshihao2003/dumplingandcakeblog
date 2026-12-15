---
version: "v1.73.1"
date: 2026-12-15
time: "17:10"
type: improvement
description: 相关文章固定底部、目录面板底部停在相关文章分隔线、窄屏新增参考站同款目录按钮与抽屉
---

## 文章目录与相关文章调整

- **相关文章固定底部**：右侧目录面板不再渲染/切换到相关文章视图；底部 `RelatedPosts` 在所有宽度下都显示。
- **目录面板底部限位**：`article-toc-panel-controller.ts` 的 `syncDock()` 改为以 `.post-section-divider` 为底部锚点（无分隔线才退回页脚），面板底边最多停在分隔线上方 24px。
- **窄屏右下角目录按钮**：`<96rem`（或非精细指针）时在 `UnifiedDock` 显示参考站 FloatingDock 样式的目录按钮（50×50、圆角 1.25rem、`--navbar-bg` 底色、悬停图标转出文字转入）；`>=96rem` 右侧面板显示时自动隐藏并关闭抽屉。
- **目录抽屉 UI**：点击按钮打开底部抽屉 `#dock-drawer-toc`（圆角顶边、grabber 可点按/拖拽展开、标题「目录」、序号 + 圆点层级、当前项主题色竖条），内容由参考站 `toc-utils.ts` 生成；移动端复用同一套抽屉 UI。
- 新增 `src/styles/components/toc-drawer.css`（经 `main.css` 引入），补全 `tocEmpty` / `expand` / `collapse` 中文文案。
