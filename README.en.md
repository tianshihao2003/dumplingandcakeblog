<div align="center">

# 团子和蛋糕的博客
> A Fresh and Beautiful Astro Static Blog Theme Template
>
> ![Node.js >= 24](https://img.shields.io/badge/node.js-%3E%3D24-brightgreen) 
![pnpm >= 9](https://img.shields.io/badge/pnpm-%3E%3D9-blue)
![Astro](https://img.shields.io/badge/Astro-7.5.3-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue)
>
> ![GitHub License](https://img.shields.io/github/license/CuteLeaf/Firefly)
</div>


---
📖 README:
**[简体中文](README.md)** | **[English](README.en.md)**

🚀 Quick Guide:
[**🖥️Live Site**](https://blog.tsh520.cn/) 

⚡ Static Site Generation: Ultra-fast loading speed and SEO optimization based on Astro

🎨 Modern Design: Clean and beautiful interface with customizable theme colors

📱 Mobile-Friendly: Perfect responsive experience with mobile-specific optimizations

🔧 Highly Configurable: Most features can be customized through configuration files

<img alt="DangoCake homepage screenshot" src="./docs/images/1.webp" />
<img alt="Lighthouse scores" src="./docs/images/Lighthouse.png" />

>[!TIP]
>This is a personal blog website based on the Firefly theme template, which is built on the Astro framework. It features a modern design, rich functionality, and excellent performance, making it an ideal platform for sharing thoughts, knowledge, and life experiences.

## ✨ Features

### Core Features

- [x] **Astro 7.5.3 + Tailwind CSS v4** - Ultra-fast static site generation based on Astro 7.5.3, Svelte 5 and Tailwind CSS v4
- [x] **Smooth Animations** - Swup page transition animations for silky smooth browsing experience
- [x] **Responsive Design** - Perfect adaptation for desktop, tablet and mobile devices
- [x] **i18n Structure** - UI strings are maintained in `src/i18n/`; currently only Simplified Chinese is enabled
- [x] **Full-text Search** - Client-side search based on Pagefind, supports article content indexing

### Personalization
- [x] **Dynamic Sidebar** - Supports single sidebar, dual sidebar configuration
- [x] **Article Layout** - Supports list (single column) and grid (multi-column) layouts; the view preference is stored in `localStorage` and kept after refresh with no first-paint flash
- [x] **Static Pagination** - `/posts/` shows 6 posts per page (same for list and grid), with generated static pages `/posts/2/`, `/posts/3/`…; pinned posts are all in the carousel and not counted in pagination
- [x] **Responsive Movies & Games Library** - `/movies-games/` uses a responsive auto-column grid where items per page = columns × rows; client-side pagination is wired to the left-panel filters, sorting, search and calendar
- [x] **Font Management** - Custom font support with rich font selector
- [x] **Hand-drawn Footer** - Doodle Crew footer (wordmark, characters, links, filings and copyright) is fully configurable
- [x] **Light/Dark Mode** - Supports light/dark/system three modes
- [x] **Navbar Customization** - Logo, title, links fully customizable
- [x] **Wallpaper Mode Switching** - Banner wallpaper, fullscreen wallpaper, solid background
- [x] **Theme Color Customization** - 360° hue adjustment

### Page Components
- [x] **Guestbook** - Supports guestbook page
- [x] **Announcement Bar** - Supports sidebar announcement notification
- [x] **Mascot** - Supports both Spine and Live2D animation engines
- [x] **Site Statistics** - Displays article, category, tag counts, total word count, etc.
- [x] **Site Calendar** - Displays current month calendar and published articles for the month
- [x] **Sponsor Page** - Sponsor link redirection, payment QR codes display, sponsor list, in-article sponsor button
- [x] **Share Poster** - Supports generating beautiful article share posters
- [x] **Sakura Effect** - Supports sakura effect, fullscreen sakura animation
- [x] **Friend Links** - Beautiful friend links display page
- [x] **Bangumi / Media Library** - Display anime, games, books and music collection; movies and games are collected on `/movies-games/`
- [x] **Comment System** - Integrates Waline comment system
- [x] **Visit Counter** - Supports calling Waline built-in visit tracking
- [x] **Music Player** - Material Design 3 style music player

### Content Enhancement
- [x] **Image Lightbox** - Fancybox image preview functionality
- [x] **Floating TOC** - Dynamically displays article table of contents, supports anchor jumping, shown when sidebar TOC is hidden
- [x] **Email Protection** - Prevent automated crawlers from directly scraping email addresses to avoid spam
- [x] **Sidebar TOC** - Dynamically displays article table of contents, supports anchor jumping
- [x] **Enhanced Code Blocks** - Based on Expressive Code, supports code folding, line numbers, language identification
- [x] **Math Formula Support** - KaTeX rendering engine, supports inline and block formulas
- [x] **Random Cover Images** - Picks deterministically from the local all-WebP cover pool `1.webp`–`36.webp` by post id, stable across refreshes/builds, with same-page deduplication
- [x] **MDX Directive Components** - Supports directive components such as `::alert` and `:::tabs` in `.mdx` (27 components including Accordion/Tabs/Timeline/Alert/Quiz/Checklist/Mermaid)
- [x] **Universal Markdown Reading Style** - In-site article typography and a portable reference style (`docs/markdown-reading-style.md` / `.css`)
- [x] **Markdown Extensions** - More Markdown extension syntax support

### SEO
- [x] **SEO Optimization** - Complete meta tags and structured data
- [x] **RSS Feed** - Automatically generates RSS Feed
- [x] **Sitemap** - Automatically generates XML Sitemap with page filtering configuration

## 🚀 Quick Start

### Requirements

- Node.js >= 24 (pinned to `24.11.0` in `.nvmrc`; Astro 7.5.3 requires >= 22.23.4)
- pnpm 9.14 (`packageManager` pinned, `preinstall` enforces only-allow pnpm)

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/tianshihao2003/dumplingandcakeblog.git
   cd dumplingandcakeblog
   ```

2. **Install dependencies:**
   ```bash
   # Install pnpm if not installed
   npm install -g pnpm
   
   # Install project dependencies
   pnpm install
   ```

3. **Configure blog:**
   - Edit configuration files in `src/config/` directory to customize blog settings

4. **Start development server:**
   ```bash
   pnpm dev
   ```
   Blog will be available at `http://localhost:4321`

### Platform Hosting Deployment
- **Refer to the [official guide](https://docs.astro.build/en/guides/deploy/) to deploy your blog to Vercel, Netlify, GitHub Pages, Cloudflare Pages, EdgeOne Pages, etc.**

   Framework Preset: `Astro`

   Root Directory: `./`

   Output Directory: `dist`

   Build Command: `pnpm run build`

   Install Command: `pnpm install`

## 📖 Configuration

### Setting Website Language

The site currently enables Simplified Chinese (`zh_CN`) only; UI strings and `SITE_LANG` in `src/config/siteConfig.ts` are maintained as a single-language setup:

```typescript
// Define site language (the current type only supports zh_CN)
const SITE_LANG = "zh_CN";
```

### Configuration File Structure

```
src/
├── config/
│   ├── index.ts                     # Configuration index file (barrel export)
│   ├── siteConfig.ts                # Site basic configuration (language, pagination, etc.)
│   ├── backgroundWallpaper.ts       # Background wallpaper configuration
│   ├── profileConfig.ts             # User profile configuration
│   ├── homeConfig.ts                # Home page visual and content configuration
│   ├── homePortfolioShutterConfig.ts # Home page portfolio shutter animation configuration
│   ├── mobileHomeConfig.ts          # Mobile home page configuration
│   ├── navBarConfig.ts              # Navbar and search configuration
│   ├── sidebarConfig.ts             # Sidebar layout and widget visibility configuration
│   ├── footerConfig.ts              # Hand-drawn Doodle Crew footer (wordmark/crew/links/filings)
│   ├── announcementConfig.ts        # Announcement configuration
│   ├── commentConfig.ts             # Comment system configuration
│   ├── guestbookConfig.ts           # Guestbook configuration
│   ├── momentConfig.ts              # Moment comment configuration
│   ├── friendsConfig.ts             # Friend links configuration
│   ├── circleConfig.ts              # Friend circle configuration (reads same-origin public/circle-data.json, updated by .github/workflows/friend-circle.yml)
│   ├── relationshipConfig.ts        # Relationship/anniversary widget configuration
│   ├── sponsorConfig.ts             # Sponsor configuration
│   ├── licenseConfig.ts             # License configuration
│   ├── adConfig.ts                  # Ad slot configuration
│   ├── musicConfig.ts               # Music player configuration
│   ├── pioConfig.ts                 # Mascot configuration (Spine / Live2D)
│   ├── sakuraConfig.ts              # Sakura effect configuration
│   ├── fontConfig.ts                # Font configuration
│   ├── expressiveCodeConfig.ts      # Code highlighting configuration
│   ├── coverImageConfig.ts          # Article cover / random cover pool configuration
│   ├── externalBangumiConfig.ts     # External bangumi/media data configuration
│   ├── skillsConfig.ts              # Skills / tech stack display configuration
│   ├── ttsConfig.ts                 # Article text-to-speech (TTS) configuration
│   └── notesConfig.ts               # Deprecated/hidden post filter configuration
```

### Article Pagination and Views

- The article list uses static pagination generated by `src/pages/posts/[...page].astro`: `/posts/`, `/posts/2/`, `/posts/3/`… The number of posts per page is controlled by `siteConfig.pagination.postsPerPage` (currently 6 per page, identical in list and grid modes). Pinned posts all go into the carousel and are not counted in pagination.
- The list/grid view preference is stored in `localStorage.postListLayout`. The server renders both list and grid views, and an inline script in `<head>` of `Layout.astro` sets `html[data-article-view]` before first paint, so refreshing or navigating never flashes the list before switching to grid.
- `/movies-games/` uses the same pagination style and algorithm for client-side pagination: filters, sorting, search and calendar changes recalculate the total page count and return to page 1. Grid columns are decided automatically by `auto-fill` and the minimum card width; items per page = columns × rows (1–2 columns: 4 rows, 3–4 columns: 3 rows, ≥5 columns: 2 rows). Window resizing recalculates the page size while preserving the active filters.

### Random Covers and Cover Pool

- `public/assets/images/covers/` contains 36 covers, all WebP, numbered consecutively `1.webp`–`36.webp`, matching `randomCoverImage.apis` in `src/config/coverImageConfig.ts` one-to-one.
- When a post has no `image` (or uses `image: "api"`), a deterministic hash of the post id selects a cover from the pool; the result is stable across refreshes/builds and consistent across pages for the same post. Within the same page (pinned carousel + current page posts on the article list, home deck + category theater, related posts, sidebar recent updates), deterministic deduplication ensures no repeated random cover appears on the same page.
- Posts with a real `image` do not participate in random assignment. Use `/assets/images/post-covers/x.webp` for a local dedicated cover, or an external image bed URL. When adding/replacing covers, keep `covers/1.webp–N.webp` consecutively numbered and sync `randomCoverImage.apis`.

## ⚙️ Article Frontmatter

```yaml
---
title: My First Blog Post
published: 2023-09-09
updated: 2023-09-10   # Optional: last updated date; do not change published when updating old posts
description: This is the first post of my new Astro blog.
image: ""             # Leave empty or use "api" for a random cover; or a local /assets/images/post-covers/x.webp path or image bed URL
tags: [Foo, Bar]
draft: false
lang: zh-CN           # Only set when article language differs from site language in `siteConfig.ts`
pinned: false         # Pin article
comment: true         # Enable comments
order: 1              # Optional: ordering within the same-day folder (higher number comes first)
---
```

> Post categories are derived automatically from the folder path (for example `src/content/文章/技术分享/x.md` → category "技术分享"). The `category` frontmatter field is deprecated and should be omitted.

## 📖 Markdown Extensions

In addition to the default [GitHub Flavored Markdown](https://github.github.com/gfm/) support in Astro, there are some additional Markdown features:

- Admonitions - Supports configuration for GitHub, Obsidian, and VitePress themes
- GitHub Repository Cards
- Enhanced Code Blocks based on Expressive Code
- MDX directive components - Use `::name{...}` / `:::name{...}` / `:name[text]{...}` in `.mdx` to invoke 27 components (Accordion, Tabs, Timeline, Alert, Quiz, StepChecklist, Mermaid, etc.); import the component at the top of the MDX file
- Universal Markdown reading style - In-site article typography shares its source with `docs/markdown-reading-style.md` / `docs/markdown-reading-style.css`, reusable on other sites
- See the guide article `src/content/文章/博客总结/MDX组件指南.mdx` and `src/content/文章/博客总结/网页版通用Markdown阅读样式.md` for the full component reference and copyable examples

## 🧞 Commands

All commands need to be executed in the project root directory:

| Command                    | Action                                              |
|:---------------------------|:----------------------------------------------------|
| `pnpm install`             | Install dependencies                                |
| `pnpm dev`                 | Start local development server at `localhost:4321`  |
| `pnpm build`               | Generate icons → build site to `./dist/` → build Pagefind index |
| `pnpm preview`             | Preview built site locally                          |
| `pnpm check`               | Check for errors in code                            |
| `pnpm type-check`          | Run `tsc --noEmit --isolatedDeclarations` type check |
| `pnpm exec biome ci ./src --reporter=github` | Check-only Biome run matching CI |
| `pnpm format`              | Format code using Biome (rewrites `./src` in place) |
| `pnpm new-post <filename>` | Create new article                                  |
| `pnpm sync` / `pnpm sync:clean` / `pnpm sync:dry` | Sync content with the Obsidian source vault (`--clean` syncs deletions, `--dry-run` prechecks) |
| `pnpm images` / `pnpm images:dry` | Compress and upload local content images to the image bed, rewrite links |
| `pnpm cli cover` / `pnpm cli desc` | AI batch cover generation / article description completion |
| `pnpm icons`               | Regenerate icons |
| `pnpm compress-images`     | Compress images (`--dry-run` precheck) |
| `pnpm docs:dev` / `pnpm docs:build` | Develop / build the `docs-site/` documentation site |
| `pnpm astro ...`           | Execute `astro add`, `astro check` and other commands |
| `pnpm astro --help`        | Display Astro CLI help                              |

## 🙏 Acknowledgments

This blog is based on the [Firefly](https://github.com/CuteLeaf/Firefly) theme template, which is built on the [Astro](https://astro.build) framework and [Tailwind CSS](https://tailwindcss.com).

### Tech Stack

- [Astro 7.5.3](https://astro.build) (with `@astrojs/mdx` 8.2.1 and other official companion packages)
- [Svelte 5](https://svelte.dev) / [Tailwind CSS v4](https://tailwindcss.com)
- [Swup](https://swup.js.org) / [Pagefind](https://pagefind.app)
- [Expressive Code](https://expressive-code.com) / [KaTeX](https://katex.org)
- [Iconify](https://iconify.design)

## 📝 License

This project is licensed under the [MIT license](https://mit-license.org/). See the [LICENSE](./LICENSE) file for details.

Originally based on [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly), which was forked from [saicaca/fuwari](https://github.com/saicaca/fuwari). Thanks to all the original contributors for their valuable work.

**Copyright Notice:**
- Copyright (c) 2024 [saicaca](https://github.com/saicaca) - [fuwari](https://github.com/saicaca/fuwari)
- Copyright (c) 2025 [CuteLeaf](https://github.com/CuteLeaf) - [Firefly](https://github.com/CuteLeaf/Firefly)
- Copyright (c) 2026 [团子和蛋糕](https://blog.tsh520.cn) - Personal Blog

Under the MIT license, you are free to use, modify, and distribute the code, but you must retain the above copyright notice.
