import { coverImageConfig } from "@/config/coverImageConfig";
import { siteConfig } from "@/config/siteConfig";
import type { ImageFormat } from "@/types/config";

const { randomCoverImage } = coverImageConfig;

/**
 * 根据seed生成确定性hash值
 */
function getSeedHash(seed?: string): number {
	return seed
		? Math.abs(
				seed.split("").reduce((acc, char) => {
					return ((acc << 5) - acc + char.charCodeAt(0)) | 0;
				}, 0),
			)
		: 0;
}

/**
 * 为API URL添加seed参数，确保每篇文章获取不同图片
 */
function appendSeedParam(apiUrl: string, hash: number): string {
	if (hash === 0) return apiUrl;
	const separator = apiUrl.includes("?") ? "&" : "?";
	return `${apiUrl}${separator}v=${hash}`;
}

/**
 * 处理文章封面图
 * 当image字段为"api"时，基于文章信息生成独特的随机索引
 * @param image - 文章frontmatter中的image字段值
 * @param seed - 用于生成唯一URL的种子（文章id或slug）
 */
export function processCoverImageSync(
	image: string | undefined,
	seed?: string,
): string {
	if (!image || image === "") {
		return "";
	}

	if (image !== "api") {
		return image;
	}

	if (
		!randomCoverImage.enable ||
		!randomCoverImage.apis ||
		randomCoverImage.apis.length === 0
	) {
		return "";
	}

	// 按文章 id 的确定性 hash 选图：刷新/构建稳定，同一篇文章在各页面保持一致
	const apiIndex = getSeedHash(seed) % randomCoverImage.apis.length;
	return randomCoverImage.apis[apiIndex];
}

export interface RandomCoverEntry {
	id: string;
	image?: string | null;
}

/**
 * 为同一页面/同一组卡片里的文章分配封面：
 * - 真实 image 原样返回；image === "api" 的按文章 id 确定性 hash 选随机封面；
 * - 同组内若 hash 落到同一张图，按 id 升序做确定性线性探测（不放回），
 *   保证同页随机封面不重复且刷新/构建结果稳定。
 */
export function resolveCoverImagesForEntries(
	entries: RandomCoverEntry[],
): Map<string, string> {
	const result = new Map<string, string>();
	const uniqueEntries = Array.from(
		new Map(entries.map((entry) => [entry.id, entry])).values(),
	);
	const apis = randomCoverImage.apis || [];
	const canRandom = randomCoverImage.enable && apis.length > 0;

	const randomEntries = uniqueEntries
		.filter((entry) => entry.image === "api")
		.slice()
		.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

	const used = new Set<number>();
	for (const entry of randomEntries) {
		if (!canRandom) {
			result.set(entry.id, "");
			continue;
		}
		let apiIndex = getSeedHash(entry.id) % apis.length;
		let probe = 0;
		while (used.has(apiIndex) && probe < apis.length) {
			apiIndex = (apiIndex + 1) % apis.length;
			probe++;
		}
		used.add(apiIndex);
		result.set(entry.id, apis[apiIndex]);
	}

	for (const entry of uniqueEntries) {
		if (!result.has(entry.id)) {
			result.set(entry.id, entry.image || "");
		}
	}
	return result;
}

/**
 * 获取所有随机封面图API URL列表（带seed参数）
 * 用于客户端按顺序尝试，第一个成功即使用，全部失败则显示回退图片
 * @param image - 文章frontmatter中的image字段值
 * @param seed - 用于生成唯一URL的种子（文章id或slug）
 */
export function getApiUrlList(
	image: string | undefined,
	seed?: string,
): string[] {
	if (image !== "api" || !randomCoverImage.enable || !randomCoverImage.apis) {
		return [];
	}

	// 基于文章ID生成固定的哈希值
	const hash = getSeedHash(seed);
	return randomCoverImage.apis.map((api) => appendSeedParam(api, hash));
}

/**
 * 获取图片优化格式配置
 */
export function getImageFormats(): ImageFormat[] {
	const formatConfig = siteConfig.imageOptimization?.formats ?? "both";
	switch (formatConfig) {
		case "avif":
			return ["avif"];
		case "webp":
			return ["webp"];
		default:
			return ["avif", "webp"];
	}
}

/**
 * 获取图片优化质量配置
 */
export function getImageQuality(): number {
	return siteConfig.imageOptimization?.quality ?? 80;
}

/**
 * 获取图片回退格式
 */
export function getFallbackFormat(): "avif" | "webp" {
	const formatConfig = siteConfig.imageOptimization?.formats ?? "both";
	return formatConfig === "avif" ? "avif" : "webp";
}
