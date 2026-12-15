// 内容同步公共逻辑：同步范围、图片引用规范化、基线状态。
// 只处理 Obsidian 源库仍在维护的三个集合；书影音游只同步 book/anime。
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const repoRoot = path.resolve(import.meta.dirname, "..", "..");
export const vaultBlogDir =
	process.env.OBSIDIAN_BLOG_DIR ||
	String.raw`B:\Obsidian Vault Collection\Obsidian Vault content\blog`;
export const contentDir = path.join(repoRoot, "src", "content");
export const cacheFile = path.join(repoRoot, "scripts", ".imagebed-cache.json");
export const stateFile = path.join(repoRoot, "scripts", ".content-sync-state.json");

export const SYNC_SCOPES = {
	文章: null,
	动态: null,
	书影音游: ["book", "anime"],
};

const MD_IMG = /!\[([^\]]*)\]\(\s*([^()]*(?:\([^()]*\)[^()]*)*?)\s*\)/g;
const FM_IMAGE = /^(image):\s*(.+?)\s*$/gm;

export function sha256(input) {
	return createHash("sha256").update(input).digest("hex");
}

export function loadCache() {
	return existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};
}

export function loadState() {
	if (!existsSync(stateFile)) return { version: 1, files: {} };
	try {
		const parsed = JSON.parse(readFileSync(stateFile, "utf8"));
		if (!parsed.files || typeof parsed.files !== "object") parsed.files = {};
		return parsed;
	} catch {
		return { version: 1, files: {} };
	}
}

export function saveState(state) {
	writeFileSync(stateFile, `${JSON.stringify({ version: 1, files: state.files }, null, 2)}\n`);
}

export function splitUrl(raw) {
	let url = raw.trim();
	if (url.startsWith("<") && url.endsWith(">")) url = url.slice(1, -1).trim();
	const title = url.match(/\s+(?:"[^"]*"|'[^']*')$/);
	if (title) url = url.slice(0, -title[0].length).trim();
	return { url, title: title ? title[0] : "" };
}

function isLocalRef(url) {
	return (
		url &&
		!/^(?:https?:)?\/\//i.test(url) &&
		!/^(?:data|mailto):/i.test(url) &&
		!url.startsWith("/")
	);
}

function resolveLocalPath(mdFile, rawUrl) {
	let clean = rawUrl.split(/[?#]/)[0];
	try {
		clean = decodeURIComponent(clean);
	} catch {}
	const abs = path.resolve(path.dirname(mdFile), clean);
	try {
		return statSync(abs).isFile() ? abs : null;
	} catch {
		return null;
	}
}

function imageToken(url, mdFile, cache) {
	if (/^(?:https?:)?\/\//i.test(url)) return `url:${url}`;
	if (/^(?:data|mailto):/i.test(url)) return `raw:${url}`;
	if (url.startsWith("/")) return `root:${url}`;
	const abs = resolveLocalPath(mdFile, url);
	if (abs) {
		const hash = sha256(readFileSync(abs));
		return cache[hash] ? `url:${cache[hash]}` : `local:${hash}`;
	}
	return `raw:${url}`;
}

// 本地图路径 ↔ 图床 URL 归一成同一种 token，避免同一张图的两种写法被当成内容分歧。
export function canonicalText(mdFile, rawText, cache) {
	let text = rawText.replace(/\r\n/g, "\n");
	const fm = text.match(/^---\n([\s\S]*?)\n---/);
	if (fm) {
		const body = fm[1].replace(FM_IMAGE, (_line, key, raw) => {
			const value = raw.trim().replace(/^["']|["']$/g, "");
			return `${key}: @__IMG__(${imageToken(value, mdFile, cache)})`;
		});
		text = `---\n${body}\n---${text.slice(fm[0].length)}`;
	}
	text = text.replace(MD_IMG, (whole, alt, raw) => {
		const { url, title } = splitUrl(raw);
		if (!url) return whole;
		return `![${alt}](@__IMG__(${imageToken(url, mdFile, cache)})${title})`;
	});
	return text;
}

export function canonicalHash(mdFile, rawText, cache) {
	return sha256(canonicalText(mdFile, rawText, cache));
}

export function isScopedRel(collection, rel) {
	if (!(collection in SYNC_SCOPES)) return false;
	const allowed = SYNC_SCOPES[collection];
	if (allowed === null) return true;
	return allowed.includes(rel.split("/")[0]);
}

// 收集 md 中引用的本地相对资源（用于推送时把 Obsidian 本地图片一起带过去）。
export function collectLocalRefs(text) {
	const refs = new Set();
	const normalized = text.replace(/\r\n/g, "\n");
	const fm = normalized.match(/^---\n([\s\S]*?)\n---/);
	if (fm) {
		for (const match of fm[1].matchAll(FM_IMAGE)) {
			const value = match[2].trim().replace(/^["']|["']$/g, "");
			if (isLocalRef(value)) refs.add(value);
		}
	}
	for (const match of normalized.matchAll(MD_IMG)) {
		const { url } = splitUrl(match[2]);
		if (isLocalRef(url)) refs.add(url);
	}
	return [...refs];
}

export function resolveLocalRef(mdFile, rawUrl) {
	return resolveLocalPath(mdFile, rawUrl);
}

async function walk(dir, out = []) {
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) await walk(full, out);
		else out.push(full);
	}
	return out;
}

export async function listScopedMd(root, collection) {
	const map = new Map();
	const base = path.join(root, collection);
	if (!existsSync(base)) return map;
	for (const abs of await walk(base)) {
		if (!/\.(md|mdx)$/i.test(abs)) continue;
		const rel = path.relative(base, abs).replaceAll("\\", "/");
		if (!isScopedRel(collection, rel)) continue;
		map.set(rel, abs);
	}
	return map;
}

// pnpm images 改写博客仓副本后刷新基线，避免下次 sync 把图床 URL 当成远端改动。
export async function refreshBaseForFiles(files, cache) {
	if (!files.length) return;
	const state = loadState();
	let changed = false;
	for (const file of files) {
		const rel = path.relative(contentDir, file).replaceAll("\\", "/");
		const collection = rel.split("/")[0];
		const inner = rel.slice(collection.length + 1);
		if (!isScopedRel(collection, inner)) continue;
		const text = await readFile(file, "utf8");
		state.files[rel] = { hash: canonicalHash(file, text, cache) };
		changed = true;
	}
	if (changed) saveState(state);
}
