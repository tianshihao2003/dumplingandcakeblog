/**
 * 「不进 /posts/ 文章列表页、不进 RSS」的自用系列笔记文件夹（归档页照常显示）。
 *
 * 只放自用学习笔记；「已弃用」文章不再属于这里 —— 它已拆到下方 deprecatedPostFolders，
 * 由 src/utils/content-utils.ts 的统一可见性 helper 全站排除（只在 /archive/ 与文章详情页可见）。
 *
 * 值写分类文件夹路径（与 src/content/文章/<分类路径>/ 一致，支持多级），匹配按「路径段」：
 *   "Java笔记本"               → 命中 Java笔记本/xxx.md，不会误伤 Java笔记本2/
 *   "编程学习/JavaWeb学习笔记" → 命中该文件夹及其子文件夹下的全部文章
 *
 * ⚠️ 只影响三处调用点（都调了 utils/content-utils 的 excludeHiddenNotes）：
 *     src/pages/posts/[...page].astro（文章列表页）
 *     src/pages/rss.xml.ts、src/pages/rss.astro（RSS 与它的预览页）
 *    **分类图谱 /categories/、首页、归档、搜索、统计、sitemap 都不受影响**
 *    （归档页保留是刻意的：自用笔记与已弃用文章在 /archive/ 仍可回溯）。
 *    已弃用文章已拆到 deprecatedPostFolders，全站仅归档与详情页可见（见 content-utils helper）。
 *    想连首页/归档一起隐藏，就在对应页面的调用点加一次 excludeHiddenNotes 即可。
 *
 * 以后想增删：在这个数组里加/删一行。
 */
export const notesHiddenFromLists: string[] = [
	"编程学习/JavaWeb学习笔记", // 113 篇
	"编程学习/Python学习笔记", // 68 篇
	"编程学习/LangChain学习笔记", // 25 篇
	"编程学习/MySQL学习笔记", // 17 篇
	"编程学习/JavaWebAI", // 49 篇
	"Java笔记本", // 13 篇
	"学习路线", // 2 篇（站长 2026-10-03 追加）
];

/**
 * 「已弃用」文章目录（按路径段前缀匹配，支持多级，如 "已弃用" 命中 已弃用/**）。
 *
 * 口径：全站只有 /archive/ 归档页与文章详情页可见；首页、/posts/、分类/标签计数、知识图谱、
 * 搜索索引、RSS、sitemap、统计、热力图、api json、相关文章、上下篇导航、书影音游页等
 * 所有出口一律排除。判定统一走 src/utils/content-utils.ts 的可见性 helper，不要在调用处手写。
 *
 * 本文件保持纯函数（不依赖 astro:content），astro.config.mjs 的 sitemap 过滤也复用这里的判定。
 */
export const deprecatedPostFolders: string[] = ["已弃用"];

/**
 * 归一化：去反斜杠、去 md/mdx 扩展名、小写、空格转连字符 ——
 * 与 src/utils/category-tree.ts 的 normalizeCategory 保持同一套规则
 * （Astro 生成 entry id 时会把大写转小写、空格转连字符，配置里写正常写法即可）。
 */
function normalize(idOrFolder: string): string {
	return idOrFolder
		.replace(/\\/g, "/")
		.replace(/\.(md|mdx)$/i, "")
		.toLowerCase()
		.replace(/\s+/g, "-")
		.replace(/^\/+|\/+$/g, "");
}

function matchesFolder(id: string, folders: readonly string[]): boolean {
	const target = normalize(id);
	return folders.some((folder) => {
		const prefix = normalize(folder);
		if (!prefix) return false;
		return target === prefix || target.startsWith(`${prefix}/`);
	});
}

/** 某篇文章（entry id）是否属于「不进列表」的自用系列笔记文件夹 */
export function isHiddenFromLists(id: string): boolean {
	return matchesFolder(id, notesHiddenFromLists);
}

/** 某篇文章（entry id）是否属于「已弃用」目录 */
export function isDeprecatedPost(id: string): boolean {
	return matchesFolder(id, deprecatedPostFolders);
}

/**
 * 某个页面 URL / 路径是否指向「已弃用」文章（供 sitemap 过滤与搜索端兜底使用）。
 * 只匹配 /posts/<slug>/ 形式的文章详情页；非文章页或解析失败返回 false。
 */
export function isDeprecatedPostUrl(rawUrl: string): boolean {
	let pathname: string;
	try {
		pathname = new URL(rawUrl, "https://example.invalid").pathname;
	} catch {
		return false;
	}
	let decoded = pathname;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		// 非法转义就按原串匹配
	}
	const match = /^\/posts\/(.+?)\/?$/.exec(decoded);
	if (!match) return false;
	return isDeprecatedPost(match[1]);
}
