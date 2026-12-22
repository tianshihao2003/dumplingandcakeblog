import { getArticleListPaginationItems } from "@/utils/article-list-pagination";

const MOBILE_BREAKPOINT = 768;
let controllers: AbortController[] = [];
let bound = false;

function setupPagination(nav: HTMLElement, signal: AbortSignal) {
	const sectionId = nav.dataset.paginationSection || "";
	if (!sectionId) return;

	const itemsPerPage = Math.max(
		1,
		Number.parseInt(nav.dataset.itemsPerPage || "12", 10) || 12,
	);
	const itemsPerPageMobile = Math.max(
		1,
		Number.parseInt(nav.dataset.itemsPerPageMobile || "6", 10) || 6,
	);
	const labelPage = nav.dataset.labelPage || "第";
	const labelUnit = nav.dataset.labelUnit || "页";

	const prevBtn = nav.querySelector<HTMLButtonElement>("[data-page-prev]");
	const nextBtn = nav.querySelector<HTMLButtonElement>("[data-page-next]");
	const pagesEl = nav.querySelector<HTMLElement>("[data-page-list]");
	if (!prevBtn || !nextBtn || !pagesEl) return;
	const prevButton: HTMLButtonElement = prevBtn;
	const nextButton: HTMLButtonElement = nextBtn;
	const pagesContainer: HTMLElement = pagesEl;

	let currentPage = 1;
	let isMobile = window.innerWidth < MOBILE_BREAKPOINT;
	let resizeTimer: ReturnType<typeof setTimeout> | undefined;

	const getItemsPerPage = () => (isMobile ? itemsPerPageMobile : itemsPerPage);

	const getVisibleItems = () =>
		Array.from(
			document.querySelectorAll<HTMLElement>(
				`[data-item-section="${sectionId}"]:not(.hidden)`,
			),
		);

	const getTotalPages = (perPage: number) =>
		Math.ceil(getVisibleItems().length / perPage);

	function renderPages(total: number) {
		pagesContainer.replaceChildren();
		if (total <= 1) return;

		const items = getArticleListPaginationItems(currentPage, total, 5);
		for (const item of items) {
			if (item.kind === "ellipsis") {
				const ellipsis = document.createElement("span");
				ellipsis.className = "article-list-pagination__ellipsis";
				ellipsis.setAttribute("aria-hidden", "true");
				ellipsis.textContent = "...";
				pagesContainer.appendChild(ellipsis);
				continue;
			}

			if (item.page === currentPage) {
				const active = document.createElement("span");
				active.className = "article-list-pagination__page is-active";
				active.setAttribute("aria-current", "page");
				active.textContent = String(item.page);
				pagesContainer.appendChild(active);
				continue;
			}

			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "article-list-pagination__page";
			btn.dataset.page = String(item.page);
			btn.setAttribute("aria-label", `${labelPage} ${item.page} ${labelUnit}`);
			btn.textContent = String(item.page);
			pagesContainer.appendChild(btn);
		}
	}

	function updatePage() {
		const perPage = getItemsPerPage();
		const visibleItems = getVisibleItems();
		const total = Math.max(1, Math.ceil(visibleItems.length / perPage));
		currentPage = Math.max(1, Math.min(total, currentPage));

		// 只处理当前筛选后仍可见的条目；被筛选隐藏的保持隐藏
		for (let i = 0; i < visibleItems.length; i++) {
			const item = visibleItems[i];
			const start = (currentPage - 1) * perPage;
			item.style.display = i >= start && i < start + perPage ? "block" : "none";
		}

		prevButton.disabled = currentPage <= 1;
		prevButton.classList.toggle("is-disabled", currentPage <= 1);
		nextButton.disabled = currentPage >= total;
		nextButton.classList.toggle("is-disabled", currentPage >= total);

		renderPages(total);
		nav.hidden = total <= 1 || visibleItems.length === 0;
	}

	function goToPage(target: number) {
		const total = getTotalPages(getItemsPerPage());
		currentPage = Math.max(1, Math.min(total, target));
		updatePage();
	}

	prevButton.addEventListener(
		"click",
		() => {
			goToPage(currentPage - 1);
		},
		{ signal },
	);
	nextButton.addEventListener(
		"click",
		() => {
			goToPage(currentPage + 1);
		},
		{ signal },
	);
	pagesContainer.addEventListener(
		"click",
		(event) => {
			const target = event.target as HTMLElement | null;
			const btn = target?.closest<HTMLElement>("[data-page]");
			if (!btn) return;
			goToPage(Number.parseInt(btn.dataset.page || "", 10));
		},
		{ signal },
	);

	// 筛选变化后回到第一页
	nav.addEventListener(
		"updatePagination",
		() => {
			currentPage = 1;
			updatePage();
		},
		{ signal },
	);

	window.addEventListener(
		"resize",
		() => {
			clearTimeout(resizeTimer);
			resizeTimer = setTimeout(() => {
				const wasMobile = isMobile;
				isMobile = window.innerWidth < MOBILE_BREAKPOINT;
				// 跨断点换每页条数，回到第一页重排
				if (wasMobile !== isMobile) currentPage = 1;
				updatePage();
			}, 150);
		},
		{ signal },
	);
	signal.addEventListener(
		"abort",
		() => {
			if (resizeTimer) clearTimeout(resizeTimer);
		},
		{ once: true },
	);

	updatePage();
}

function initBangumiPagination() {
	for (const controller of controllers) controller.abort();
	controllers = [];

	for (const nav of document.querySelectorAll<HTMLElement>(
		"[data-bangumi-pagination]",
	)) {
		const controller = new AbortController();
		controllers.push(controller);
		setupPagination(nav, controller.signal);
	}
}

export function startBangumiPagination() {
	if (typeof window === "undefined" || typeof document === "undefined") return;
	if (document.readyState === "loading") {
		document.addEventListener(
			"DOMContentLoaded",
			() => {
				initBangumiPagination();
			},
			{ once: true },
		);
	} else {
		initBangumiPagination();
	}

	if (!bound) {
		bound = true;
		window.addEventListener("swup:content:replaced", () => {
			initBangumiPagination();
		});
	}
}
