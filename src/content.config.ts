import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const postsCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/文章" }),
	schema: z.object({
		title: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		// category 已废弃：改由文件夹路径自动推导（src/utils/category-tree.ts#getCategoryFromId），历史 frontmatter 中的 category 将被迁移脚本移除
		lang: z.string().optional().default(""),
		pinned: z.boolean().optional().default(false),
		author: z.string().optional().default(""),
		sourceLink: z.string().optional().default(""),
		licenseName: z.string().optional().default(""),
		licenseUrl: z.string().optional().default(""),
		comment: z.boolean().optional().default(true),
		// 同日期内排在该目录最后（order 降序，未写表示最小），见 src/utils/content-utils.ts#comparePostsByOrderAndDate
		order: z.number().optional(),

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});

const specCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/页面" }),
	schema: z.object({}),
});

const momentsCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/动态" }),
	schema: ({ image }) =>
		z.object({
			id: z.string().optional().default(""),
			author: z.string().optional().default("团子和蛋糕"),
			avatar: z.string().optional().default("/assets/ziyuan/tx.webp"),
			pinned: z.boolean().optional().default(false),
			published: z.date(),
			images: z
				.array(image().or(z.string()))
				.or(z.string())
				.optional()
				.default([]),
			tags: z.array(z.string()).optional().default([]),
			location: z.string().optional().default(""),
			device: z.string().optional().default(""),
		}),
});

const bangumiCollection = defineCollection({
	loader: glob({
		pattern: "**/*.{md,mdx,yaml,yml}",
		base: "./src/content/影视",
	}),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			name_cn: z.string().optional(),
			category: z
				.enum(["book", "anime", "music", "game", "real"])
				.default("anime"),
			subcategory: z.enum(["movie", "tv", "anime", "documentary"]).optional(),
			status: z.number().min(1).max(5).default(2), // 1: 想看, 2: 看过, 3: 在看, 4: 搁置, 5: 抛弃
			image: image().or(z.string()),
			link: z.string().optional(), // 对应文章的链接；为空时自动从文件路径推导
			score: z.number().min(0).max(10).optional(),
			comment: z.string().optional(),
			tags: z.array(z.string()).optional().default([]),
			published: z.date().optional(),
			// Music-specific fields
			artist: z.string().optional(),
			audioUrl: z.string().optional(),
			lrcUrl: z.string().optional(),
			metingServer: z.string().optional(),
			metingId: z.string().optional(),
		}),
});

const placesCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/足迹" }),
	schema: z.object({
		label: z.string().optional().default(""),
		value: z.string().optional().default(""),
		title: z.string().optional().default(""),
		description: z.string().optional().default(""),
		date: z.coerce.date().optional(),
		createdAt: z.coerce.date().optional(),
		completedAt: z.coerce.date().optional(),
		content: z.string().optional().default(""),
		status: z.enum(["done", "todo"]).optional(),

		// Notebook
		name: z.string().optional().default(""),
		cover: z.string().optional().default(""),
		summary: z.string().optional().default(""),
		entries: z.number().optional().default(0),
		updatedAt: z.union([z.string(), z.date()]).optional(),
		tags: z.array(z.string()).optional().default([]),

		// Plan
		planName: z.string().optional().default(""),
		targetDesc: z.string().optional().default(""),
		dailyTarget: z.number().optional().default(1),
		monthlyTarget: z.number().optional().default(20),
		checkins: z.array(z.coerce.date()).optional().default([]),

		// Place
		id: z.string().optional().default(""),
		province: z.string().optional().default(""),
		city: z.string().optional().default(""),
		experience: z.string().optional().default(""),
		visitCount: z.number().optional().default(1),
		lat: z.number().optional(),
		lng: z.number().optional(),
		url: z.string().optional().default(""),
		urlLabel: z.string().optional().default(""),
		photos: z.array(z.string()).optional().default([]),

		// Legacy fields (keep compatibility with existing data)
		waterCups: z.number().optional(),
		meals: z
			.array(z.object({ name: z.string(), value: z.string() }))
			.optional()
			.default([]),
		streak: z.number().optional().default(0),
		progress: z.number().min(0).max(100).optional().default(0),
	}),
});

// notebooks 集合已于 2026-10-20 整体摘除（站长要求笔记不再公开：https://blog.tsh520.cn/life/notebooks/）
// 内容已移至 src/content/笔记本归档/（.gitignore 内，仅留在本地 Obsidian 库）
// 若要恢复，先恢复本集合定义 + src/pages/life/notebooks/ 路由 + navBarConfig 入口

// album（相册）集合已于 2026-12-03 移除：
// 相册改为「public/gallery/<文件夹名>/ + src/config/albumConfig.ts」的本地图片模型，
// 不再使用 content 集合与图床（imgbedFolder）。旧 md 仍留在 Obsidian 库中，但站点不再读取。

const ziyuanCollection = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/资源" }),
	schema: z.union([
		z.object({
			title: z.string(),
			content: z.string(),
			closable: z.boolean().optional().default(true),
			link: z
				.object({
					enable: z.boolean().optional().default(true),
					text: z.string(),
					url: z.string(),
					external: z.boolean().optional().default(false),
				})
				.optional(),
			quotes: z.undefined().optional(),
		}),
		z.object({
			title: z.string(),
			quotes: z.array(
				z.object({
					text: z.string(),
					author: z.string(),
				}),
			),
			content: z.undefined().optional(),
			closable: z.undefined().optional(),
			link: z.undefined().optional(),
		}),
	]),
});

const friendsCollection = defineCollection({
	// !墓碑/** 必须保留：友链墓碑是 友链/ 下的子目录，若不排除会被本集合一并收进来，
	// 而墓碑文件的字段集（title/avatar/note）不满足 friends 的 schema → zod 校验失败、构建红。
	loader: glob({
		pattern: ["**/*.md", "!墓碑/**"],
		base: "./src/content/友链",
	}),
	schema: z.object({
		title: z.string(),
		imgurl: z.string(),
		desc: z.string(),
		siteurl: z.string(),
		tags: z.array(z.string()).optional().default([]),
		weight: z.number().optional().default(0),
		enabled: z.boolean().optional().default(true),
		added: z.date().optional(),
		group: z.enum(["friend", "other"]).optional().default("other"),
	}),
});

const tombstonesCollection = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/友链/墓碑" }),
	schema: z.object({
		title: z.string(),
		avatar: z.string().optional(),
		note: z.string().optional(),
	}),
});

const daohangCollection = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/导航" }),
	// 展示必需的四项：分类由文件夹决定，顺序按名称排（见 src/pages/projects.astro）
	// tags 可选：填了就在导航页该分类的标题行里变成一排子标签（筛选该分类里的卡片）
	schema: z.object({
		name: z.string(),
		url: z.string(),
		icon: z.string().optional().default(""),
		description: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
	}),
});

const changelogCollection = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/更新日志" }),
	schema: z.object({
		version: z.string(),
		date: z.date(),
		time: z.string().optional(),
		type: z.enum(["feature", "improvement", "fix", "removal"]),
		description: z.string(),
	}),
});

export const collections = {
	posts: postsCollection,
	spec: specCollection,
	moments: momentsCollection,
	bangumi: bangumiCollection,
	places: placesCollection,
	daohang: daohangCollection,
	ziyuan: ziyuanCollection,
	friends: friendsCollection,
	changelog: changelogCollection,
	tombstones: tombstonesCollection,
};
