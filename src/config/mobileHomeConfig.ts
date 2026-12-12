import { profileConfig } from "./profileConfig";
import { siteConfig } from "./siteConfig";
import { skillsConfig } from "./skillsConfig";

/**
 * 移动端旧首页（相机首屏 + 跑马灯 + 地图数据层）的配置。
 * 只作用于 ≤768px；桌面拼图首页的配置见 homeConfig.ts。
 * 想换手机端背景 / 台词，改这里对应的 hero.backgroundImage / hero.dialogue。
 */

// 构建时自动扫描背景图文件夹
const _deskGlob = import.meta.glob(
	"../assets/images/backgrounds/desktop/*.{webp,png,jpg,jpeg,avif}",
	{ eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const _mobGlob = import.meta.glob(
	"../assets/images/backgrounds/mobile/*.{webp,png,jpg,jpeg,avif}",
	{ eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const _deskImgs = Object.values(_deskGlob);
const _mobImgs = Object.values(_mobGlob);

const replicaRoot = "/assets/images/home";
const bioLines = Array.isArray(profileConfig.bio)
	? profileConfig.bio
	: profileConfig.bio
		? [profileConfig.bio]
		: [];
const primaryBio = bioLines[0] || siteConfig.description || "";
const displayName = profileConfig.displayName || profileConfig.name;

export const mobileHomeConfig = {
	avatar: "assets/images/avatar.webp",
	avatarOnWork: "assets/images/avatar.webp",
	avatarOffWork: "assets/images/avatar2.webp",
	name: profileConfig.name,
	displayName,
	nameBadge: siteConfig.title,
	occupation: profileConfig.occupation,
	bio: profileConfig.bio,

	hero: {
		backgroundImage:
			_deskImgs.length > 0 ? _deskImgs[0] : `${replicaRoot}/main/home.webp`,
		backgroundImageMobile:
			_mobImgs.length > 0
				? _mobImgs[0]
				: `${replicaRoot}/main/home-mobile.webp`,
		backgroundImagePool: _deskImgs.length > 0 ? _deskImgs : [],
		backgroundImageMobilePool: _mobImgs.length > 0 ? _mobImgs : [],
		speechAccentImage: `${replicaRoot}/main/home2-1.webp`,
		dialogue: {
			enabled: true,
			speakers: {
				host: "团子",
				visitor: "访客",
			},
			menuTitle: "想聊点什么？",
			typingSpeed: 45,
			autoDelay: 1600,
			intro: [
				{ speaker: "host", text: "欸，来客人啦。欢迎来到 DangoCake's Blog。" },
				{
					speaker: "host",
					text: `这里是 ${profileConfig.name} 的个人空间，技术、生活和喜欢的东西都会慢慢收进来。`,
				},
				{ speaker: "host", text: primaryBio },
				{ speaker: "host", text: "想先了解哪一块？点下面的话题，我们慢慢逛。" },
			],
			topics: [
				{
					title: "关于我",
					lines: [
						{ speaker: "visitor", text: "这里的站长是谁呀？" },
						{
							speaker: "host",
							text: `${profileConfig.name}，也可以叫 ${displayName}。`,
						},
						{
							speaker: "host",
							text:
								profileConfig.occupation || "喜欢折腾技术，也认真记录生活。",
						},
						{
							speaker: "host",
							text: bioLines[1] || "如果你喜欢，那么欢迎来到我的世界。",
						},
					],
				},
				{
					title: "博客特色",
					lines: [
						{ speaker: "visitor", text: "这个博客主要写什么？" },
						{
							speaker: "host",
							text: "这里会分享技术见解、实用工具、ACG 相关内容，也会留下日常生活的碎片。",
						},
						{
							speaker: "host",
							text: "首页也放了站点数据、文章导航和作品展示，慢慢滚动会有完整的视觉演出。",
						},
						{
							speaker: "host",
							text: "别急着走，下面还有很多值得翻一翻的地方。",
						},
					],
				},
			],
		},
		rightPanel: {
			pill: "BLOG",
			title: "博客",
			diamond: "✦",
			microText: "システム起動完了",
		},
		rain: {
			enabled: true,
			intensity: 0.6,
			color: "255, 255, 255",
		},
	},

	dataLayer: {
		visitImage: `${replicaRoot}/main/home-data-1.webp`,
		archiveImage: `${replicaRoot}/main/home-data-2.webp`,
		contactImage: `${replicaRoot}/main/home-data-3.webp`,
		skillsImage: `${replicaRoot}/main/home-data-4.webp`,
	},

	// displayLayer / portfolioShutter 两段配置已于 2026-10-20 随 HomeDisplayLayer
	// 组件一并删除（首页只保留 Hero + 跑马灯 + 地图指南数据层）。
	// 对应图片仍在 src/assets/images/home/ 下，恢复组件时可原样搬回。

	skills: skillsConfig.items,
	links: profileConfig.links,
};
