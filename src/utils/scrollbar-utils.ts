/**
 * Wrap wide content inside .custom-md (KaTeX display math and tables) in
 * horizontal-scroll containers.
 * - KaTeX: `.katex-display-container`
 * - Tables: `.horizontal-scroll-container`（对齐参考站 my-blog 的 content-overflow 方案）
 *
 * Both selectors skip already-processed nodes via data attributes, so this is
 * safe to call repeatedly (DOMContentLoaded + every Swup content:replace).
 */
export function initCustomScrollbar(): void {
	const katexElements = document.querySelectorAll(
		".katex-display:not([data-scrollbar-initialized])",
	) as NodeListOf<HTMLElement>;
	katexElements.forEach((element) => {
		if (!element.parentNode) return;

		const container = document.createElement("div");
		container.className = "katex-display-container";
		element.parentNode.insertBefore(container, element);
		container.appendChild(element);

		// Use browser native scrollbar, no custom styles
		container.style.cssText = `
			overflow-x: auto;
		`;

		element.setAttribute("data-scrollbar-initialized", "true");
	});

	initTableScrollContainers();
}

/**
 * Wrap each `.custom-md table` in a `.horizontal-scroll-container` so wide
 * tables scroll horizontally while the table itself keeps `display: table`
 * (full-width columns + rounded frame from markdown.css).
 */
function initTableScrollContainers(): void {
	const tables = document.querySelectorAll<HTMLElement>(
		".custom-md table:not([data-horizontal-scroll-ready])",
	);
	tables.forEach((table) => {
		if (
			table.parentElement?.classList.contains("horizontal-scroll-container")
		) {
			table.dataset.horizontalScrollReady = "true";
			return;
		}
		const container = document.createElement("div");
		container.className = "horizontal-scroll-container";
		table.parentNode?.insertBefore(container, table);
		container.appendChild(table);
		table.dataset.horizontalScrollReady = "true";
	});
}
