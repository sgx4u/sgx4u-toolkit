/**
 * Reports whether `value` is a finite even integer. Fractions and non-numbers return `false`.
 */
export function isEven(value: unknown): boolean {
    return (
        typeof value === "number" && Number.isInteger(value) && value % 2 === 0
    );
}
