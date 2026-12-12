import type { FriendsPageConfig } from "../types/config";
import { siteConfig } from "./siteConfig";

// 友链数据在 src/content/友链/ 目录下，每个 .md 一个友链；
// 本文件只管页面文案：对话气泡、注意事项、本站信息。

// 友链页面配置
export const friendsPageConfig: FriendsPageConfig = {
	// 页面标题 / 描述留空时用 i18n 里的翻译
	title: "",
	description: "",

	// 是否显示评论区
	showComment: true,

	// 是否打乱排序（true 时忽略 weight）
	randomizeSort: false,

	// 友链申请入口（发给站长即可）
	applyLink: "mailto:3109581507@qq.com",

	// 本站信息，供申请友链的人复制
	siteInfo: {
		name: siteConfig.title,
		desc: "团子和蛋糕的博客，分享技术见解与生活感悟的个人空间。",
		url: siteConfig.site_url,
		avatar: new URL("/assets/ziyuan/dango.webp", siteConfig.site_url).href,
		email: "3109581507@qq.com",
	},

	// 注意事项
	notes: [
		{
			title: "互换原则",
			content: "请先将本站添加到您的友链页面，确认后会添加您的友链",
		},
		{
			title: "链接维护",
			content: "友链网站长期无法访问或内容违规，将会被移除",
		},
		{
			title: "内容要求",
			content: "内容积极向上，不含有任何色情、反动、暴力等违法违规内容",
		},
		{
			title: "站点要求",
			content: "支持 HTTPS，以原创内容为主，能够正常访问且有持续更新",
		},
	],

	// 对话气泡：滚动到申请区时逐个弹出，并逐字打出
	chat: [
		{
			role: "cat",
			name: "捣蛋团",
			text: "哟，来了个新面孔？报上名来，不然本捣蛋团可要往你茶杯里撒辣椒粉咯～",
		},
		{
			role: "owner",
			name: "站长",
			text: "捣蛋团，收敛一点！欢迎各位大佬来小破站串门～",
		},
		{
			role: "cat",
			name: "捣蛋团",
			text: "嘿嘿，被抓包啦～里边请里边请，椅子随便坐，就是别碰我的恶作剧道具哦～",
		},
	],
};
