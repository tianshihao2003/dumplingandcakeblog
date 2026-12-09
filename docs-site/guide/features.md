# 评论、搜索与阅读

## 评论

`src/config/commentConfig.ts` 的 `type` 五选一：

```ts
type: "none" | "waline" | "twikoo" | "giscus" | "disqus" | "artalk";
```

- 文章评论与说说评论共用入口，但各自加载逻辑不同。
- Waline 需要 `PUBLIC_WALINE_SERVER`；邮箱是否必填在 `waline` 段配置。
- 评论组件在 `src/components/comment/`，样式在 `styles/components/comment-*.css` 与 `styles/vendor/`。
- 关掉评论后，文章底部不会渲染评论区，也不会请求评论服务。

## 搜索

- 使用 Pagefind，构建时自动生成索引；生产环境延迟到首次交互再加载。- 入口：灵动岛搜索按钮、移动端 Dock、`/search/` 页面、快捷键 `Ctrl/⌘ + K`。
- 本地开发没有索引时搜索会返回空，`pnpm build` 后才有完整结果。

## 首屏加载动画

- 每个文档第一次打开时显示：白色全屏 + 圆形进度环 + 小脸 + 百分比。
- 进度按图片/字体加载推进，最多等 2 秒，至少显示 0.7 秒；Swup 站内跳转不会重复出现。
- 组件：`src/components/features/PageLoader.astro`；样式：`styles/components/page-loader.css`；控制器：`utils/page-loader-controller.js`。
- 无 JS / 脚本异常时 8 秒自动让开；`prefers-reduced-motion` 下直接隐藏。

## 文章朗读 TTS

- `src/config/ttsConfig.ts` 控制开关与服务地址。
- 服务地址：`PUBLIC_TTS_SERVER`；留空回退系统语音。
- 入口在文章页工具栏，支持暂停、继续、语速与音色。

## 音乐

- `src/config/musicConfig.ts`：Meting API、歌单 id、播放器样式。
- 控制器是 `src/utils/music-player-controller.ts`，跨 Swup 导航保持播放。
- 桌面端右下角是悬浮唱片：点击展开控制条，可拖动换位置；只在首页首屏出现，往下滚过首屏时淡出，移动端由底部 Dock 承接。
- 灵动岛收起态可以显示正在播放的封面与波形（可选）。

## 特效

| 特效 | 配置 |
| --- | --- |
| 樱花 | `sakuraConfig.ts` |
| 玻璃雨珠 | `homeConfig.hero.rain` |
| 像素揭示 | 图片组件自动启用 |
| Live2D / Spine | `pioConfig.ts` |
| 打字机 / 对话 | 首页相关组件 |

## 代码块与图表

- 代码块：`expressiveCodeConfig.ts`，支持主题、行号、语言徽章、折叠。
- 数学：KaTeX；图表：Mermaid、PlantUML。
- Mermaid / PlantUML 的渲染脚本在 `src/plugins/`，图表支持平移缩放。
