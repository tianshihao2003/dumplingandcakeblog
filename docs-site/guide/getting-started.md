# 快速开始

> 本博客是基于 **Astro + Firefly** 深度定制的个人站，不是直接套用原版主题。文档按「这个仓库实际怎么跑」来写。

## 环境要求

- Node.js **24+**（根目录 `.nvmrc` 固定 `24.11.0`；Astro 7.5.3 要求 >= 22.23.4）
- pnpm **9.14**（仓库用 `preinstall` 强制 only-allow pnpm）
- Git

## 安装

```bash
git clone https://github.com/tianshihao2003/dumplingandcakeblog.git
cd dumplingandcakeblog
pnpm install
```

`src/content` 在本地是 Obsidian 内容库的复制副本，第一次克隆后先同步一次：

```bash
pnpm sync
```

## 启动

```bash
pnpm dev
```

默认地址 `http://localhost:4321`。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 开发服务器 |
| `pnpm check` | `astro check`，类型与诊断 |
| `pnpm build` | 生成图标 → Astro 构建 → Pagefind 索引 |
| `pnpm sync` | 从 Obsidian 库同步内容到 `src/content` |
| `pnpm images` | 把文章图片上传到图床 |
| `pnpm new-post` | 新建文章 |
| `pnpm exec biome ci ./src --reporter=github` | 与 CI 一致的代码检查 |

> `pnpm lint` / `pnpm format` 会直接改写 `src`，只想检查时用上面的 `biome ci`。

## 下一步

- [项目结构](/guide/structure)
- [配置总览](/guide/configs)
- [桌面首页与影像层](/guide/home)
