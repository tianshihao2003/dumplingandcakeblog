import { getSortedPosts } from "@/utils/content-utils";

export async function GET() {
	// 统计口径：草稿与已弃用文章都不出现在日历数据里
	const posts = await getSortedPosts("counted");

	const allPostsData = posts
		.map((post) => ({
			id: post.id,
			title: post.data.title,
			published: post.data.published.getTime(),
		}))
		// 日历按纯日期排序，忽略置顶
		.sort((a, b) => b.published - a.published);

	return new Response(JSON.stringify(allPostsData));
}
