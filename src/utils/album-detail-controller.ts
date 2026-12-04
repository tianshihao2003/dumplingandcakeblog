type Gsap = typeof import("gsap")["gsap"];
type GsapTween = ReturnType<Gsap["fromTo"]>;

/**
 * 相册详情页动效（2026-12-03，复刻自明仔 my-blog 的 gallery-detail-controller）
 *
 * - 图片加载完成前显示占位图标，加载后淡入（宽高由构建期 sharp 读好，不跳动）
 * - 桌面端滚动入场：按图片在列中的位置决定左右位移方向，中间列用轻微倾斜补足
 * - 首屏可见的图片直接定格在完成态，后续滚动才重播
 * - 只动 transform/opacity，GSAP 懒加载，reduced-motion 下不执行
 */

function mountAlbumDetail(): () => void {
	const root = document.querySelector<HTMLElement>("[data-album-detail]");
	if (!root) return () => {};

	const abortController = new AbortController();
	const { signal } = abortController;
	const photos = Array.from(
		root.querySelectorAll<HTMLElement>("[data-gallery-photo]"),
	);
	let cleanupAnimations: (() => void) | undefined;

	// 图片加载状态：先占位，decode 完成后淡入
	for (const photo of photos) {
		const link = photo.querySelector<HTMLAnchorElement>(".gallery-photo__link");
		const image = photo.querySelector<HTMLImageElement>("img");
		if (!link || !image) continue;

		link.dataset.galleryImageState = "loading";
		const onError = (): void => {
			if (signal.aborted) return;
			link.dataset.galleryImageState = "error";
		};
		const onLoad = async (): Promise<void> => {
			try {
				await image.decode();
			} catch {
				// 解码取消不等于网络失败，仍以当前图片的有效尺寸为准
			}
			if (signal.aborted) return;
			link.dataset.galleryImageState =
				image.naturalWidth > 0 ? "ready" : "error";
		};

		image.addEventListener("load", onLoad, { once: true, signal });
		image.addEventListener("error", onError, { once: true, signal });
		if (image.complete) {
			if (image.naturalWidth > 0) void onLoad();
			else onError();
		}
	}

	if (photos.length > 0) {
		void import("gsap")
			.then(({ gsap }) => {
				if (signal.aborted) return;
				const media = gsap.matchMedia();
				cleanupAnimations = () => media.revert();
				media.add(
					{
						desktop: "(min-width: 768px)",
						motion: "(prefers-reduced-motion: no-preference)",
					},
					(context) => {
						if (!context.conditions?.motion) return;
						const isDesktop = Boolean(context.conditions.desktop);
						const tweens = new Map<Element, GsapTween>();

						for (const [index, photo] of photos.entries()) {
							const link = photo.querySelector<HTMLElement>(
								".gallery-photo__link",
							);
							const parent = photo.parentElement;
							if (!link || !parent) continue;

							const bounds = photo.getBoundingClientRect();
							const parentBounds = parent.getBoundingClientRect();
							const offset =
								bounds.left +
								bounds.width / 2 -
								(parentBounds.left + parentBounds.width / 2);
							const isCenter = Math.abs(offset) < bounds.width / 4;
							const direction = isCenter ? 0 : Math.sign(offset);
							// 中间列没有左右位移，用相邻照片交替的轻微倾斜补足入场方向
							const rotation = isCenter
								? (index % 2 === 0 ? 1 : -1) * (isDesktop ? 2.5 : 1)
								: direction * (isDesktop ? 4 : 1.5);
							const tween = gsap.fromTo(
								link,
								{
									x: direction * bounds.width * (isDesktop ? 0.2 : 0.06),
									y: isDesktop ? 120 : 40,
									rotation,
									scale: isDesktop ? 0.92 : 0.97,
									opacity: 0.25,
								},
								{
									x: 0,
									y: 0,
									rotation: 0,
									scale: 1,
									opacity: 1,
									duration: isDesktop ? 0.7 : 0.45,
									ease: "power2.out",
									immediateRender: true,
									paused: true,
									clearProps: "transform,opacity",
								},
							);
							// 首屏可见的照片直接定格在完成态，只有后续滚动才重播
							if (bounds.top < window.innerHeight) tween.progress(1).pause();
							tweens.set(photo, tween);
						}

						const initialReports = new Set<Element>(tweens.keys());
						const observer = new IntersectionObserver(
							(entries) => {
								if (signal.aborted) return;
								for (const entry of entries) {
									const tween = tweens.get(entry.target);
									if (!tween) continue;
									// 初始状态已在建 tween 时定好，跳过第一次回调
									if (initialReports.delete(entry.target)) continue;
									if (entry.isIntersecting) {
										if (tween.progress() < 1) tween.play();
										continue;
									}
									// 从顶部离开保持完成态；退回下方触发线时倒放散开
									const belowViewport =
										entry.boundingClientRect.top >=
										(entry.rootBounds?.bottom ?? window.innerHeight);
									if (belowViewport && tween.progress() > 0) tween.reverse();
								}
							},
							{ rootMargin: "0px 0px -30% 0px" },
						);
						for (const photo of photos) observer.observe(photo);
						return () => observer.disconnect();
					},
					root,
				);
			})
			.catch((error: unknown) => {
				cleanupAnimations?.();
				cleanupAnimations = undefined;
				if (!signal.aborted)
					console.error("[album-detail] 动画加载失败:", error);
			});
	}

	return () => {
		abortController.abort();
		cleanupAnimations?.();
	};
}

let cleanup: (() => void) | undefined;
let listening = false;

export function registerAlbumDetail(): void {
	function mount(): void {
		cleanup?.();
		cleanup = undefined;
		if (document.querySelector("[data-album-detail]")) {
			cleanup = mountAlbumDetail();
		}
	}

	mount();

	if (!listening) {
		listening = true;
		// Swup 换页后整棵 DOM 被替换；事件派发在 window 上（CLAUDE.md §11.4）
		window.addEventListener("swup:content:replaced", mount);
	}
}
