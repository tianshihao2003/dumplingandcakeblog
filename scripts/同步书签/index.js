#!/usr/bin/env node

/**
 * 同步 Chrome 书签 → 博客仓库的 src/content/导航（Chrome 是唯一数据源）
 *
 * 用法：
 *   pnpm cli bookmarks [--dry-run] [--nav-dir <路径>]
 *
 * 导航自 2026-12-19 起不再留存 Obsidian，直接以博客仓库 src/content/导航 为源
 * （可用 BLOG_REPO_DIR 或 --nav-dir 改）。其余内容集合（文章/动态/书影音游）
 * 仍以 Obsidian 为源，由 pnpm sync 三方同步；导航不在 sync 范围内，不会被它碰。
 * 同步完导航后跑桌面「博客站-一键发布.bat」（sync → 图床 → commit + push）才到线上。
 * 禁忌：本脚本只写导航目录内的 .md，绝不碰 Obsidian 库任何文件、也不碰仓库其他内容。
 *
 * 数据源（按顺序合并，同 URL 去重）：
 *   Chrome/User Data/Default/AccountBookmarks  登录账号里的书签
 *   Chrome/User Data/Default/Bookmarks         仅本机的书签
 *
 * 规则：
 *   书签栏的顶层文件夹 = 导航分类
 *   一级文件夹下的子文件夹 = 该分类里条目的 tags（多层就多几个 tag）
 *   散在书签栏上的链接、其他书签、移动端书签不同步
 *   博客导航 = Chrome 书签栏的镜像：
 *     - Chrome 新增 → 博客新增
 *     - Chrome 改名 / 换文件夹 / 换子文件夹 → 博客跟着改
 *     - Chrome 删除 → 博客删除（包括以前手写的条目）
 *   博客里手写的 description / icon 会保留，其余字段以 Chrome 为准
 *
 * 安全阀：一次要删掉超过一半的导航条目时直接中止（防止书签文件没同步完导致全删）。
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const DRY = process.argv.includes("--dry-run");

// 导航的唯一源是博客仓库的 src/content/导航（不再经过 Obsidian）
const REPO_DIR =
	process.env.BLOG_REPO_DIR ||
	String.raw`E:\GithubProgect\MyRunProject\dumplingandcakeblog`;
const navArgIdx = process.argv.indexOf("--nav-dir");
const NAV_DIR = path.resolve(
	navArgIdx !== -1 && process.argv[navArgIdx + 1]
		? process.argv[navArgIdx + 1]
		: path.join(REPO_DIR, "src", "content", "导航"),
);

// 目标目录必须已存在：缺失时宁可中止，也不把全部书签当新条目重建（会丢手写描述）
if (!fs.existsSync(NAV_DIR)) {
	console.error(`导航目录不存在，已中止: ${NAV_DIR}\n先确认目录位置，或用 --nav-dir 指定。`);
	process.exit(1);
}

// 禁忌防线：任何写/删路径必须落在导航目录内，越界立即中止
const NAV_ROOT = NAV_DIR + path.sep;
function safeAbs(rel) {
	const abs = path.resolve(NAV_DIR, rel);
	if (abs !== NAV_DIR && !abs.startsWith(NAV_ROOT)) {
		console.error(`路径越界，已中止: ${rel}`);
		process.exit(1);
	}
	return abs;
}

const PROFILE_DIR = path.join(
	os.homedir(),
	"AppData",
	"Local",
	"Google",
	"Chrome",
	"User Data",
	"Default",
);

// ═══════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════

const readJson = (file) => {
	try {
		return JSON.parse(fs.readFileSync(file, "utf-8"));
	} catch {
		return null;
	}
};

const normEol = (text) => text.replace(/\r\n/g, "\n");

// 去重用：忽略锚点、末尾斜杠、大小写差异
function urlKey(raw) {
	try {
		const u = new URL(raw);
		u.hash = "";
		return u.href.replace(/\/+$/, "").toLowerCase();
	} catch {
		return "";
	}
}

// 文件名不能含 Windows 非法字符；书签标题里常混零宽字符，一律清掉
const fileSafe = (name) =>
	(name || "")
		.replace(/[\u0000-\u001F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
		.replace(/[\\/:*?"<>|#%]/g, "")
		.replace(/\s+/g, " ")
		.trim()
		.slice(0, 60) || "未命名";

// 书签标题就是网址时，用域名当文件名
function fileNameBase(item) {
	if (/^https?:\/\//i.test(item.name)) {
		try {
			return fileSafe(new URL(item.url).hostname.replace(/^www\./, ""));
		} catch {}
	}
	return fileSafe(item.name);
}

function faviconOf(raw) {
	try {
		return `https://favicon.im/${new URL(raw).hostname}`;
	} catch {
		return "";
	}
}

function mdContent({ name, url, icon, description, tags }) {
	const lines = ["---", `name: ${JSON.stringify(name)}`, `url: ${JSON.stringify(url)}`];
	if (icon) lines.push(`icon: ${JSON.stringify(icon)}`);
	if (description) lines.push(`description: ${JSON.stringify(description)}`);
	if (tags?.length) lines.push(`tags: ${JSON.stringify(tags)}`);
	lines.push("---", "");
	return lines.join("\n");
}

// ═══════════════════════════════════════════════════
// 读取 Chrome 书签
// ═══════════════════════════════════════════════════

const BAR_FILES = ["AccountBookmarks", "Bookmarks"];

function bookmarkBars() {
	return BAR_FILES.map((file) => readJson(path.join(PROFILE_DIR, file))?.roots?.bookmark_bar).filter(
		Boolean,
	);
}

function collectBookmarks() {
	const items = new Map(); // urlKey -> { url, name, category, tags }

	const add = (node, category, tags) => {
		if (node.type === "url") {
			const url = (node.url || "").trim();
			if (!/^https?:\/\//i.test(url)) return; // chrome://、javascript: 之类跳过
			const key = urlKey(url);
			if (!key || items.has(key)) return;
			items.set(key, {
				url,
				name: (node.name || url).trim(),
				category: fileSafe(category) || "未分类",
				tags: [...new Set(tags.map(fileSafe).filter(Boolean))],
			});
			return;
		}
		if (node.type === "folder") {
			for (const child of node.children || []) add(child, category, tags);
		}
	};

	// 只同步书签栏里分了类的；一级文件夹 = 分类，下面的子文件夹链 = tags
	for (const bar of bookmarkBars()) {
		for (const child of bar.children || []) {
			if (child.type !== "folder") continue;
			const category = fileSafe(child.name);

			const walk = (node, tags) => {
				for (const item of node.children || []) {
					if (item.type === "url") add(item, category, tags);
					else if (item.type === "folder") walk(item, [...tags, fileSafe(item.name)]);
				}
			};

			walk(child, []);
		}
	}
	return items;
}

// ═══════════════════════════════════════════════════
// 扫描现有导航
// ═══════════════════════════════════════════════════

function listMd(dir) {
	if (!fs.existsSync(dir)) return [];
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const full = path.join(dir, e.name);
		if (e.isDirectory()) return listMd(full);
		return e.name.endsWith(".md") ? [full] : [];
	});
}

function field(fm, key) {
	const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
	if (!m) return "";
	const raw = m[1].trim();
	if (raw.startsWith('"')) {
		try {
			return JSON.parse(raw);
		} catch {}
	}
	return raw.replace(/^["']|["']$/g, "");
}

function readEntry(full) {
	const text = fs.readFileSync(full, "utf-8");
	const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	const meta = fm ? fm[1] : "";
	const url = field(meta, "url").split(/\s+/)[0];
	return {
		rel: path.relative(NAV_DIR, full).split(path.sep).join("/"),
		url,
		key: urlKey(url),
		icon: field(meta, "icon"),
		description: field(meta, "description"),
		text,
	};
}

function uniqueRel(item, base) {
	let rel = `${item.category}/${base}.md`;
	if (!usedFiles.has(rel)) return rel;
	let host = "";
	try {
		host = new URL(item.url).hostname.replace(/^www\./, "").replace(/\./g, "-");
	} catch {}
	rel = `${item.category}/${base}-${host}.md`;
	let n = 2;
	while (usedFiles.has(rel)) rel = `${item.category}/${base}-${n++}.md`;
	return rel;
}

// ═══════════════════════════════════════════════════
// 计划：博客 = Chrome 书签栏的镜像
// ═══════════════════════════════════════════════════

const bookmarks = collectBookmarks();
if (bookmarks.size === 0) {
	console.error(
		`没读到书签，检查路径是否存在：\n  ${path.join(PROFILE_DIR, "AccountBookmarks")}\n  ${path.join(PROFILE_DIR, "Bookmarks")}`,
	);
	process.exit(1);
}

const files = listMd(NAV_DIR).map(readEntry);
const byKey = new Map();
for (const entry of files) {
	if (!entry.key) continue;
	byKey.set(entry.key, [...(byKey.get(entry.key) || []), entry]);
}

// 先算删除：Chrome 里没有的条目 + 同一 URL 的多余副本
const missing = files.filter((e) => e.key && !bookmarks.has(e.key));
const extraDupes = [...byKey.values()].flatMap((list) => list.slice(1));
const deletions = [...missing, ...extraDupes];
if (deletions.length > files.length / 2) {
	console.error(
		`准备删除 ${deletions.length}/${files.length} 条导航，超过一半，已中止。\n` +
			"如果确认要按 Chrome 清空，先检查 Chrome 的书签文件是否完整。",
	);
	process.exit(1);
}

const deletedRels = new Set(deletions.map((e) => e.rel));
const usedFiles = new Set(
	files.filter((e) => !deletedRels.has(e.rel)).map((e) => e.rel),
);

const stat = { create: 0, update: 0, move: 0, delete: deletions.length, unchanged: 0 };
const samples = { create: [], update: [], move: [], delete: [] };

const moves = [];
for (const [key, item] of bookmarks) {
	const existing = (byKey.get(key) || []).find((e) => !deletedRels.has(e.rel));
	const icon = existing?.icon || faviconOf(item.url);
	const description = existing?.description || "";
	const content = mdContent({ ...item, icon, description });

	if (!existing) {
		const rel = uniqueRel(item, fileNameBase(item));
		usedFiles.add(rel);
		stat.create++;
		samples.create.push(`${item.category}/${item.name}`);
		moves.push({ rel, content, from: null });
		continue;
	}

	const oldBase = path.basename(existing.rel, ".md");
	const baseIsClean = fileSafe(oldBase) === oldBase && !/^https?/i.test(oldBase);
	const base = baseIsClean ? oldBase : fileNameBase(item);
	const targetRel = `${item.category}/${base}.md`;
	const rel =
		existing.rel === targetRel || !usedFiles.has(targetRel)
			? targetRel
			: uniqueRel(item, base);

	usedFiles.delete(existing.rel);
	usedFiles.add(rel);

	if (rel !== existing.rel) {
		stat.move++;
		samples.move.push(`${existing.rel} → ${rel}`);
		moves.push({ rel, content, from: existing.rel });
	} else if (normEol(existing.text) !== content) {
		stat.update++;
		samples.update.push(`${item.category}/${item.name}`);
		moves.push({ rel, content, from: null });
	} else {
		stat.unchanged++;
	}
}

// ═══════════════════════════════════════════════════
// 执行
// ═══════════════════════════════════════════════════

if (!DRY) {
	for (const entry of deletions) fs.unlinkSync(safeAbs(entry.rel));

	for (const op of moves) {
		const abs = safeAbs(op.rel);
		fs.mkdirSync(path.dirname(abs), { recursive: true });
		fs.writeFileSync(abs, op.content, "utf-8");
		if (op.from && op.from !== op.rel) fs.unlinkSync(safeAbs(op.from));
	}

	// 清掉空目录（只删空目录）
	const prune = (dir) => {
		for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
			if (!e.isDirectory()) continue;
			const full = path.join(dir, e.name);
			prune(full);
			if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
		}
	};
	if (fs.existsSync(NAV_DIR)) prune(NAV_DIR);
}

// ═══════════════════════════════════════════════════
// 输出
// ═══════════════════════════════════════════════════

console.log(`Chrome 书签 ${bookmarks.size} 条${DRY ? "（dry-run，不写文件）" : ""}`);
console.log(`  写入目标: ${NAV_DIR}`);
console.log(
	`  新增 ${stat.create}  更新 ${stat.update}  移动 ${stat.move}  删除 ${stat.delete}  未变 ${stat.unchanged}`,
);
for (const [kind, label] of [
	["create", "新增"],
	["move", "移动"],
	["update", "更新"],
	["delete", "删除"],
]) {
	const list = samples[kind];
	if (!list.length) continue;
	const shown = list.slice(0, 5).join("、");
	console.log(`  ${label}: ${shown}${list.length > 5 ? ` 等 ${list.length} 条` : ""}`);
}
