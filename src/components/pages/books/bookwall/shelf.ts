// A finite 3D shelf. It reuses book-wall's book boxes, cover fallback and
// reader, but lays the books out in fixed rows on the page instead of the
// original scrolling, repeating wall.

import shelfCss from "./shelf.css?inline";
import { bookBox } from "./wall/book.js";
import {
	aspectOf,
	type Book,
	type Library,
	lean,
	prepare,
	type Shelfed,
	thickness,
} from "./wall/data.js";
import { h } from "./wall/dom.js";
import { type Labels, labelsFor } from "./wall/labels.js";
import { Reader } from "./wall/reader.js";
import css from "./wall/wall.css?inline";

let baseSheet: CSSStyleSheet | null = null;
let shelfSheet: CSSStyleSheet | null = null;

function makeSheet(text: string): CSSStyleSheet | null {
	if (!("replaceSync" in CSSStyleSheet.prototype)) return null;
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(text);
	return sheet;
}

export class BookShelf extends HTMLElement {
	static observedAttributes = ["lang", "theme", "focus-style"];

	private readonly root: ShadowRoot;
	private readonly mount: HTMLDivElement;
	private _library: Library | null = null;
	private _labels: Partial<Labels> = {};
	private data: Shelfed | null = null;
	private slots: HTMLButtonElement[] = [];
	private reader: Reader | null = null;
	private openIndex: number | null = null;
	private readonly scheme = matchMedia("(prefers-color-scheme: light)");
	private readonly wide = matchMedia("(min-width: 560px)");

	constructor() {
		super();
		this.root = this.attachShadow({ mode: "open" });
		baseSheet ??= makeSheet(css);
		shelfSheet ??= makeSheet(shelfCss);
		if (baseSheet && shelfSheet) {
			this.root.adoptedStyleSheets = [baseSheet, shelfSheet];
		} else {
			this.root.append(h("style", null, css), h("style", null, shelfCss));
		}
		this.mount = h("div.shelf-mount");
		this.root.append(this.mount);
	}

	get library() {
		return this._library;
	}
	set library(v: Library | null) {
		this._library = v;
		if (this.isConnected) this.load();
	}
	get labels(): Labels {
		return labelsFor(this.lang_, this._labels);
	}
	set labels(v: Partial<Labels>) {
		this._labels = v ?? {};
		if (this.data) this.build();
	}

	connectedCallback() {
		this.applyTheme();
		this.scheme.addEventListener("change", this.applyTheme);
		this.wide.addEventListener("change", this.onWide);
		this.root.addEventListener("keydown", this.onKey);
		if (!this.data) this.load();
	}

	disconnectedCallback() {
		this.scheme.removeEventListener("change", this.applyTheme);
		this.wide.removeEventListener("change", this.onWide);
		this.root.removeEventListener("keydown", this.onKey);
		this.closeReader();
	}

	attributeChangedCallback(
		name: string,
		prev: string | null,
		next: string | null,
	) {
		if (prev === next || !this.isConnected) return;
		if (name === "theme") this.applyTheme();
		else if (this.data) this.build();
	}

	private get lang_() {
		return (
			this.getAttribute("lang") ||
			document.documentElement.lang ||
			navigator.language ||
			"zh-CN"
		).toLowerCase();
	}

	private applyTheme = () => {
		const t = this.getAttribute("theme");
		this.dataset.theme =
			t === "light" || t === "dark"
				? t
				: this.scheme.matches
					? "light"
					: "dark";
	};

	private onWide = () => {
		if (this.data) this.build();
	};

	private load() {
		if (!this._library) return;
		this.data = prepare(this._library);
		this.build();
	}

	private build() {
		const d = this.data;
		if (!d) return;
		this.closeReader();
		this.slots = [];
		this.mount.replaceChildren();

		if (!d.books.length) {
			this.mount.append(h("p.shelf-empty", null, this.labels.empty));
			return;
		}

		const perRow = this.wide.matches ? 7 : 5;
		for (let start = 0; start < d.books.length; start += perRow) {
			this.mount.append(
				this.renderShelf(d, d.books.slice(start, start + perRow), start),
			);
		}
	}

