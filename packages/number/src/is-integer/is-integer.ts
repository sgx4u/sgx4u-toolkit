/** Reports whether `value` is an integer number. */
export function isInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value);
}
