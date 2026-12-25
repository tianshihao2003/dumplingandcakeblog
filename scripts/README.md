# Scripts 工具箱

## 内容同步 / 图床（仓库根直接执行）

```bash
pnpm sync        # Obsidian blog/{文章,动态,书影音游(book|anime)} ↔ 博客仓 src/content 三方同步
pnpm sync:clean  # 同上，并把源库已删除的文件从博客仓删掉
pnpm sync:dry    # 只预检，不写文件
pnpm images      # 压缩本地图上传图床、回写正文，并刷新同步基线
```

- 同步范围只含 `文章`、`动态`、`书影音游/book`、`书影音游/anime`；其余集合与书影音游 `music/game` 只在博客仓维护。
- 基线是 `scripts/.content-sync-state.json`（本地文件，不入库）；本地图按 `scripts/.imagebed-cache.json` 归一成图床 URL 再比较。
- GitHub/PagesCMS 改过之后先 `git pull` 再 `pnpm sync`：只有博客仓改了就反写回 Obsidian 源库；两边同时改同一篇会报冲突，不覆盖任何一边，手动合并后再跑一次。
- 博客仓侧删除的文件会被移入 Obsidian 库 `.trash/content-sync-<时间>/`。

## 其他工具

所有脚本通过统一入口 `cli.js` 调用，只需记住一个命令：

```bash
pnpm cli
```

## 目录结构

```
scripts/
├── cli.js                    # 统一入口
├── 新建文章/                  # 创建新文章
│   └── index.js
├── 生成图标/                  # 图标预处理（构建时自动执行）
│   └── index.js
├── 下载影视/                  # 影视封面下载（TMDB）
│   ├── index.py
│   └── img-anime/
├── 下载音乐/                  # 音乐下载（Meting API）
│   ├── fetch-lrc.py
│   ├── extract-lrc.py
│   ├── downloads/
│   ├── api1.txt
│   └── api2.txt
├── 生成摘要/                  # AI 摘要生成
│   └── index.ts
├── 添加导航/                  # 导航链接管理
│   └── index.js
└── 转WebP/                   # 图片转 WebP 格式
    └── convert-to-webp.mjs
```

## 可用命令

| 命令 | 说明 | 脚本 |
|------|------|------|
| `new` | 创建新文章 | `新建文章/index.js` |
| `media` | 下载影视封面 + 生成 md（TMDB） | `下载影视/index.py` |
| `music` | 下载音乐 + 歌词 + 封面（Meting API） | `下载音乐/fetch-lrc.py` |
| `lrc` | 从本地 M4A 提取歌词/封面 | `下载音乐/extract-lrc.py` |
| `desc` | AI 批量生成文章摘要（千问 API） | `生成摘要/index.ts` |
| `nav` | 添加网站导航条目 | `添加导航/index.js` |
| `bookmarks` | 同步 Chrome 书签 → 博客导航 | `同步书签/index.js` |
| `dev` | 启动本地开发服务器 | `pnpm dev` |
| `build` | 构建生产站点 | `pnpm build` |

## 使用方式

```bash
# 交互菜单（推荐）
pnpm cli

# 子命令直达
pnpm cli new "文章名"
pnpm cli media "片名" [--type=movie|tv] [-y]
pnpm cli music "歌名" --md
pnpm cli lrc <文件或目录>
pnpm cli desc
pnpm cli dev
pnpm cli build
```

所有子命令的额外参数会原样转发给对应的脚本。

## 各脚本详情

### 新建文章/index.js — 创建新文章

创建新文章模板，自动填充 frontmatter。

### 下载影视/index.py — 影视封面下载

从 TMDB 搜索影视并生成 bangumi md 文件。封面输出到 `下载影视/img-anime/`，md 输出到 `src/content/书影音游/anime/`。

### 下载音乐/fetch-lrc.py — 音乐下载

从 Meting API 搜索下载音乐（含歌词/封面），生成 bangumi music md 文件。

#### 搜索下载模式（最常用）

```bash
# 搜索并下载（交互选择）
python scripts/下载音乐/fetch-lrc.py "晴天" "周杰伦" --md

# 指定平台
python scripts/下载音乐/fetch-lrc.py "海阔天空" --md --server=kugou

# 指定输出目录
python scripts/下载音乐/fetch-lrc.py "知我" "国风堂" --md --out=./dl
```

#### 本地文件模式

