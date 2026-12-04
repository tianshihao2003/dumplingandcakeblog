import type { AlbumConfig } from "@/types/config";

/**
 * 相册配置（2026-12-03 按明仔的 my-blog 重构）
 *
 * 图片直接放在 public/gallery/<文件夹名>/ 里，**文件夹名即相册 id**。
 * 这里只登记可选的元数据（名称/日期/地点/标签/描述/封面），
 * 没有登记的文件夹也会被自动扫描出来，名称缺省用文件夹名。
 *
 * - 文件夹里一张图都没有 → 不出现在列表、也不生成详情页
 * - 封面优先级：cover 字段 > 文件夹里的 cover.* > 第一张图
 * - 支持 jpg / jpeg / png / webp / avif / gif
 *
 * 例：public/gallery/大肥鱼人设/0.png … → 访问 /album/大肥鱼人设/
 */
export const albumConfig: AlbumConfig = {
	albums: [
		{
			id: "大肥鱼人设",
			name: "大肥鱼三视图",
			description:
				"收录大肥鱼人设三视图，由 GPT Image2.5 生成，用于角色形象设计参考。",
			location: "gpt2.5",
			date: "2026-10-24",
			tags: ["大肥鱼", "GPT生图", "三视图"],
		},
		{
			id: "大肥鱼k2",
			name: "大肥鱼k2",
			description:
				"本相册收录大肥鱼（deepsekk 鲸鱼娘）相关图片，二次元幻想设定，呈现深海氛围、角色造型与情绪表达。图片由 Krea2 生成，用于记录创作过程与视觉参考。",
			location: "gpt2.5",
			date: "2026-10-24",
			tags: ["大肥鱼", "krea2"],
		},
	],
};
