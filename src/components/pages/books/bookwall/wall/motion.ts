/** Motion helpers shared by the reader. */
export const reduced = () =>
	matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A pointer still for this long before release means "no coast". */
export const STILL = 80;
