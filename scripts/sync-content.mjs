// Obsidian 库 blog/{文章,动态,书影音游} ↔ 博客仓 src/content 的三方同步。
// - 只同步这三个集合（书影音游只同步 book/anime），其余集合留在博客仓、不碰。
// - 基线记录在 scripts/.content-sync-state.json：只有一边改动就自动推送/拉回；
//   两边同时改了同一篇则停下报冲突，不覆盖任何一边。
// 用法：
//   node scripts/sync-content.mjs            同步
//   node scripts/sync-content.mjs --clean    同时把库里已删除的文件从博客仓删掉
//   node scripts/sync-content.mjs --dry-run  只预检，不写文件
//   OBSIDIAN_BLOG_DIR=... node scripts/sync-content.mjs
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import {
	SYNC_SCOPES,
	canonicalHash,
	collectLocalRefs,
	contentDir,
	listScopedMd,
	loadCache,
	loadState,
	resolveLocalRef,
	saveState,
	vaultBlogDir,
} from "./lib/content-sync.mjs";

const clean = process.argv.includes("--clean");
const dryRun = process.argv.includes("--dry-run");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const vaultTrashDir = path.join(vaultBlogDir, "..", ".trash", `content-sync-${stamp}`);

if (!existsSync(vaultBlogDir)) {
	console.error(`源目录不存在: ${vaultBlogDir}`);
	process.exit(1);
}

const cache = loadCache();
const state = loadState();
const prevFiles = { ...state.files };

const pushed = [];
const pulled = [];
const removed = [];
const remotelyDeleted = [];
const conflicts = [];
const pendingDelete = [];
const seenKeys = new Set();

const log = (msg) => console.log(`${dryRun ? "[dry-run] " : ""}${msg}`);

async function copyLocalAssets(collection, vaultAbs, text) {
	const collectionRoot = path.join(vaultBlogDir, collection);
	for (const ref of collectLocalRefs(text)) {
		const src = resolveLocalRef(vaultAbs, ref);
		if (!src) continue;
		const rel = path.relative(collectionRoot, src);
		if (rel.startsWith("..") || path.isAbsolute(rel)) continue;
		const dest = path.join(contentDir, collection, rel);
		await mkdir(path.dirname(dest), { recursive: true });
		await copyFile(src, dest);
	}
}

for (const collection of Object.keys(SYNC_SCOPES)) {
	const vaultFiles = await listScopedMd(vaultBlogDir, collection);
	const repoFiles = await listScopedMd(contentDir, collection);
	const rels = [...new Set([...vaultFiles.keys(), ...repoFiles.keys()])].sort((a, b) =>
		a.localeCompare(b, "zh-CN"),
	);

	for (const rel of rels) {
		const key = `${collection}/${rel}`;
		seenKeys.add(key);
		const vAbs = vaultFiles.get(rel);
		const rAbs = repoFiles.get(rel);
		const prev = prevFiles[key];

		if (vAbs && rAbs) {
			const vText = await readFile(vAbs, "utf8");
			const rText = await readFile(rAbs, "utf8");
			const vHash = canonicalHash(vAbs, vText, cache);
			const rHash = canonicalHash(rAbs, rText, cache);

			if (vHash === rHash) {
				state.files[key] = { hash: vHash };
				continue;
			}
			if (!prev) {
				conflicts.push({ key, reason: "两边内容不一致且没有同步基线" });
				continue;
			}
			const vChanged = vHash !== prev.hash;
			const rChanged = rHash !== prev.hash;
			if (vChanged && !rChanged) {
				if (!dryRun) {
					await mkdir(path.dirname(rAbs), { recursive: true });
					await writeFile(rAbs, vText);
					await copyLocalAssets(collection, vAbs, vText);
				}
				state.files[key] = { hash: vHash };
				pushed.push(key);
			} else if (!vChanged && rChanged) {
				if (!dryRun) {
					await mkdir(path.dirname(vAbs), { recursive: true });
					await writeFile(vAbs, rText);
				}
				state.files[key] = { hash: rHash };
				pulled.push(key);
			} else {
				conflicts.push({ key, reason: "Obsidian 与博客仓两边都改了这一篇" });
			}
			continue;
		}

		if (vAbs) {
			if (!prev) {
				const vText = await readFile(vAbs, "utf8");
				const vHash = canonicalHash(vAbs, vText, cache);
				if (!dryRun) {
					const rTarget = path.join(contentDir, collection, rel);
					await mkdir(path.dirname(rTarget), { recursive: true });
					await writeFile(rTarget, vText);
					await copyLocalAssets(collection, vAbs, vText);
				}
				state.files[key] = { hash: vHash };
				pushed.push(key);
				continue;
			}
			const vText = await readFile(vAbs, "utf8");
			const vHash = canonicalHash(vAbs, vText, cache);
			if (vHash !== prev.hash) {
				conflicts.push({ key, reason: "博客仓已删除该文件，但 Obsidian 里又改过" });
				continue;
			}
			if (!dryRun) {
				const trashTarget = path.join(vaultTrashDir, collection, rel);
				await mkdir(path.dirname(trashTarget), { recursive: true });
				await rename(vAbs, trashTarget);
			}
			delete state.files[key];
			remotelyDeleted.push(`${key} → .trash/${path.basename(vaultTrashDir)}/${collection}/${rel}`);
			continue;
		}

		if (rAbs) {
			if (!prev) {
				const rText = await readFile(rAbs, "utf8");
				const rHash = canonicalHash(rAbs, rText, cache);
				const vTarget = path.join(vaultBlogDir, collection, rel);
				if (!dryRun) {
					await mkdir(path.dirname(vTarget), { recursive: true });
					await writeFile(vTarget, rText);
				}
				state.files[key] = { hash: rHash };
				pulled.push(key);
				continue;
			}
			const rText = await readFile(rAbs, "utf8");
			const rHash = canonicalHash(rAbs, rText, cache);
			if (rHash !== prev.hash) {
				conflicts.push({ key, reason: "Obsidian 里已删除该文件，但博客仓又改过" });
				continue;
			}
			if (!clean) {
				pendingDelete.push(key);
				continue;
			}
			if (!dryRun) await rm(rAbs, { force: true });
			delete state.files[key];
			removed.push(key);
		}
	}
}

// 基线里还留着、但两边都已不存在的条目直接清掉
for (const key of Object.keys(prevFiles)) {
	if (!seenKeys.has(key)) delete state.files[key];
}

if (!dryRun) saveState(state);

for (const key of pushed) log(`推送 → 博客仓: ${key}`);
for (const key of pulled) log(`拉回 → Obsidian: ${key}`);
for (const key of removed) log(`从博客仓删除: ${key}`);
for (const item of remotelyDeleted) log(`远端已删除，移入库回收站: ${item}`);
for (const key of pendingDelete) log(`库里已删除，加 --clean 才会从博客仓删除: ${key}`);
for (const item of conflicts) console.error(`冲突: ${item.key}（${item.reason}）`);

log(
	`同步完成：推送 ${pushed.length}，拉回 ${pulled.length}，删除 ${removed.length}，远端删除 ${remotelyDeleted.length}，待清理 ${pendingDelete.length}，冲突 ${conflicts.length}`,
);

if (conflicts.length > 0) {
	console.error("请手动合并/处理冲突文件后重新运行 pnpm sync。");
	process.exit(1);
}
