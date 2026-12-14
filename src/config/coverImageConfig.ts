import type { CoverImageConfig } from "../types/config";

/**
 * 文章封面图配置
 *
 * enableInPost - 是否在文章详情页显示封面图
 *
 * 随机封面图使用说明：
 * 1. 在文章的 Frontmatter 中添加 image: "api" 即可使用随机图功能
 * 2. 系统会依次尝试所有配置的 API，全部失败后使用备用图片
 *
 * // 文章 Frontmatter 示例：
 * ---
 * title: 文章标题
 * image: "api"
 * ---
 */
export const coverImageConfig: CoverImageConfig = {
	// 是否在文章详情页显示封面图
	enableInPost: false,

	randomCoverImage: {
		// 随机封面图功能开关
		enable: true,
		// 封面图API列表
		apis: [
			"/assets/images/covers/1.webp",
			"/assets/images/covers/2.webp",
			"/assets/images/covers/3.webp",
			"/assets/images/covers/5.webp",
			"/assets/images/covers/10.webp",
			"/assets/images/covers/11.webp",
			"/assets/images/covers/13.webp",
			"/assets/images/covers/17.webp",
			"/assets/images/covers/18.webp",
			"/assets/images/covers/21.webp",
			"/assets/images/covers/23.webp",
			"/assets/images/covers/28.webp",
			"/assets/images/covers/31.webp",
			"/assets/images/covers/32.webp",
			"/assets/images/covers/33.webp",
			"/assets/images/covers/36.webp",
			"/assets/images/covers/45.webp",
			"/assets/images/covers/48.webp",
			"/assets/images/covers/49.webp",
			"/assets/images/covers/50.webp",
			"/assets/images/covers/61.webp",
			"/assets/images/covers/大肥鱼-20261205-07.webp",
			"/assets/images/covers/大肥鱼-20261208-17.webp",
			"/assets/images/covers/大肥鱼-20261208-18.webp",
			"/assets/images/covers/大肥鱼-20261209-20.webp",
			"/assets/images/covers/大肥鱼-20261209-26.webp",
			"/assets/images/covers/Q版本-20261021-10.webp",
			"/assets/images/covers/Q版本-20261209-01.webp",
			"/assets/images/covers/Q版本-20261209-02.webp",
			"/assets/images/covers/Q版本-20261209-03.webp",
			"/assets/images/covers/Q版本-20261209-04.webp",
			"/assets/images/covers/Q版本-20261209-05.webp",
			"/assets/images/covers/Q版本-20261209-06.webp",
			"/assets/images/covers/Q版本-20261209-07.webp",
			"/assets/images/covers/Q版本-20261209-08.webp",
		],
		// API失败时的回退图片路径（相对于src目录或以/开头的public目录路径）
		fallback: "assets/images/cover.avif",
		// 是否显示加载动画
		showLoading: false,
	},
};
