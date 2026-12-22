import { getCategoryFromId } from "@/utils/category-tree";
import { getSortedPosts } from "@/utils/content-utils";

export async function GET(): Promise<Response> {
	// 统计口径：草稿与已弃用文章都不出现在接口数据里
	const posts = await getSortedPosts("counted");

	const allPostsData = posts
		.map((post) => ({
			id: post.id,
			title: post.data.title,
			description: post.data.description,
			published: post.data.published.getTime(),
			category: getCategoryFromId(post.id) || "",
		}))
		// 热力图按纯日期排序，忽略置顶
		.sort((a, b) => b.published - a.published);

	return new Response(JSON.stringify(allPostsData), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
		},
	});
}
