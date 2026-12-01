// 把 Obsidian 库的 blog/ 复制到博客仓的 src/content。
// 源库图片保持本地，博客副本在这里或后续步骤里做图床化。
//
// 用法：
//   node scripts/sync-content.mjs            全量复制
//   node scripts/sync-content.mjs --clean    复制并删除目标里多出来的文件
//   OBSIDIAN_BLOG_DIR=... node scripts/sync-content.mjs
import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const SRC =
	process.env.OBSIDIAN_BLOG_DIR ||
	String.raw`B:\Obsidian Vault Collection\Obsidian Vault content\blog`;
const DEST = path.join(repoRoot, "src", "content");

const clean = process.argv.includes("--clean");

if (!existsSync(SRC)) {
	console.error(`源目录不存在: ${SRC}`);
	process.exit(1);
}

await mkdir(DEST, { recursive: true });

const srcEntries = (await readdir(SRC, { withFileTypes: true })).filter(
	(e) => e.isDirectory() && !e.name.startsWith("."),
);
const srcNames = new Set(srcEntries.map((e) => e.name));

let copied = 0;

for (const entry of srcEntries) {
	const from = path.join(SRC, entry.name);
	const to = path.join(DEST, entry.name);
	await cp(from, to, { recursive: true, force: true, errorOnExist: false });
	copied++;

	const files = await countFiles(to);
	console.log(`  ${entry.name}  (${files} files)`);
}

if (clean) {
	const destEntries = (await readdir(DEST, { withFileTypes: true })).filter(
		(e) => e.isDirectory() && !e.name.startsWith("."),
	);
	for (const entry of destEntries) {
		if (!srcNames.has(entry.name)) {
			await rm(path.join(DEST, entry.name), { recursive: true, force: true });
			console.log(`  removed ${entry.name}`);
		}
	}
}

console.log(`\nsynced ${copied} dirs -> ${DEST}`);

async function countFiles(dir) {
	let n = 0;
	try {
		const entries = await readdir(dir, { withFileTypes: true });
		for (const e of entries) {
			if (e.isDirectory()) n += await countFiles(path.join(dir, e.name));
			else n++;
		}
	} catch {
		// ignore
	}
	return n;
}
