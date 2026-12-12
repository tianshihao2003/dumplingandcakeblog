/**
 * 滚动归属判断：指针（或触点）下的元素能不能自己消化这次滚动。
 *
 * 首页的封面 / 画廊会全局拦 wheel 与 touchmove 换成自己的动画，拦之前必须问一句
 * 「这一下是不是该归指针底下那个可滚列表」——否则鼠标停在歌单、站点浮层、导航菜单上
 * 滚动时，滚的是外层页面（或被英雄层吃掉），里面的列表纹丝不动。
 */

function scrollsVertically(
	element: Element,
	style: CSSStyleDeclaration,
): boolean {
	const overflow = style.overflowY;
	if (overflow !== "auto" && overflow !== "scroll" && overflow !== "overlay") {
		return false;
	}
	return element.scrollHeight - element.clientHeight > 1;
}

function scrollsHorizontally(
	element: Element,
	style: CSSStyleDeclaration,
): boolean {
	const overflow = style.overflowX;
	if (overflow !== "auto" && overflow !== "scroll" && overflow !== "overlay") {
		return false;
	}
	return element.scrollWidth - element.clientWidth > 1;
}

/**
 * 从事件目标向上找第一个「还有余量可滚」的容器。
 * `body` / `html` 不算：那正是外层页面本身，交还给调用方处理。
 *
 * 滚轮会在一秒内触发几十次，每次逐层 getComputedStyle + scrollHeight 会强制布局。
 * 因此把结果缓存 200ms，并在 pointerdown / touchstart 时清空：
 * 一次手势内祖先链和可滚状态不会变，菜单展开等交互之后会重新测量。
 */
const CACHE_TTL = 200;
let scrollableCache = new WeakMap<Element, boolean>();
let cacheAt = 0;
let cacheHooksBound = false;

function bindCacheHooks(): void {
	if (cacheHooksBound) return;
	cacheHooksBound = true;
	const reset = () => {
		scrollableCache = new WeakMap();
		cacheAt = 0;
	};
	window.addEventListener("resize", reset, { passive: true });
	window.addEventListener("pointerdown", reset, { passive: true });
	window.addEventListener("touchstart", reset, { passive: true });
}

function isScrollable(node: Element, now: number): boolean {
	if (now - cacheAt > CACHE_TTL) {
		scrollableCache = new WeakMap();
		cacheAt = now;
	}
	const cached = scrollableCache.get(node);
	if (cached !== undefined) return cached;
	const style = getComputedStyle(node);
	const result =
		scrollsVertically(node, style) || scrollsHorizontally(node, style);
	scrollableCache.set(node, result);
	return result;
}

export function scrollConsumedBy(target: EventTarget | null): boolean {
	if (!(target instanceof Element)) return false;
	bindCacheHooks();
	const now = performance.now();
	// 事件目标可能是 SVG / 图片等非 HTMLElement，统一走 Element 接口
	for (
		let node: Element | null = target;
		node !== null &&
		node !== document.body &&
		node !== document.documentElement;
		node = node.parentElement
	) {
		if (isScrollable(node, now)) {
			return true;
		}
	}
	return false;
}
