import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { albumConfig } from "@/config/albumConfig";
import type { AlbumEntryConfig } from "@/types/config";
import { url } from "@/utils/url-utils";

/**
 * 相册扫描（2026-12-03，参考明仔 my-blog 的实现）
 *
 * 相册 = public/gallery/ 下的一个文件夹，文件夹名就是相册 id。
 * 图片只在本地，构建期用 sharp 读取宽高，前端据此预留 aspect-ratio，
 * 避免瀑布流图片加载时跳动（CLS）。
 */

const GALLERY_DIR = path.join(process.cwd(), "public", "gallery");
const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif)$/i;

export interface GalleryPhoto {
	src: string;
	width: number;
	height: number;
}

export interface GalleryAlbum extends AlbumEntryConfig {
	name: string;
	cover: string;
	photoCount: number;
}

function withBase(assetPath: string): string {
	if (!assetPath) return "";
	if (/^(https?:)?\/\//i.test(assetPath) || /^(data|blob):/i.test(assetPath)) {
		return assetPath;
	}
	const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
	return url(normalized);
}

function safeAlbumId(albumId: string): string | null {
	// 只允许单层文件夹名，挡掉 ../ 之类的路径穿越
	if (!albumId || albumId !== path.basename(albumId)) return null;
	if (albumId === "." || albumId === "..") return null;
	return albumId;
}

export function albumDir(albumId: string): string | null {
	const safe = safeAlbumId(albumId);
	return safe ? path.join(GALLERY_DIR, safe) : null;
}

/** 列出 public/gallery/ 下所有相册文件夹（跳过隐藏目录） */
export function listAlbumIds(): string[] {
	if (!fs.existsSync(GALLERY_DIR)) return [];
	return fs
		.readdirSync(GALLERY_DIR, { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
		.map((entry) => entry.name)
		.sort((a, b) => a.localeCompare(b, "zh-CN"));
}

/** 扫描一个相册文件夹里的所有图片，并按 cover.* → 其余文件的顺序返回 */
export async function scanAlbumPhotos(
	albumId: string,
): Promise<GalleryPhoto[]> {
	const dir = albumDir(albumId);
	if (!dir || !fs.existsSync(dir)) return [];

	const files = fs
		.readdirSync(dir)
		.filter((file) => IMAGE_RE.test(file))
		.sort((a, b) => a.localeCompare(b, "zh-CN", { numeric: true }));

	const coverIndex = files.findIndex((file) => /^cover\./i.test(file));
	if (coverIndex > 0) {
		const [coverFile] = files.splice(coverIndex, 1);
		files.unshift(coverFile);
	}

	const photos = await Promise.all(
		files.map(async (file): Promise<GalleryPhoto | null> => {
			const filePath = path.join(dir, file);
			try {
				const { width, height } = await sharp(filePath).metadata();
				if (!width || !height) return null;
				return {
					src: withBase(
						`/gallery/${encodeURIComponent(albumId)}/${encodeURIComponent(file)}`,
					),
					width,
					height,
				};
			} catch (error) {
				console.warn(`[album] 无法读取图片尺寸，已跳过：${filePath}`, error);
				return null;
			}
		}),
	);

	return photos.filter((photo): photo is GalleryPhoto => photo !== null);
}

/** 封面优先级：手动指定 > cover.* 文件 > 第一张图片 */
export function getAlbumCover(
	album: AlbumEntryConfig,
	photos: GalleryPhoto[],
): string {
	if (album.cover) return withBase(album.cover);
	const coverFile = photos.find((photo) => /\/cover\.[^/]+$/i.test(photo.src));
	return coverFile?.src || photos[0]?.src || "";
}

/**
 * 把封面压成一张极小的模糊图，内联为 data URI 作为详情页背景。
 * 原图仍然走单独请求，模糊图只负责「一进页面就有颜色」。
 */
export async function buildAlbumBackground(
	albumId: string,
	photo: GalleryPhoto,
): Promise<string> {
	const dir = albumDir(albumId);
	if (!dir) return "";
	const fileName = decodeURIComponent(photo.src.split("/").pop() || "");
	const filePath = path.join(dir, fileName);
	try {
		const background = await sharp(filePath)
			.resize({ width: 480, withoutEnlargement: true })
			.blur(8)
			.webp({ quality: 55 })
			.toBuffer();
		return `data:image/webp;base64,${background.toString("base64")}`;
	} catch (error) {
		console.warn(`[album] 背景图生成失败：${filePath}`, error);
		return "";
	}
}

/**
 * 汇总所有相册。
 * 排序：配置里登记过的按配置顺序，未登记的按文件夹名排在后面；
 * 一张图都没有的文件夹直接跳过（不展示、也不生成详情页）。
 */
export async function getAlbums(): Promise<GalleryAlbum[]> {
	const configured = albumConfig.albums;
	const configuredIds = new Set(configured.map((album) => album.id));
	const discovered = listAlbumIds();

	const ids = [
		...configured.map((album) => album.id),
		...discovered.filter((id) => !configuredIds.has(id)),
	];

	const albums = await Promise.all(
		ids.map(async (id) => {
			const photos = await scanAlbumPhotos(id);
			if (photos.length === 0) return null;
			const meta = configured.find((album) => album.id === id);
			const album: AlbumEntryConfig = meta ?? { id };
			return {
				...album,
				name: album.name || id,
				cover: getAlbumCover(album, photos),
				photoCount: photos.length,
			} satisfies GalleryAlbum;
		}),
	);

	return albums.filter((album): album is GalleryAlbum => album !== null);
}
