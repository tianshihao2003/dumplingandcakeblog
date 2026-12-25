/**
 * 朋友圈（Friends Circle）配置
 * 数据来源：hexo-circle-of-friends Simple Mode 生成的 data.json。
 * 2026-12-25 起不再依赖外部 cir.tsh520.cn，改由本仓库 GitHub Actions
 * （.github/workflows/friend-circle.yml，每天一次 23 6 * * *）用上游 v6.0.6 的 fcircle_core
 * 抓取友链页文章，产物写到站内同源 public/circle-data.json（data.db 存 scripts/朋友圈/data.db）。
 */

export interface CircleConfig {
	/** data.json 的访问地址 */
	dataUrl: string;
	/** 每页显示的文章数量 */
	pageSize: number;
	/** 是否显示统计卡片 */
	showStats: boolean;
	/** 是否显示文章序号 */
	showFloor: boolean;
	/** 缓存时间（毫秒），避免重复请求 */
	cacheTime: number;
}

export const circleConfig: CircleConfig = {
	// 站内同源的数据文件（构建时从 public/circle-data.json 直出），不走外部服务
	dataUrl: "/circle-data.json",

	// 每页显示 24 篇文章（桌面端 4 列 × 6 行）
	pageSize: 24,

	// 显示统计卡片（友链总数、活跃数、文章数等）
	showStats: true,

	// 不显示文章序号
	showFloor: false,

	// 缓存 5 分钟
	cacheTime: 5 * 60 * 1000,
};
