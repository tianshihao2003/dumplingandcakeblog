/**
 * 侧栏小组件统一的数据缓存与请求工具。
 * 约定了 storage 类型、缓存格式（{ value, time }）和 TTL，避免每个组件各写一套。
 */

export type WidgetCacheStorage = "local" | "session";

type WidgetCacheEntry<T> = {
	value: T;
	time: number;
};

function getStorage(kind: WidgetCacheStorage): Storage | null {
	try {
		return kind === "session" ? window.sessionStorage : window.localStorage;
	} catch {
		return null;
	}
}

export function readWidgetCache<T>(
	key: string,
	ttlMs: number,
	storage: WidgetCacheStorage = "local",
): T | null {
	try {
		const raw = getStorage(storage)?.getItem(key);
		if (!raw) return null;
		const entry = JSON.parse(raw) as WidgetCacheEntry<T>;
		if (typeof entry?.time === "number" && entry.time > Date.now() - ttlMs) {
			return entry.value;
		}
	} catch {
		// 缓存损坏或存储被禁用时当作没有缓存
	}
	return null;
}

export function writeWidgetCache<T>(
	key: string,
	value: T,
	storage: WidgetCacheStorage = "local",
): void {
	try {
		const entry: WidgetCacheEntry<T> = { value, time: Date.now() };
		getStorage(storage)?.setItem(key, JSON.stringify(entry));
	} catch {
		// 隐私模式 / 配额满时忽略写入失败
	}
}

export function clearWidgetCache(
	key: string,
	storage: WidgetCacheStorage = "local",
): void {
	try {
		getStorage(storage)?.removeItem(key);
	} catch {
		// ignore
	}
}

export type FetchWidgetJsonOptions = {
	cacheKey?: string;
	ttlMs?: number;
	storage?: WidgetCacheStorage;
	force?: boolean;
};

/** 统一的小组件 JSON 请求：先读缓存，再 fetch，成功写回缓存 */
export async function fetchWidgetJson<T>(
	url: string,
	options: FetchWidgetJsonOptions = {},
): Promise<T> {
	const {
		cacheKey,
		ttlMs = 0,
		storage = "local",
		force = false,
	} = options;

	if (cacheKey && !force && ttlMs > 0) {
		const cached = readWidgetCache<T>(cacheKey, ttlMs, storage);
		if (cached !== null) return cached;
	}

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Widget request failed: ${response.status}`);
	}
	const data = (await response.json()) as T;
	if (cacheKey) writeWidgetCache(cacheKey, data, storage);
	return data;
}
