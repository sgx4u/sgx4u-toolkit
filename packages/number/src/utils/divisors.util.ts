/**
 * Non-negative greatest common divisor of two or more safe integers.
 *
 * Returns `undefined` when fewer than two values are supplied or any value
 * is not a safe integer.
 */
export function greatestCommonDivisorOf(
    values: readonly number[],
): number | undefined {
    const absolutes = readAbsoluteSafeIntegers(values);
    if (absolutes === undefined) return undefined;

    return Number(
        absolutes.reduce((left, right) =>
            greatestCommonDivisorPair({ left, right }),
        ),
    );
}

/**
 * Non-negative least common multiple of two or more safe integers.
 *
 * Returns `undefined` when fewer than two safe integers are supplied or the
 * result is greater than `Number.MAX_SAFE_INTEGER`.
 */
export function leastCommonMultipleOf(
    values: readonly number[],
): number | undefined {
    const absolutes = readAbsoluteSafeIntegers(values);
    if (absolutes === undefined) return undefined;

    let result = 1n;
    for (const absolute of absolutes) {
        result = leastCommonMultiplePair({ left: result, right: absolute });
        if (result > BigInt(Number.MAX_SAFE_INTEGER)) return undefined;
    }

    return Number(result);
}

/** Non-negative greatest common divisor of two or more bigints. */
export function greatestCommonDivisorOfBigInt(
    values: readonly bigint[],
): bigint | undefined {
    if (values.length < 2) return undefined;

    return values
        .map(absoluteBigInt)
        .reduce((left, right) => greatestCommonDivisorPair({ left, right }));
}

/** Non-negative least common multiple of two or more bigints. */
export function leastCommonMultipleOfBigInt(
    values: readonly bigint[],
): bigint | undefined {
    if (values.length < 2) return undefined;

    return values
        .map(absoluteBigInt)
        .reduce((left, right) => leastCommonMultiplePair({ left, right }));
}

function absoluteBigInt(value: bigint): bigint {
    return value < 0n ? -value : value;
}

/** The absolute values as bigints, or `undefined` for fewer than two or any unsafe value. */
function readAbsoluteSafeIntegers(
    values: readonly number[],
): bigint[] | undefined {
    if (values.length < 2) return undefined;

    const absolutes: bigint[] = [];
    for (const value of values) {
        if (!Number.isSafeInteger(value)) return undefined;

        absolutes.push(BigInt(Math.abs(value)));
    }

    return absolutes;
}

function greatestCommonDivisorPair({
    left,
    right,
}: {
    left: bigint;
    right: bigint;
}): bigint {
    let dividend = left;
    let divisor = right;

    while (divisor !== 0n) {
        const remainder = dividend % divisor;
        dividend = divisor;
        divisor = remainder;
    }

    return dividend;
}

function leastCommonMultiplePair({
    left,
    right,
}: {
    left: bigint;
    right: bigint;
}): bigint {
    if (left === 0n || right === 0n) return 0n;

    return (left / greatestCommonDivisorPair({ left, right })) * right;
}
