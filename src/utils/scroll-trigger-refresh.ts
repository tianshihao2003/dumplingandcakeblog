/**
 * 合并短时间内多次 `ScrollTrigger.refresh()`。
 *
 * 首页有几处独立建 pin：hero 在 `mountHomeHero()` 里同步建完立刻 refresh，
 * 影像层要等 `await import("gsap")` 之后才建。两次 refresh 各自量一遍文档高度，
 * 先跑的那次看不到后跑的那层插进来的 `.pin-spacer`，算出来的 pin 起止点是错的
 * （表现为进首页后 hero 第二幕与影像层的滚动进度对不上）。
 *
 * 刷新一律攒到下一帧执行；排队期间若又收到请求，说明同一批层还没建完 pin，
 * 就把执行再推一帧等它们，最多推 MAX_DEFER_FRAMES 帧。每轮 refresh 都要
 * 解挂 pin、全量重量文档高度，合并掉重复轮次是主要收益；refresh 本身是幂等的，
 * 合并只会少做无用功，不会漏掉任何一次。
 *
 * 滚动进行中不 refresh：首页懒加载图每换一次 src 就会请求一次刷新，而 refresh
 * 在 5000px 高的页面上会强制整页布局（实测单次 2.4s @4x CPU，正好落在滚动里）。
 * 一直推迟到滚动静止 150ms 后再执行 —— pin 起止点晚一点重算没关系，
 * 在滚动中重算反而会卡住一整帧。
 */

const MAX_DEFER_FRAMES = 3;
/** 主线程被长任务占住时滚轮事件也会断档，留出足够长的静默窗口再 refresh */
const SCROLL_QUIET_MS = 300;

type ScrollTriggerLike = {
	refresh: (safe?: boolean) => void;
};

let frame = 0;
let deferral = 0;
let pending: ScrollTriggerLike | null = null;
let idleTimer = 0;
let lastScrollAt = Number.NEGATIVE_INFINITY;
let scrollHookBound = false;

function bindScrollHook(): void {
	if (scrollHookBound) return;
	scrollHookBound = true;
	window.addEventListener(
		"scroll",
		() => {
			lastScrollAt = performance.now();
		},
		{ passive: true },
	);
}

export function requestScrollTriggerRefresh(
	ScrollTrigger: ScrollTriggerLike,
): void {
	// hero 与影像层拿到的是同一个 ScrollTrigger 单例，后写覆盖前写没有副作用
	pending = ScrollTrigger;
	bindScrollHook();
	if (idleTimer) return; // 已经在等滚动停止
	if (!frame) {
		deferral = 0;
		frame = requestAnimationFrame(flushScrollTriggerRefresh);
		return;
	}
	if (deferral >= MAX_DEFER_FRAMES) return;
	deferral += 1;
	cancelAnimationFrame(frame);
	frame = requestAnimationFrame(flushScrollTriggerRefresh);
}

export function flushScrollTriggerRefresh(): void {
	if (frame) cancelAnimationFrame(frame);
	frame = 0;
	const now = performance.now();
	const quietFor = now - lastScrollAt;
	if (quietFor < SCROLL_QUIET_MS) {
		idleTimer = window.setTimeout(
			flushScrollTriggerRefresh,
			SCROLL_QUIET_MS - quietFor + 16,
		);
		return;
	}
	idleTimer = 0;
	deferral = 0;
	const target = pending;
	pending = null;
	target?.refresh();
}
