import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import Advertisement from "./Advertisement.astro";
import Announcement from "./Announcement.astro";
import Calendar from "./Calendar.astro";
import Categories from "./Categories.astro";
import DouyinHot from "./DouyinHot.astro";
import LifeStats from "./LifeStats.astro";
import Music from "./Music.astro";
import PostDirectory from "./PostDirectory.astro";
import Profile from "./Profile.astro";
import QuoteOfTheDay from "./QuoteOfTheDay.astro";
import RecentItems from "./RecentItems.astro";
import RelationshipTimer from "./RelationshipTimer.astro";
import SiteHeatmap from "./SiteHeatmap.astro";
import SiteStats from "./SiteStats.astro";
import Tags from "./Tags.astro";
import Weather from "./Weather.astro";

/** 侧栏小组件唯一注册表：新增组件只需在这里登记，类型和 SideBar 渲染会同步获得 */
export const widgetComponentMap = {
	profile: Profile,
	announcement: Announcement,
	categories: Categories,
	tags: Tags,
	postDirectory: PostDirectory,
	advertisement: Advertisement,
	stats: SiteStats,
	calendar: Calendar,
	music: Music,
	relationship: RelationshipTimer,
	recentItems: RecentItems,
	lifeStats: LifeStats,
	siteHeatmap: SiteHeatmap,
	quoteOfTheDay: QuoteOfTheDay,
	douyinHot: DouyinHot,
	weather: Weather,
} satisfies Record<string, AstroComponentFactory>;

export type WidgetComponentType = keyof typeof widgetComponentMap;
