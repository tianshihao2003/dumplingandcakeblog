import { defineConfig } from "vitepress";

export default defineConfig({
	lang: "zh-CN",
	title: "团子和蛋糕 · 博客主题文档",
	description: "团子和蛋糕的 Astro 博客主题文档：首页、灵动岛导航、页面、评论、音乐与部署。",
	cleanUrls: true,
	lastUpdated: true,
	head: [
		["link", { rel: "icon", href: "/logo.png" }],
		["meta", { name: "theme-color", content: "#4f8cff" }],
	],
	markdown: {
		lineNumbers: true,
	},
	themeConfig: {
		logo: "/logo.png",
		siteTitle: "团子和蛋糕 Docs",
		nav: [
			{ text: "首页", link: "/" },
			{ text: "指南", link: "/guide/getting-started", activeMatch: "/guide/" },
			{ text: "博客", link: "https://blog.tsh520.cn" },
		],
		sidebar: {
			"/guide/": [
				{
					text: "入门",
					items: [
						{ text: "快速开始", link: "/guide/getting-started" },
						{ text: "项目结构", link: "/guide/structure" },
						{ text: "配置总览", link: "/guide/configs" },
					],
				},
				{
					text: "首页与导航",
					items: [
						{ text: "桌面首页与影像层", link: "/guide/home" },
						{ text: "灵动岛导航", link: "/guide/navbar" },
						{ text: "侧边栏与小组件", link: "/guide/sidebar" },
					],
				},
				{
					text: "内容与页面",
					items: [
						{ text: "文章与内容目录", link: "/guide/content" },
						{ text: "页面合集", link: "/guide/pages" },
					],
				},
				{
					text: "功能",
					items: [
						{ text: "评论、搜索与阅读", link: "/guide/features" },
					],
				},
				{
					text: "发布",
					items: [
						{ text: "构建与部署", link: "/guide/deploy" },
						{ text: "常见问题", link: "/guide/troubleshooting" },
					],
				},
			],
		},
		search: {
			provider: "local",
			options: {
				translations: {
					button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
					modal: {
						noResultsText: "没有找到结果",
						resetButtonTitle: "清空搜索",
						footer: {
							selectText: "选择",
							navigateText: "切换",
							closeText: "关闭",
						},
					},
				},
			},
		},
		socialLinks: [
			{ icon: "github", link: "https://github.com/tianshihao2003" },
		],
		outline: { level: [2, 3], label: "本页目录" },
		docFooter: { prev: "上一页", next: "下一页" },
		lastUpdatedText: "最后更新",
		darkModeSwitchLabel: "外观",
		sidebarMenuLabel: "菜单",
		returnToTopLabel: "回到顶部",
		footer: {
			message: "基于 Astro + Firefly 深度定制",
			copyright: "© 2026 团子和蛋糕",
		},
	},
});
