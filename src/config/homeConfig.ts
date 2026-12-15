import type { HomeConfig } from "../types/config";
import { profileConfig } from "./profileConfig";
import { siteConfig } from "./siteConfig";

/**
 * ============================================================
 * 首页唯一配置入口
 * ============================================================
 * 想改首页的文字和图片，只改这个文件：
 *
 *  1. 图片
 *     - 首屏拼图主图：heroMain
 *     - 照片落位后滑进来的第二张图：heroOverlay
 *     - 左下角角色贴纸：sticker
 *     - 影像层第一幕背景：blindImages.act1
 *     - 四张横向明信片：blindImages.act2[0..3]
 *     - 底部两张立绘：blindImages.dolls
 *     路径以 "/" 开头表示 public 下的文件，直接替换同名文件即可；
 *     也可以改成 https://... 远程图。
 *
 *  2. 文字
 *     - 站名 / 职业 / 签名：displayName / occupation / bio
 *     - 左下角角色台词：hero.dialogue.lines
 *     - 照片右侧三张介绍票签：hero.photo.intro
 *     - 影像层第一幕正文：homeBlinds.reveal.intro.text（用 {JAVA} 这种花括号标技术栈）
 *     - 四张明信片标题 / 描述 / 日期：homeBlinds.scenes.items
 *     - 胶带文字：homeBlinds.scenes.marquee.tapes
 *     - 飘过的留言气泡：homeBlinds.scenes.bubbleMessages
 *
 *  3. 首屏滚动长度
 *     - hero.mosaic.desktopScrollDistance：越大滚得越久
 *     - homeBlinds.scenes.scrollDistance：横向影像层长度
 */
const homeImage = "/assets/images/home";

const bioLines = Array.isArray(profileConfig.bio)
	? profileConfig.bio
	: profileConfig.bio
		? [profileConfig.bio]
		: [];
const primaryBio = bioLines[0] || siteConfig.description || "";
const displayName = profileConfig.displayName || profileConfig.name;

// ===== 图片 =====
const heroMain = `${homeImage}/main/home.webp`;
const heroOverlay = `${homeImage}/main/home2-poster.webp`;
const sticker = `${homeImage}/main/doll.webp`;
const blindImages = {
	act1: "/assets/images/home-blinds/act1/1.webp",
	act2: [
		"/assets/images/home-blinds/act2/1.avif",
		"/assets/images/home-blinds/act2/2.avif",
		"/assets/images/home-blinds/act2/3.avif",
		"/assets/images/home-blinds/act2/4.webp",
	],
	dolls: [
		"/assets/images/home-blinds/act2-doll/1.webp",
		"/assets/images/home-blinds/act2-doll/2.webp",
	],
};

const contactColors: Record<string, string> = {
	WeChat: "#07C160",
	QQ: "#12B7F6",
	GitHub: "#1F6FEB",
	Email: "#8B5CF6",
	Bilibili: "#FB7299",
};

