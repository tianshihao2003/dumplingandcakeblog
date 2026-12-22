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
		// 封面图列表（已统一编号为 1.webp…36.webp，仅保留 public/assets/images/covers/ 实际存在的文件）
		apis: [
			"/assets/images/covers/1.webp",
			"/assets/images/covers/2.webp",
			"/assets/images/covers/3.webp",
			"/assets/images/covers/4.webp",
			"/assets/images/covers/5.webp",
			"/assets/images/covers/6.webp",
			"/assets/images/covers/7.webp",
			"/assets/images/covers/8.webp",
			"/assets/images/covers/9.webp",
			"/assets/images/covers/10.webp",
			"/assets/images/covers/11.webp",
			"/assets/images/covers/12.webp",
			"/assets/images/covers/13.webp",
			"/assets/images/covers/14.webp",
			"/assets/images/covers/15.webp",
			"/assets/images/covers/16.webp",
			"/assets/images/covers/17.webp",
			"/assets/images/covers/18.webp",
			"/assets/images/covers/19.webp",
			"/assets/images/covers/20.webp",
			"/assets/images/covers/21.webp",
			"/assets/images/covers/22.webp",
			"/assets/images/covers/23.webp",
			"/assets/images/covers/24.webp",
			"/assets/images/covers/25.webp",
			"/assets/images/covers/26.webp",
			"/assets/images/covers/27.webp",
			"/assets/images/covers/28.webp",
			"/assets/images/covers/29.webp",
			"/assets/images/covers/30.webp",
			"/assets/images/covers/31.webp",
			"/assets/images/covers/32.webp",
			"/assets/images/covers/33.webp",
			"/assets/images/covers/34.webp",
			"/assets/images/covers/35.webp",
			"/assets/images/covers/36.webp",
		],
		// API失败时的回退图片路径（相对于src目录或以/开头的public目录路径）
		fallback: "assets/images/cover.avif",
		// 是否显示加载动画
		showLoading: false,
	},
};