```bash
# 处理单个文件（提取封面 + 搜索歌词）
python scripts/下载音乐/fetch-lrc.py ./downloads/xxx.m4a

# 批量处理目录
python scripts/下载音乐/fetch-lrc.py ./downloads/ --md
```

#### 参数说明

| 参数 | 说明 |
|------|------|
| `--server=netease` | 音乐平台（netease/tencent/kugou/xiami/baidu），默认 netease |
| `--md` | 生成博客 md 文件 |
| `--no-md` | 不生成 md |
| `--out=./dl` | 指定下载输出目录（默认 `下载音乐/downloads/`） |
| `--api=https://xxx/api` | 自定义 Meting API 端点（可多次使用） |
| `--test` | 诊断模式，测试各平台可用性 |

#### 依赖

- Python 3
- mutagen（`pip install mutagen`）
- 已部署的 Meting API（默认 `https://mu.tsh520.cn/api`）

### 下载音乐/extract-lrc.py — 歌词提取

从本地 M4A/AAC/MP4 音频文件中提取内嵌歌词，保存为 .lrc 文件。无需 ffmpeg，纯 Python 实现。

```bash
# 提取单个文件的歌词
python scripts/下载音乐/extract-lrc.py ./downloads/xxx.m4a

# 批量提取目录下所有音频的歌词
python scripts/下载音乐/extract-lrc.py ./downloads/

# 覆盖已有的 lrc 文件
python scripts/下载音乐/extract-lrc.py ./downloads/ --overwrite
```

依赖：mutagen（`pip install mutagen`）

### 生成摘要/index.ts — 文章摘要生成

调用千问 API 批量为缺少 description 的文章自动生成摘要。

### 同步书签/index.js — Chrome 书签同步到导航

读本机 Chrome 的 `AccountBookmarks`（账号里的）和 `Bookmarks`（仅本机），
把书签栏里的**顶层文件夹当作导航分类**，子文件夹名写成条目的 tags（多层就多个 tag）。
**Chrome 是唯一数据源，博客导航是它的镜像**。

```bash
pnpm cli bookmarks            # 实际写入
pnpm cli bookmarks --dry-run  # 只看会新增/更新/移动/删除多少
```

- Chrome 新增 → 博客新增；改名 / 换文件夹 / 换子文件夹 → 博客跟着改；删除 → 博客删除。
- 只收录书签栏里**分了类**的链接；散在栏上的散链和「其他书签/移动设备书签」不同步。
- 博客里的 `description` 和自定义 `icon` 会保留，其余字段（名称、分类、tags）以 Chrome 为准。
- 在博客里改名字没用，下次同步会被 Chrome 覆盖；要改就在 Chrome 书签管理器里改。
- 一次要删掉超过一半的导航条目时会直接中止，防止 Chrome 书签文件没同步完导致全删。
- 图标默认 `https://favicon.im/<host>`；描述留空，可以在博客里补，之后不会被覆盖。
- 分类的显示名/排序仍由 `src/pages/projects.astro#CATEGORY_META` 决定，新分类没登记就排在最后。

#### 白名单（博客手写条目，Chrome 不覆盖）

脚本顶部 `PROTECTED_CATEGORIES` / `PROTECTED_URLS` 声明的条目以博客为准，Chrome 书签**不改名、不移动、不删除**：

- `PROTECTED_CATEGORIES`：受保护分类（一级文件夹名，当前为 `["我的网站"]`）。该分类下博客已有的 10 条全部受保护：7 个灵动岛站点（DangoCake's Notes / Gallery / QBank / Image / Email / Zepp / COC）+ DangoCake's Blog + DangoCake's umami（站点统计）+ DangoCake's waline（评论后台），都是英文展示名 + `/assets/ziyuan/sites/*.webp` 团子图标；Chrome 里改回中文名、换图标或缺这几条书签都不会动它们。Chrome 里新出现的 URL 仍会新增进该分类（新增后同样受保护）。
- `PROTECTED_URLS`：填完整 URL 即可单独保护（脚本按 `urlKey` 归一化：忽略 hash、末尾斜杠、大小写），跨分类生效，当前为空 `[]`；只想保护个别条目时往里加 URL 即可。
- 增删白名单改脚本顶部这两个常量；输出里的「白名单保留 N」与 dry-run 列表就是当前受保护条目。其余分类照旧按 Chrome 镜像同步。