export const homeConfig: HomeConfig = {
	avatar: profileConfig.avatar,
	avatarOnWork: profileConfig.avatar,
	avatarOffWork: profileConfig.avatarOffWork || profileConfig.avatar,
	// 名片横幅用首页主图（蓝发）；留空则退回站点头像模糊放大
	avatarBanner: heroMain,
	name: profileConfig.name,
	displayName,
	nameBadge: siteConfig.title,
	occupation: profileConfig.occupation,
	bio: profileConfig.bio,

	hero: {
		mosaic: {
			rows: 4,
			columns: 6,
			seed: 20260814,
			scrub: 0.45,
			desktopScrollDistance: 3250,
			desktopDialogueTailDistance: 240,
			desktopMinViewports: 4.05,
			interactionHold: 0.06,
		},
		contact: {
			platform: "GitHub",
		},
		sticker: {
			image: sticker,
			alt: "团子角色贴纸",
			sounds: {
				press: "",
				loosen: "",
			},
		},
		guideSticker: {
			image: `${homeImage}/portrait/td.webp`,
			alt: "团子引导贴纸",
			lines: [
				"欢迎来到 DangoCake's Blog！",
				"上方的小糯米是导航栏。往下滑，封面会碎成拼图，再合拢成一张照片。",
				"继续往下还有五幕影像和站点数据，慢慢逛。",
			],
		},
		photo: {
			main: {
				image: heroMain,
				video: `${homeImage}/main/home.mp4`,
				author: "",
			},
			overlay: {
				image: heroOverlay,
				video: `${homeImage}/main/home2.mp4`,
				author: "",
			},
			intro: {
				direction: "站点记录技术折腾、生活碎片和喜欢的ACG内容",
				hobby: "喜欢写代码，也喜欢把日常慢慢收进这个站点",
				bio: primaryBio,
			},
		},
		dialogue: {
			enabled: true,
			lines: [
				"欸——来客人啦。随便逛，别客气。",
				`这里是 ${displayName} 的小站，技术、生活和喜欢的东西都收在这里。`,
				"封面这张照片是站长自己挑的，审美这事团子不评价。",
				"往下滚还有影像层，慢慢看，别急着走。",
				"角落里藏着不少彩蛋，站点还热乎着，刚出锅的。",
				"感兴趣可以去留言板坐坐，站长不咬人的。",
			],
		},
		rain: {
			enabled: true,
			intensity: 0.6,
			color: "255, 255, 255",
		},
	},

	homeBlinds: {
		enabled: true,
		reveal: {
			backgroundImage: blindImages.act1,
			intro: {
				text: "最早折腾的是 {JAVA}，2024 年为了把站点做起来，又摸起了 {ASTRO} 和 {TYPESCRIPT}，前端也算正式入了门。2025 年开始写 {PYTHON}，平时还顺手折腾 {SQL}、{DOCKER}、{LINUX}、{GIT} 和 {GITHUB}。今年 {AI AGENT} 跑得太快，只能一边学一边记。技术栈越学越杂，头发越来越少。",
				skills: {
					JAVA: { icon: "mdi:language-java", color: "#e76f51" },
					ASTRO: { icon: "simple-icons:astro", color: "#ff5d01" },
					TYPESCRIPT: { icon: "simple-icons:typescript", color: "#3178c6" },
					PYTHON: { icon: "simple-icons:python", color: "#3776ab" },
					SQL: { icon: "mdi:database", color: "#00758f" },
					DOCKER: { icon: "simple-icons:docker", color: "#2496ed" },
					LINUX: { icon: "simple-icons:linux", color: "#fcc624" },
					GIT: { icon: "simple-icons:git", color: "#f05032" },
					GITHUB: { icon: "simple-icons:github", color: "#6e5494" },
					"AI AGENT": { icon: "simple-icons:openai", color: "#14b8a6" },
				},
				also: { left: "以", right: "及" },
				aside: [
					{ text: "也喜欢记录日常", side: "top-left" },
					{ text: "佬，站做得真好看", side: "bottom-left" },
					{ text: "慢慢逛，别急着走", side: "right" },
				],
			},
			timeline: [
				{ label: "JAVA 入门", year: "2023 · Java / Spring / MySQL" },
				{ label: "站点 Astro", year: "2024 · Astro / TypeScript" },
				{ label: "前端折腾", year: "2024 · Vue / CSS / 工程化" },
				{ label: "Python 入门", year: "2025 · Python / 脚本 / 数据处理" },
				{ label: "AI Agent", year: "2026 · 大模型 / Agent / 工具链" },
			],
		},
		scenes: {
			scrollDistance: 3400,
			marquee: {
				tapes: [
					{
						text: "海棠花未眠，老陈总在我身边。",
						angle: -66,
						top: 50,
						centerX: 37.5,
						thickness: 92,
						speed: 120,
					},
					{
						text: "如果你喜欢，那么欢迎来到我的世界",
						angle: 37,
						top: 50,
						centerX: 62.5,
						thickness: 74,
						speed: 88,
					},
					{
						text: "年年岁岁花相似，岁岁年年人不同",
						angle: -8,
						top: 87.5,
						centerX: 50,
						thickness: 88,
						speed: 104,
					},
				],
			},
			bubbleMessages: [
				{ text: "来都来了", weight: 5 },
				{ text: "站点还热乎着", weight: 4 },
				{ text: "慢慢逛，别急着走", weight: 4 },
				{ text: "已收藏，下次一定看", weight: 3 },
				{ text: "这站好看", weight: 3 },
				{ text: "站长又在折腾了", weight: 3 },
				{ text: "今天也在写代码", weight: 2 },
				{ text: "活人感拉满", weight: 2 },
				{ text: "别熬夜了", weight: 2 },
			],
			commentBubble: {
				enabled: false,
				weight: 4,
			},
			composite: {
				title: "本站开场",
				description: "技术、生活和喜欢的东西，慢慢收进这间小屋。",
				alt: "首页影像层第一幕",
				date: "2026 / 12 / 09",
			},
			items: [
				{
					title: "开始记录",
					description: "把零散的技术笔记和生活碎片收进来，站点慢慢有了样子。",
					image: blindImages.act2[0],
					alt: "第二幕插画",
					date: "2026 / 10 / 20",
				},
				{
					title: "继续折腾",
					description: "换主题、调布局、修交互，一个周末就过去了。",
					image: blindImages.act2[1],
					alt: "第三幕插画",
					date: "2026 / 11 / 21",
				},
				{
					title: "稳定下来",
					description: "样式和内容都找到了节奏，剩下的交给时间。",
					image: blindImages.act2[2],
					alt: "第四幕插画",
					date: "2026 / 12 / 03",
				},
				{
					title: "抵达之前",
					description: "笔墨暂歇，来日方长，下一程山水且歌且行。",
					image: blindImages.act2[3],
					alt: "第五幕插画",
					date: "2026 / 12 / 09",
				},
			],
			standImages: blindImages.dolls,
		},
	},

	links: profileConfig.links.map((link) => ({
		name: link.name,
		icon: link.icon,
		url: link.url,
		showName: link.showName,
		color: contactColors[link.name] || "",
	})),

	skills: [
		{ name: "Astro", icon: "simple-icons:astro", group: "Frontend" },
		{ name: "Svelte", icon: "simple-icons:svelte", group: "Frontend" },
		{ name: "Java", icon: "mdi:language-java", group: "Backend" },
		{ name: "Python", icon: "simple-icons:python", group: "Language" },
		{ name: "MySQL", icon: "simple-icons:mysql", group: "Storage" },
		{ name: "Docker", icon: "simple-icons:docker", group: "DevOps" },
	],
} satisfies HomeConfig;
