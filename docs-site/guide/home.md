# 桌面首页与影像层

桌面首页（≥769px）由四层组成：

1. **拼图 Hero**：封面卡 → 翻面散片 → 合拢成照片 → 照片左移 + 三张票签
2. **数据层**：站点数据 / 博客文章 / 内容索引 / 订阅与联系
3. **角色气泡**：左下角贴纸，点一下冒一句
4. **影像层**：技术陈述 → 横向明信片墙 → 跑马灯与留言气泡

移动端（≤768px）走另一套：`HomeHeroLegacy` + `HomeTickerLegacy` + `HomeDataLayerLegacy`，也就是原来的相机首屏。

## 两套样式怎么隔离

两套首页共用 `.home-hero__*` 类名，不能同时全局加载。`src/components/layout/HomeStyles.astro` 用 `?raw` 读 CSS，再按断点写进 `<style media>`：

```text
≥769px：home-hero / home-hero-dialogue / home-data-layer / home-blinds
≤768px：home-hero-legacy / home-hero-dialogue-legacy / home-data-layer-legacy / home-ticker-legacy
```

跨断点缩放时会自动重载一次，保证脚本按新视口重新初始化。

## 改图片和文字

全部在 `src/config/homeConfig.ts`，文件头有完整索引：

| 想改什么 | 字段 |
| --- | --- |
| 首屏主图 | `hero.photo.main.image` |
| 首屏主图循环视频（可选） | `hero.photo.main.video` |
| 滑进来的第二张图 | `hero.photo.overlay.image` |
| 第二张图的循环视频（可选） | `hero.photo.overlay.video` |
| 左下角贴纸（支持动态 WebP） | `hero.sticker.image` |
| 照片右侧三张票签 | `hero.photo.intro` |
| 角色台词 | `hero.dialogue.lines` |
| 影像层第一幕背景 | `homeBlinds.reveal.backgroundImage` |
| 四张明信片 | `homeBlinds.scenes.items` |
| 底部两张立绘 | `homeBlinds.scenes.standImages` |
| 胶带文字 | `homeBlinds.scenes.marquee.tapes` |
| 留言气泡 | `homeBlinds.scenes.bubbleMessages` |
| 首屏滚动长度 | `hero.mosaic.desktopScrollDistance` |
| 影像层长度 | `homeBlinds.scenes.scrollDistance` |

图片路径以 `/` 开头表示 `public/` 下的文件；也可以填 `https://` 远程图。

主图 / 叠图配了 `video` 时，`image` 仍作拼图封面和播放前的海报图。视频放在桌面首页对应阶段，`preload="none"`，只在拼合/滑入后且首屏在视口内时加载播放；滚走、开启减少动态效果或手机端（≤768px）都不会加载动画视频。

## 三个容易踩的坑

- 首屏左下角还有一张引导贴纸（`HeroGuideSticker`），复用第三屏的贴纸 + 思考泡泡样式：进首屏自动问好，鼠标在首屏移动切换为拼图说明，到第二屏切换为继续下滑提醒，换话时贴纸自动回弹。
- `#main-content-wrapper` 全局是 `overflow: hidden`，会让影像层的 sticky 失效；首页用 `html:has(.home-page)` 单独放开。
- 首屏主图是 LCP 元素，`[...page].astro` 里做了 preload；换图后保持这条 preload 路径一致。
- 移动首页的配置在 `src/config/mobileHomeConfig.ts`，不要和桌面 `homeConfig.ts` 混着改。
