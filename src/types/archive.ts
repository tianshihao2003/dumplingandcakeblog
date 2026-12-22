export type ArchiveView = "time" | "category" | "tag";

export interface ArchivePost {
	kind: "post";
	id: string;
	title: string;
	url: string;
	date: string;
	dateLabel: string;
	isoDate: string;
	category: string;
	tags: string[];
	/** 已弃用文章（仅归档与详情页可见），归档列表里显示「已弃用」徽章 */
	deprecated: boolean;
	/** 草稿（仅 dev 可见），归档列表里显示「草稿」徽章 */
	draft: boolean;
}

export interface ArchiveGroup {
	kind: "group";
	id: string;
	label: string;
	count: number;
	isOpen: boolean;
	children: ArchiveNode[];
}

export type ArchiveNode = ArchivePost | ArchiveGroup;
export type ArchiveViews = Record<ArchiveView, ArchiveGroup[]>;
