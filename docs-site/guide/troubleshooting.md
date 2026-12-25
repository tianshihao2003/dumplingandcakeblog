# 常见问题

## 开发时组件卡住 / 按钮没反应

控制台出现 `504 Outdated Optimize Dep`：

```bash
rm -rf node_modules/.vite
pnpm dev
```

## 构建报 `EPERM ... data-store.json.tmp`

`pnpm dev` 还开着，先停开发服务器再构建。

## 页面在线上缺内容，本地正常

`src/content` 是副本，主仓 `.gitignore` 默认忽略它。新增公开集合时要加放行规则：

```text
!src/content/<目录>/
```

用 `git check-ignore -v --no-index "src/content/文章/技术分享/x.md"` 实测：无输出 = 会被跟踪。

## `src/content` 里执行 pnpm 报错

那里没有 `package.json`。所有命令回仓库根目录执行。

## 文章里的图片 404

- 相对路径以文章文件所在目录为基准
- `/` 开头是 `public/` 下的路径，不走 Astro 优化
- 远程图需要允许外链
- 图床图片检查 `pnpm images` 是否上传成功

## Swup 换页后脚本不执行

页面交互脚本必须写在 `MainGridLayout` 的 slot 内；监听器用 `AbortController` 清理；跨导航单例用 `window.__xxx` guard。新增 Swup 功能不要改 `swup-lifecycle-controller.ts`，监听 `swup:content:replaced` 自注册。

## 暗色模式样式不生效

全站暗色选择器统一 `:root.dark`，不要用 `.dark` 或媒体查询各写一套。

## CRLF 噪声

`git status` 里一堆 `M`，`git diff` 却是空的：Windows 换行差异。不要提交，也不要批量“修复”。

## 本地首次访问很慢

- `pnpm dev` 第一次访问、或刚改完依赖时，Vite 要按需编译 GSAP、VFX、灵动岛控制器等模块，冷启动十几秒是正常的，第二次访问会快很多。
- 外部字体（ZeoSeven / Google Fonts）已改成非阻塞加载，不会再卡住首屏；网络慢时字体后到，但页面先出来。
- 首页大图、影像层插画、资料卡背景都做过压缩/懒加载；如果又变慢，先看 Network 里哪张图超过 500KB。
- 对比真实速度请用 `pnpm build && pnpm preview`，不要拿 dev 的按需编译速度当线上速度。

## 灵动岛在窄屏不见了

- ≥769px 才显示灵动岛
- ≤768px 是移动端顶栏 + Dock
- 窗口跨断点会自动重载一次

## 其他站点少了某个网站

灵动岛固定显示 `DynamicIsland.astro` 的 `PERSONAL_SITES` 里的 7 项，按 URL hostname 匹配 `src/content/导航/我的网站/` 条目（找不到用内置兜底 URL）；新增/修改站点改 `PERSONAL_SITES` 的 `host` / `name` / `url` / `icon`，不要依赖导航条目的中文名。

`我的网站` 整个分类已在 `scripts/同步书签/index.js` 的书签同步白名单（`PROTECTED_CATEGORIES`）里：Chrome 书签同步不会把英文名改回中文，也不会删掉相册、站点统计等条目；其他分类仍按 Chrome 镜像同步。
