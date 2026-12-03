/** Sign bit, integer significand, and power of two for a finite number. */
type FloatComponentsType = {
    sign: 1 | -1;
    significand: bigint;
    exponent: number;
};

const binaryBuffer = new ArrayBuffer(8);
const binaryView = new DataView(binaryBuffer);

/**
 * Splits a finite number into `sign * significand * 2^exponent`.
 *
 * The significand is a non-negative integer. Zero has a zero significand.
 * The caller must not pass a non-finite number.
 */
function readFloatComponents(value: number): FloatComponentsType {
    binaryView.setFloat64(0, value);
    const bits = binaryView.getBigUint64(0);
    const sign: 1 | -1 = bits >> 63n === 0n ? 1 : -1;
    const storedExponent = Number((bits >> 52n) & 0x7ffn);
    const fraction = bits & 0xfffffffffffffn;
    if (storedExponent === 0) {
        return { sign, significand: fraction, exponent: -1074 };
    }

    return {
        sign,
        significand: fraction | (1n << 52n),
        exponent: storedExponent - 1023 - 52,
    };
}

/**
 * Builds the double nearest to `sign * magnitude * 2^exponent / denominator`.
 *
 * Ties round to even. `magnitude` and `denominator` must be positive and
 * `exponent` at least -1074, as for `numberFromScaledInteger`. The quotient
 * keeps 55 bits plus a sticky bit for the remainder, so one rounding step
 * decides the result. A quotient below the smallest normal number is rounded
 * to a multiple of `2^-1074` directly, because the sticky bit would fall
 * below the last bit a subnormal keeps.
 */
function numberFromRatio({
    sign,
    magnitude,
    exponent,
    denominator,
}: {
    sign: 1 | -1;
    magnitude: bigint;
    exponent: number;
    denominator: bigint;
}): number {
    const shift = Math.max(
        0,
        55 + denominator.toString(2).length - magnitude.toString(2).length,
    );
    const scaled = magnitude << BigInt(shift);
    const quotient = scaled / denominator;
    const highestBit = exponent - shift + quotient.toString(2).length - 1;
    if (highestBit >= -1022) {
        return numberFromScaledInteger({
            sign,
            magnitude:
                (quotient << 1n) | (scaled % denominator === 0n ? 0n : 1n),
            exponent: exponent - shift - 1,
        });
    }

    const units = magnitude << BigInt(exponent + 1074);
    const wholeUnits = units / denominator;
    const twiceRemainder = (units % denominator) * 2n;
    const roundedUnits =
        twiceRemainder > denominator ||
        (twiceRemainder === denominator && (wholeUnits & 1n) === 1n)
            ? wholeUnits + 1n
            : wholeUnits;
    if (roundedUnits === 0n) return sign === -1 ? -0 : 0;

    return numberFromScaledInteger({
        sign,
        magnitude: roundedUnits,
        exponent: -1074,
    });
}

/**
 * Builds a number from a sign and an integer multiple of a power of two.
 *
 * The result is the nearest double, with ties rounded to even. A magnitude
 * that overflows becomes signed infinity. `magnitude` must be positive and
 * `exponent` at least -1074, the lowest exponent of any double, so a result
 * below the smallest normal number is always exact.
 */
function numberFromScaledInteger({
    sign,
    magnitude,
    exponent,
}: {
    sign: 1 | -1;
    magnitude: bigint;
    exponent: number;
}): number {
    const bitLength = magnitude.toString(2).length;
    const highestBit = exponent + bitLength - 1;
    if (highestBit > 1023) {
        return sign === -1
            ? Number.NEGATIVE_INFINITY
            : Number.POSITIVE_INFINITY;
    }

    if (highestBit < -1022) {
        return subnormalFromScaledInteger({ sign, magnitude, exponent });
    }
    const droppedBitCount = bitLength - 53;
    let significand = magnitude;
    let finalExponent = highestBit;
    if (droppedBitCount > 0) {
        const dropped = significand & ((1n << BigInt(droppedBitCount)) - 1n);
        significand >>= BigInt(droppedBitCount);
        const halfway = 1n << BigInt(droppedBitCount - 1);
        const roundUp =
            dropped > halfway ||
            (dropped === halfway && (significand & 1n) === 1n);
        if (roundUp) {
            significand += 1n;
            if (significand === 1n << 53n) {
                significand >>= 1n;
                finalExponent += 1;
            }
        }
    } else if (droppedBitCount < 0) {
        significand <<= BigInt(-droppedBitCount);
    }

    if (finalExponent > 1023) {
        return sign === -1
            ? Number.NEGATIVE_INFINITY
            : Number.POSITIVE_INFINITY;
    }

    const fraction = significand & ((1n << 52n) - 1n);
    const storedExponent = BigInt(finalExponent + 1023);
    const signBit = sign === -1 ? 1n << 63n : 0n;
    binaryView.setBigUint64(0, signBit | (storedExponent << 52n) | fraction);
    return binaryView.getFloat64(0);
}

/** Builds a value smaller than the smallest normal, which needs no rounding. */
function subnormalFromScaledInteger({
    sign,
    magnitude,
    exponent,
}: {
    sign: 1 | -1;
    magnitude: bigint;
    exponent: number;
}): number {
    const signBit = sign === -1 ? 1n << 63n : 0n;
    binaryView.setBigUint64(
        0,
        signBit | (magnitude << BigInt(exponent + 1074)),
    );

    return binaryView.getFloat64(0);
}

/**
 * Whether `value` is an integer power of two and at least 1.
 *
 * Non-numbers, non-integers, and values below 1 are not powers of two.
 */
export function isPowerOfTwoValue(value: unknown): boolean {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
        return false;
    }
    binaryView.setFloat64(0, value);

    // A finite value of at least 1 is normal, so only the fraction matters.
    return (binaryView.getBigUint64(0) & 0xfffffffffffffn) === 0n;
}

/**
 * Smallest power of two that is greater than or equal to `value`.
 *
 * Returns `undefined` when `value` is not a positive finite number, or when
 * that power of two is not finite.
 */
export function nextPowerOfTwoValue(value: number): number | undefined {
    if (!Number.isFinite(value) || value <= 0) return undefined;

    let power = 2 ** Math.ceil(Math.log2(value));
    if (power < value) {
        power *= 2;
    }

    return Number.isFinite(power) ? power : undefined;
}

export { numberFromRatio, numberFromScaledInteger, readFloatComponents };
