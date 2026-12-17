import type { WalineComment, WalineRootComment } from "@waline/api";
import type {
	GuestbookEmojiPack,
	GuestbookImageAttachment,
} from "@/types/guestbook-chat";
import type { MomentChatMessage, MomentQuote } from "@/types/moment-chat";

export const MOMENT_CHANNEL: string = "/moments/";

export const MOMENT_QUOTE_RE: RegExp = /^>>MOMENT>>(.+?)<<MOMENT<<\n?/s;

export const MOMENT_REPLY_RE: RegExp = /^<!--moment-reply:(\d+):([^>]*)-->\s*/u;

export const WALINE_INLINE_IMAGE_SIZE_LIMIT: number = 128_000;

const MARKDOWN_IMAGE = /!\[[^\]]*\]\([^\s)]+(?:\s+"[^"]*")?\)/gu;

function isRecord(value: unknown): value is Record<string, unknown> {
	return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function buildEmojiAssetURL(
	folder: string,
	item: string,
	type: string,
): string {
	if (/^https?:\/\//u.test(item)) return item;
	const filename = item.endsWith(`.${type}`) ? item : `${item}.${type}`;
	return new URL(filename, `${folder.replace(/\/+$/u, "")}/`).href;
}

function applyEmojiAssetPrefix(item: string, prefix: string): string {
	if (/^https?:\/\//u.test(item) || !prefix || item.startsWith(prefix)) {
		return item;
	}
	return `${prefix}${item}`;
}

async function loadMomentEmojiPack(
	source: string,
): Promise<GuestbookEmojiPack> {
	const folder = source.replace(/\/+$/u, "");
	const response = await fetch(`${folder}/info.json`);
	if (!response.ok) throw new Error(`表情包加载失败 (${response.status})`);

	const manifest: unknown = await response.json();
	if (!isRecord(manifest) || !Array.isArray(manifest.items)) {
		throw new Error("表情包配置格式不正确");
	}

	const items = manifest.items.filter(
		(item): item is string => typeof item === "string" && item.length > 0,
	);
	if (items.length === 0) throw new Error("表情包没有可用内容");

	const type =
		typeof manifest.type === "string" && manifest.type ? manifest.type : "png";
	const prefix = typeof manifest.prefix === "string" ? manifest.prefix : "";
	const iconName =
		typeof manifest.icon === "string" && manifest.icon
			? manifest.icon
			: items[0];

	return {
		name:
			typeof manifest.name === "string" && manifest.name
				? manifest.name
				: "Waline",
		icon: buildEmojiAssetURL(
			folder,
			applyEmojiAssetPrefix(iconName, prefix),
			type,
		),
		items: items.map((item) => ({
			key: `${prefix}${item}`,
			url: buildEmojiAssetURL(
				folder,
				applyEmojiAssetPrefix(item, prefix),
				type,
			),
		})),
	};
}

export async function loadMomentEmojiPacks(
	sources: string[],
): Promise<GuestbookEmojiPack[]> {
	const settled = await Promise.allSettled(
		sources.filter(Boolean).map(loadMomentEmojiPack),
	);
	const packs = settled.flatMap((result) =>
		result.status === "fulfilled" ? [result.value] : [],
	);
	if (packs.length === 0) throw new Error("Waline 表情加载失败，请稍后重试");
	return packs;
}

export async function uploadMomentImage(
	file: File,
	uploadURL: string,
): Promise<string> {
	if (!uploadURL) {
		if (file.size > WALINE_INLINE_IMAGE_SIZE_LIMIT) {
			throw new Error("Waline 原生图片不能超过 128 KB");
		}
		return await new Promise<string>((resolve, reject) => {
			const reader = new FileReader();
			reader.addEventListener("load", () => {
				if (typeof reader.result === "string") resolve(reader.result);
				else reject(new Error("图片读取失败，请重新选择"));
			});
			reader.addEventListener("error", () =>
				reject(new Error("图片读取失败，请重新选择")),
			);
			reader.readAsDataURL(file);
		});
	}
	const formData = new FormData();
	formData.append("file", file);

	const response = await fetch(uploadURL, {
		method: "POST",
		headers: { Accept: "application/json" },
		body: formData,
	});
	const payload: unknown = await response.json().catch(() => null);
	const data =
		isRecord(payload) && isRecord(payload.data) ? payload.data : null;
	const links = data && isRecord(data.links) ? data.links : null;
	const url =
		(links && typeof links.url === "string" ? links.url : "") ||
		(data && typeof data.url === "string" ? data.url : "") ||
		(isRecord(payload) && typeof payload.url === "string" ? payload.url : "");

	if (!response.ok || !url) {
		const message =
			isRecord(payload) && typeof payload.message === "string"
				? payload.message
				: "图片上传失败，请稍后重试";
		throw new Error(message);
	}

	return url;
}

export function appendMomentImage(
	content: string,
	attachment?: GuestbookImageAttachment | null,
): string {
	if (!attachment) return content;
	const alt = attachment.name.replace(/[[\]]/gu, "").trim() || "图片";
	const image = `![${alt}](${attachment.url})`;
	return content ? `${content}\n\n${image}` : image;
}

export function hasMomentImage(content: string): boolean {
	MARKDOWN_IMAGE.lastIndex = 0;
	return MARKDOWN_IMAGE.test(content);
}

export function getMomentTextLength(content: string): number {
	MARKDOWN_IMAGE.lastIndex = 0;
	return Array.from(content.replace(MARKDOWN_IMAGE, "").trim()).length;
}

export function normalizeMomentTimestamp(value: number): number {
	const numeric = Number(value);
	if (!Number.isFinite(numeric)) return Date.now();
	return numeric < 1_000_000_000_000 ? numeric * 1000 : numeric;
}

function htmlToPlainText(value: string): string {
	if (typeof DOMParser === "undefined") return value;
	return (
		new DOMParser()
			.parseFromString(value, "text/html")
			.body.textContent?.trim() ?? ""
	);
}

function normalizeMomentLink(
	value: string | null | undefined,
): string | undefined {
	if (!value) return undefined;
	try {
		const url = new URL(value);
		return url.protocol === "http:" || url.protocol === "https:"
			? url.href
			: undefined;
	} catch {
		return undefined;
	}
}

function isAdminNick(nick: string, adminNicknames?: Set<string>): boolean {
	if (!adminNicknames || adminNicknames.size === 0) return false;
	if (adminNicknames.has(nick)) return true;
	const normalized = nick.trim().toLocaleLowerCase();
	for (const admin of adminNicknames) {
		if (admin.trim().toLocaleLowerCase() === normalized) return true;
	}
	return false;
}

export function buildMomentBody(quote: MomentQuote, body: string): string {
	const head = `>>MOMENT>>${quote.id}||${quote.published}||${quote.excerpt.replace(/\n/gu, " ")}<<MOMENT<<`;
	return `${head}\n${body}`;
}

export function parseMomentQuote(comment: string): MomentQuote | null {
	const m = comment.match(MOMENT_QUOTE_RE);
	if (!m) return null;
	const [id, published, excerpt] = m[1].split("||");
	if (!id) return null;
	return { id, published: published ?? "", excerpt: excerpt ?? "" };
}

function decodeReplyNick(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}

export function hasMomentReplyMarker(value: string): boolean {
	MOMENT_REPLY_RE.lastIndex = 0;
	return MOMENT_REPLY_RE.test(value);
}

export function parseMomentReplyMarker(raw: string): {
	body: string;
	replyToId?: string;
	replyToNick?: string;
} {
	const match = raw.match(MOMENT_REPLY_RE);
	if (!match) return { body: raw };
	return {
		body: raw.replace(MOMENT_REPLY_RE, "").trim(),
		replyToId: match[1],
		replyToNick: decodeReplyNick(match[2]),
	};
}

export function parseMomentMessageBody(raw: string): {
	body: string;
	momentQuote: MomentQuote | null;
	replyToId?: string;
	replyToNick?: string;
} {
	// 兼容两种顺序：动态引用与回复标记都位于首部，顺序不限
	let rest = raw.trim();
	let quote: MomentQuote | null = null;
	const q = rest.match(MOMENT_QUOTE_RE);
	if (q) {
		quote = parseMomentQuote(rest);
		rest = rest.replace(MOMENT_QUOTE_RE, "").trim();
	}
	const reply = parseMomentReplyMarker(rest);
	if (reply.replyToId) {
		rest = reply.body;
		// 若回复在前，动态引用可能在第二行，再试一次
		if (!quote) {
			const q2 = rest.match(MOMENT_QUOTE_RE);
			if (q2) {
				quote = parseMomentQuote(rest);
				rest = rest.replace(MOMENT_QUOTE_RE, "").trim();
			}
		}
	}
	return {
		body: rest.trim(),
		momentQuote: quote,
		replyToId: reply.replyToId,
		replyToNick: reply.replyToNick,
	};
}

export function buildMomentReplyBody(
	content: string,
	target: MomentChatMessage | null,
): string {
	if (!target?.objectId) return content;
	const marker = `<!--moment-reply:${target.objectId}:${encodeURIComponent(target.nick)}-->`;
	return `${marker}
@${target.nick} ${content}`;
}

export function buildMomentEditedReplyBody(
	content: string,
	message: MomentChatMessage,
): string {
	if (!message.replyToId) return content;
	const marker = `<!--moment-reply:${message.replyToId}:${encodeURIComponent(message.replyToNick || "访客")}-->`;
	return `${marker}
${content}`;
}

export function normalizeMomentComment(
	comment: WalineComment,
	adminNicknames?: Set<string>,
): MomentChatMessage {
	const raw = comment.orig || htmlToPlainText(comment.comment);
	const parsed = parseMomentMessageBody(raw);
	// 兼容统一评论区用原生 pid/rid 提交的回复，历史动态回复仍走正文标记
	const nativeReply = "pid" in comment && comment.pid ? comment.pid : null;

	const nick = comment.nick || "匿名访客";
	const isAdmin =
		comment.type === "administrator" || isAdminNick(nick, adminNicknames);

	return {
		id: String(comment.objectId),
		objectId: comment.objectId,
		rootId: "rid" in comment ? comment.rid : comment.objectId,
		userId: comment.user_id,
		nick,
		avatar: comment.avatar || "",
		link: normalizeMomentLink(comment.link),
		body: parsed.body,
		momentQuote: parsed.momentQuote,
		createdAt: normalizeMomentTimestamp(comment.time),
		browser: comment.browser,
		os: comment.os,
		addr: comment.addr,
		label: comment.label,
		isAdmin,
		replyToId: nativeReply ? String(nativeReply) : parsed.replyToId,
		replyToNick:
			nativeReply && "reply_user" in comment
				? comment.reply_user?.nick
				: parsed.replyToNick,
		status: comment.status,
	};
}

export function flattenMomentComments(
	roots: WalineRootComment[],
	adminNicknames?: Set<string>,
): MomentChatMessage[] {
	return roots
		.flatMap((root) => [
			normalizeMomentComment(root, adminNicknames),
			...root.children.map((c) => normalizeMomentComment(c, adminNicknames)),
		])
		.sort((left, right) => left.createdAt - right.createdAt);
}

export function mergeMomentMessages(
	current: MomentChatMessage[],
	incoming: MomentChatMessage[],
): MomentChatMessage[] {
	const localMessages = current.filter((message) => message.localState);
	const serverMessages = new Map(
		current
			.filter((message) => !message.localState)
			.map((message) => [message.id, message]),
	);

	for (const message of incoming) {
		const existing = serverMessages.get(message.id);
		if (existing?.isAdmin && !message.isAdmin) {
			serverMessages.set(message.id, { ...message, isAdmin: true });
		} else {
			serverMessages.set(message.id, message);
		}
	}

	return [...serverMessages.values(), ...localMessages].sort(
		(left, right) => left.createdAt - right.createdAt,
	);
}

export function getMomentErrorMessage(error: unknown): string {
	if (error instanceof DOMException && error.name === "AbortError") return "";
	if (error instanceof Error) {
		const message = error.message;
		if (/failed to fetch|networkerror|network request/iu.test(message)) {
			return "无法连接到留言服务，请检查网络后重试";
		}
		if (/(401|403|unauthorized|forbidden|token|登录)/iu.test(message)) {
			return "登录状态已失效，请重新登录";
		}
		if (/(429|too many|too fast|rate limit|频繁|太快)/iu.test(message)) {
			return "游客留言有频率限制，请稍后再试";
		}
		if (/(required|word|length|content|字数|内容)/iu.test(message)) {
			return "消息内容不符合留言服务要求，请检查后重试";
		}
	}
	return "留言服务暂时不可用，请稍后重试";
}

export function isMomentAuthError(error: unknown): boolean {
	return (
		error instanceof Error &&
		/(401|403|unauthorized|forbidden|token|登录)/iu.test(error.message)
	);
}

export function getMomentInitials(name: string): string {
	return Array.from(name.trim() || "访")
		.slice(0, 2)
		.join("")
		.toUpperCase();
}