	private renderShelf(d: Shelfed, books: Book[], start: number): HTMLElement {
		const booksEl = h("div.shelf-books");
		for (let k = 0; k < books.length; k++) {
			const slot = this.renderBook(d, books[k]!, start + k);
			this.slots[start + k] = slot;
			booksEl.append(slot);
		}
		return h(
			"div.shelf",
			null,
			h("div.lib-ledge", { "aria-hidden": "true" }),
			h("div.lib-ledge-cast", { "aria-hidden": "true" }),
			booksEl,
		);
	}

	private renderBook(d: Shelfed, b: Book, index: number): HTMLButtonElement {
		const overlay = h(
			"span.bw-overlay",
			null,
			h("span.bw-focus.bw-focus-ring", { part: "focus" }),
		);
		const slot = h(
			"button.lib-slot.lib-3d",
			{
				type: "button",
				"aria-label": `${b.title} — ${b.author}`,
				style: {
					"--lean": `${lean(b)}deg`,
					"--t": thickness(b),
					"--ar": aspectOf(d, b),
				},
			},
			h("span.lib-cast", { "aria-hidden": "true" }),
			h("span.lib-lean.lib-3d", null, bookBox(d, b, { overlay })),
		);
		slot.addEventListener("click", () => this.openAt(index, 0));
		return slot;
	}

	private openAt(index: number, dir: 1 | -1 | 0) {
		const d = this.data;
		if (!d?.books.length) return;
		const n = d.books.length;
		const i = ((index % n) + n) % n;
		const book = d.books[i]!;
		this.openIndex = i;

		let reader = this.reader;
		if (!reader) {
			reader = new Reader({
				data: d,
				labels: this.labels,
				lang: this.lang_,
				ratingShape: getComputedStyle(this)
					.getPropertyValue("--bw-rating-shape")
					.trim(),
				from: () => {
					const current = this.openIndex;
					return current === null
						? null
						: (this.slots[current]?.querySelector(".book-front") ?? null);
				},
				onStep: (dd) => {
					if (this.openIndex === null) return;
					this.openAt(this.openIndex + dd, dd);
				},
				onClosed: (via) => this.closed(via),
			});
			this.reader = reader;
			this.root.append(reader.el);
		}
		reader.show(book, i, dir);
	}

	private closed(_via: "pointer" | "keyboard") {
		const i = this.openIndex;
		this.reader?.destroy();
		this.reader = null;
		this.openIndex = null;
		if (i !== null) {
			requestAnimationFrame(() => {
				this.slots[i]?.focus({ preventScroll: true });
			});
		}
	}

	private closeReader() {
		this.reader?.destroy();
		this.reader = null;
		this.openIndex = null;
	}

	private onKey = (e: KeyboardEvent) => {
		if (
			e.defaultPrevented ||
			e.metaKey ||
			e.ctrlKey ||
			e.altKey ||
			(e.key !== "ArrowLeft" && e.key !== "ArrowRight")
		) {
			return;
		}
		const el = (e.composedPath()[0] as Element | undefined)?.closest?.(
			".lib-slot",
		);
		if (!el || !this.root.contains(el)) return;
		const i = this.slots.indexOf(el as HTMLButtonElement);
		if (i < 0) return;
		e.preventDefault();
		const next =
			(i + (e.key === "ArrowRight" ? 1 : -1) + this.slots.length) %
			this.slots.length;
		this.slots[next]?.focus({ preventScroll: true });
	};
}

if (!customElements.get("book-shelf")) {
	customElements.define("book-shelf", BookShelf);
}

declare global {
	interface HTMLElementTagNameMap {
		"book-shelf": BookShelf;
	}
}
