/** Helpers for the Weread markdown template's fixed Chinese labels. */

export function cleanBookText(value: string): string {
	return value
		.replace(/<div[\s\S]*?<\/div>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/[*_`~>#]/g, "")
		.replace(/\s+/g, " ")
		.trim();
}

export function extractAuthor(
	body: string,
	tags: string[] | undefined,
): string {
	const match = body.match(/\*\*作者\*\*：\s*([^\n]+)/);
	if (match) {
		const author = cleanBookText(match[1]);
		if (author) return author;
	}
	const fallback = tags?.[1]?.trim();
	return fallback || "未知作者";
}

export function extractDescription(body: string): string {
	const match = body.match(/\*\*简介\*\*：([\s\S]*?)(?:\n\s*\n|\n---|$)/);
	if (!match) return "";
	return cleanBookText(match[1].replace(/^>\s?/gm, " ")).slice(0, 600);
}

export function extractQuote(body: string): string {
	const marker = body.indexOf("高亮划线");
	if (marker < 0) return "";
	const match = body.slice(marker).match(/^\s*\d+\.\s+(.+)$/m);
	if (!match) return "";
	return cleanBookText(match[1]).slice(0, 80);
}

export function shortenNote(value: string, max = 160): string {
	if (value.length <= max) return value;
	const slice = value.slice(0, max);
	const stop = Math.max(
		slice.lastIndexOf("。"),
		slice.lastIndexOf("！"),
		slice.lastIndexOf("？"),
		slice.lastIndexOf("；"),
	);
	return stop >= max * 0.5 ? `${slice.slice(0, stop)}…` : `${slice}…`;
}
