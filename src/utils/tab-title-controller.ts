/**
 * Initialize tab title interaction:
 * When the user comes back to the tab, briefly show a welcome message then restore the title.
 * Leaving the tab no longer rewrites the title (was a "不要走" easter egg)。
 */
export function initTabTitleInteraction(): void {
	const WELCOME_TITLE = "欢迎回来，这里是 DangoCake's Blog";
	let originTitle = document.title;
	let titleTime: ReturnType<typeof setTimeout>;

	document.addEventListener("visibilitychange", () => {
		if (document.hidden) {
			clearTimeout(titleTime);
			return;
		}
		// 2 秒内切回来时标题还是欢迎语，别把它当成原标题存下来
		if (document.title !== WELCOME_TITLE) originTitle = document.title;
		document.title = WELCOME_TITLE;
		titleTime = setTimeout(() => {
			document.title = originTitle;
		}, 2000);
	});
}
