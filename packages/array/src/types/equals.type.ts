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
    left: Item;
    right: Item;
}) => boolean;
