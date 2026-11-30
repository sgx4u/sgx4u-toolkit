/**
 * Compares two items for equality.
 *
 * When a call omits `equals`, comparison is SameValueZero: `Object.is`,
 * except `-0` and `0` are equal, and `NaN` equals `NaN`.
 */
export type EqualsType<Item> = ({
    left,
    right,
}: {
    /** One of the two items. */
    left: Item;
    /** The item `left` is compared with. */
    right: Item;
}) => boolean;
