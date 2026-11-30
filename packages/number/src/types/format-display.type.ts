/** How a currency amount shows its unit. */
export type CurrencyDisplayType = "symbol" | "narrowSymbol" | "code" | "name";

/** Which sign characters a formatted number includes. */
export type SignDisplayType =
    "auto" | "always" | "exceptZero" | "negative" | "never";

/** Whether a formatted integer keeps trailing fraction zeros. */
export type TrailingZeroDisplayType = "auto" | "stripIfInteger";

/** How compact notation spells its suffix. */
export type CompactDisplayType = "short" | "long";

/** When digit grouping separators are inserted. */
export type UseGroupingType = boolean | "always" | "min2" | "auto";

/** Scientific or compact display style for a formatted number. */
export type NumberNotationType =
    "standard" | "scientific" | "engineering" | "compact";

/** How a currency sign is placed for negative amounts. */
export type CurrencySignType = "standard" | "accounting";

/** How a unit name is spelled. */
export type UnitDisplayType = "short" | "long" | "narrow";
