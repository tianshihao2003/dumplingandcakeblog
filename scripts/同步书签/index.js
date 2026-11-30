#!/usr/bin/env node

/**
 * 同步 Chrome 书签 → 博客导航
 *
 * 用法：
 *   pnpm cli bookmarks [--dry-run]
 *
 * 数据源（按顺序合并，同 URL 去重）：
 *   Chrome/User Data/Default/AccountBookmarks  登录账号同步下来的书签
 *   Chrome/User Data/Default/Bookmarks         本地书签
 *
 * 规则：
 *   书签栏的顶层文件夹 = 导航分类
 *   一级文件夹下的子文件夹 = 该分类里条目的 tags（多层就多几个 tag）
 *   直接放在书签栏上的散链不收录（没有分类，多半是临时搜索页）
 *   已存在于导航里的同 URL 条目一律跳过，不动手写的内容
 *   脚本只更新/删除自己生成的文件（记录在 .manifest.json）
 *   自己生成的文件被手改过（改名/描述/图标）就不再覆盖，书签删了也不删它
 *
 * 每次运行会生成 scripts/同步书签/待补进Chrome.md：
 *   博客有、Chrome 没有的地址，方便反向补进浏览器
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const NAV_DIR = path.join(ROOT, "src", "content", "导航");
const MANIFEST = path.join(__dirname, ".manifest.json");
const REPORT = path.join(__dirname, "待补进Chrome.md");
const DRY = process.argv.includes("--dry-run");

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

const hashOf = (text) =>
	crypto
		.createHash("sha1")
		.update(text.replace(/\r\n/g, "\n"))
		.digest("hex")
		.slice(0, 16);

// 兼容旧版 manifest（值直接是路径字符串）
const entryOf = (value) => {
	if (!value) return { file: "", hash: null };
	return typeof value === "string" ? { file: value, hash: null } : value;
};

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

// 分类/文件名不能含 Windows 非法字符；# % 会让 URL 路由出错
// 书签标题里常混零宽字符（反爬/复制粘贴留下），文件名里一律清掉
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

function mdContent({ name, url, icon, tags }) {
	const lines = ["---", `name: ${JSON.stringify(name)}`, `url: ${JSON.stringify(url)}`];
	if (icon) lines.push(`icon: ${JSON.stringify(icon)}`);
	if (tags?.length) lines.push(`tags: ${JSON.stringify(tags)}`);
	lines.push("---", "");
	return lines.join("\n");
}

// 分类里已有同名文件（手写条目）时，用域名/序号让开，绝不覆盖别人的文件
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
// 读取书签
// ═══════════════════════════════════════════════════

function chromeRoots(file) {
	return Object.values(readJson(path.join(PROFILE_DIR, file))?.roots || {});
}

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
					else if (item.type === "folder")
						walk(item, [...tags, fileSafe(item.name)]);
				}
			};

			walk(child, []);
		}
	}
	return items;
}

// 所有 Chrome 书签（含散链、其他书签、移动端），只用于反向对账
function allChromeUrls() {
	const urls = new Set();
	const walk = (node) => {
		if (!node) return;
		if (node.type === "url") {
			const key = urlKey(node.url || "");
			if (key) urls.add(key);
		}
		for (const child of node.children || []) walk(child);
	};
	for (const file of BAR_FILES) {
		for (const root of chromeRoots(file)) walk(root);
	}
	return urls;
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

function frontmatter(text) {
	const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	return m ? m[1] : "";
}

function field(fm, key) {
	const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
	if (!m) return "";
	const raw = m[1].trim();
	let value = raw;
	if (raw.startsWith('"')) {
		try {
			value = JSON.parse(raw);
		} catch {}
	} else {
		value = raw.replace(/^["']|["']$/g, "");
	}
	// 手写的 url 偶尔后面跟了说明文字
	return key === "url" ? value.split(/\s+/)[0] : value;
}

function readEntry(file) {
	const fm = frontmatter(fs.readFileSync(file, "utf-8"));
	return { name: field(fm, "name"), url: field(fm, "url") };
}

// ═══════════════════════════════════════════════════
// 主流程
// ═══════════════════════════════════════════════════

const bookmarks = collectBookmarks();
if (bookmarks.size === 0) {
	console.error(
		`没读到书签，检查路径是否存在：\n  ${path.join(PROFILE_DIR, "AccountBookmarks")}\n  ${path.join(PROFILE_DIR, "Bookmarks")}`,
	);
	process.exit(1);
}
const manifest = readJson(MANIFEST) || {};

const navFiles = listMd(NAV_DIR);
const existingByUrl = new Map(); // urlKey -> 相对路径
const usedFiles = new Set(); // 已占用的相对路径
for (const full of navFiles) {
	const rel = path.relative(NAV_DIR, full).split(path.sep).join("/");
	usedFiles.add(rel);
	const key = urlKey(readEntry(full).url);
	if (key) existingByUrl.set(key, rel);
}

const stat = { create: 0, update: 0, skip: 0, remove: 0, edited: 0, kept: 0 };
const samples = { create: [], update: [], skip: [], remove: [], edited: [], kept: [] };
const nextManifest = {};

for (const [key, item] of bookmarks) {
	const prev = entryOf(manifest[key]);
	const oldRel = prev.file;
	const oldAbs = oldRel ? path.join(NAV_DIR, oldRel) : "";
	const generated = oldRel && fs.existsSync(oldAbs);
	const content = mdContent({ ...item, icon: faviconOf(item.url) });

	if (generated) {
		const oldContent = fs.readFileSync(oldAbs, "utf-8");
		const edited = Boolean(prev.hash) && hashOf(oldContent) !== prev.hash;

		// 手改过的条目以博客为准，不再用 Chrome 的名字/图标覆盖
		if (edited) {
			nextManifest[key] = { file: oldRel, hash: prev.hash };
			usedFiles.add(oldRel);
			stat.edited++;
			samples.edited.push(item.name);
			continue;
		}

		const oldBase = path.basename(oldRel, ".md");
		// 文件名里混了零宽字符或直接是网址时，换成干净的名字
		const baseIsClean = fileSafe(oldBase) === oldBase && !/^https?/i.test(oldBase);
		const base = baseIsClean ? oldBase : fileNameBase(item);
		const targetRel = `${item.category}/${base}.md`;
		const targetAbs = path.join(NAV_DIR, targetRel);
		// 同步盘可能把换分类前的旧副本放回来；同 URL 的副本直接接管，不再另起名字
		const targetIsSameUrl =
			targetRel !== oldRel &&
			fs.existsSync(targetAbs) &&
			urlKey(readEntry(targetAbs).url) === key;
		const rel =
			oldRel === targetRel || targetIsSameUrl ? targetRel : uniqueRel(item, base);

		nextManifest[key] = { file: rel, hash: hashOf(content) };
		usedFiles.add(rel);
		if (rel !== oldRel) usedFiles.delete(oldRel);
		if (rel === oldRel && oldContent.replace(/\r\n/g, "\n") === content) continue;

		stat.update++;
		samples.update.push(`${item.category}/${item.name}`);
		if (!DRY) {
			if (rel !== oldRel && fs.existsSync(path.join(NAV_DIR, oldRel))) {
				fs.unlinkSync(path.join(NAV_DIR, oldRel));
			}
			fs.mkdirSync(path.dirname(path.join(NAV_DIR, rel)), { recursive: true });
			fs.writeFileSync(path.join(NAV_DIR, rel), content, "utf-8");
		}
		continue;
	}

	if (existingByUrl.has(key)) {
		stat.skip++;
		samples.skip.push(item.name);
		continue;
	}

	const rel = uniqueRel(item, fileNameBase(item));
	usedFiles.add(rel);
	nextManifest[key] = { file: rel, hash: hashOf(content) };
	stat.create++;
	samples.create.push(`${item.category}/${item.name}`);
	if (!DRY) {
		fs.mkdirSync(path.dirname(path.join(NAV_DIR, rel)), { recursive: true });
		fs.writeFileSync(path.join(NAV_DIR, rel), content, "utf-8");
	}
}

// 书签里已删除的条目：只删脚本自己生成且没被手改过的文件
for (const [key, raw] of Object.entries(manifest)) {
	if (nextManifest[key]) continue;
	const prev = entryOf(raw);
	const abs = path.join(NAV_DIR, prev.file);
	if (!fs.existsSync(abs)) continue;

	const edited = Boolean(prev.hash) && hashOf(fs.readFileSync(abs, "utf-8")) !== prev.hash;
	if (edited) {
		// 手改过就留下来，当作手写条目，以后不再归脚本管
		stat.kept++;
		samples.kept.push(prev.file);
		continue;
	}

	stat.remove++;
	samples.remove.push(prev.file);
	// rmSync 在这台机器上会静默失败并让 node 崩掉（0xC0000409），删文件只用 unlinkSync
	if (!DRY) fs.unlinkSync(abs);
}

if (!DRY) {
	fs.writeFileSync(
		MANIFEST,
		`${JSON.stringify(
			Object.fromEntries(Object.entries(nextManifest).sort(([a], [b]) => a.localeCompare(b))),
			null,
			2,
		)}\n`,
		"utf-8",
	);

	// 清掉同步后空掉的分类目录（只删空目录）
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
// 反向对账：博客有、Chrome 没有的地址
// ═══════════════════════════════════════════════════

const chromeUrls = allChromeUrls();
const blogEntries = (DRY ? navFiles : listMd(NAV_DIR)).map((full) => {
	const rel = path.relative(NAV_DIR, full).split(path.sep).join("/");
	const { name, url } = readEntry(full);
	return { rel, name: name || url, url, key: urlKey(url) };
});

const missing = blogEntries
	.filter((e) => e.key && !chromeUrls.has(e.key))
	.sort((a, b) => {
		const ca = a.rel.slice(0, a.rel.lastIndexOf("/"));
		const cb = b.rel.slice(0, b.rel.lastIndexOf("/"));
		return ca.localeCompare(cb, "zh") || a.name.localeCompare(b.name, "zh");
	});

const byUrl = new Map();
for (const e of blogEntries) {
	if (!e.key) continue;
	byUrl.set(e.key, [...(byUrl.get(e.key) || []), e.rel]);
}
const duplicates = [...byUrl.entries()].filter(([, files]) => files.length > 1);

if (missing.length && !DRY) {
	const groups = new Map();
	for (const e of missing) {
		const category = e.rel.slice(0, e.rel.lastIndexOf("/")) || "未分类";
		if (!groups.has(category)) groups.set(category, []);
		groups.get(category).push(e);
	}
	const lines = [
		"# 待补进 Chrome 的书签",
		"",
		"> 博客导航里有、Chrome 书签里没有的地址。由 `pnpm cli bookmarks` 自动生成。",
		"> 在 Chrome 里按同样分类建文件夹加进去，下次同步就会自己消失。",
		"",
		`共 ${missing.length} 条`,
		"",
	];
	for (const [category, list] of groups) {
		lines.push(`## ${category}`, "");
		for (const e of list) lines.push(`- [ ] ${e.name} — ${e.url}`);
		lines.push("");
	}
	if (duplicates.length) {
		lines.push("## 博客里同 URL 重复的条目（建议删一份）", "");
		for (const [key, files] of duplicates) lines.push(`- ${key} → ${files.join("、")}`);
		lines.push("");
	}
	fs.writeFileSync(REPORT, lines.join("\n"), "utf-8");
} else if (!DRY && fs.existsSync(REPORT)) {
	fs.unlinkSync(REPORT);
}

// ═══════════════════════════════════════════════════
// 输出
// ═══════════════════════════════════════════════════

console.log(`Chrome 书签 ${bookmarks.size} 条${DRY ? "（dry-run，不写文件）" : ""}`);
console.log(
	`  新增 ${stat.create}  更新 ${stat.update}  跳过(已存在) ${stat.skip}  删除 ${stat.remove}  保留手改 ${stat.kept}  手改未覆盖 ${stat.edited}`,
);
for (const [kind, label] of [
	["create", "新增"],
	["update", "更新"],
	["skip", "跳过"],
	["remove", "删除"],
	["kept", "保留手改"],
	["edited", "手改未覆盖"],
]) {
	const list = samples[kind];
	if (!list.length) continue;
	const shown = list.slice(0, 5).join("、");
	console.log(`  ${label}: ${shown}${list.length > 5 ? ` 等 ${list.length} 条` : ""}`);
}
console.log(
	`  博客有、Chrome 没有：${missing.length} 条${missing.length && !DRY ? "（已写到 scripts/同步书签/待补进Chrome.md）" : ""}`,
);
console.log(`  博客内同 URL 重复：${duplicates.length} 组`);
