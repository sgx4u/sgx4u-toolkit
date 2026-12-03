import { describeReceived, formatExpectedError } from "@sgx4u/internal";
import { maximumSequenceLength } from "../constants/number-defaults.constants.js";

/** Function that returns a float in `[0, 1)`. Not cryptographically secure. */
export type RandomSourceType = () => number;

/** Reads one sample and throws when it is outside `[0, 1)`. */
export function readUnitSample({
    random,
    functionName,
}: {
    random: RandomSourceType;
    functionName: string;
}): number {
    const sample = random();
    if (
        typeof sample !== "number" ||
        sample < 0 ||
        sample >= 1 ||
        Number.isNaN(sample)
    ) {
        throw new RangeError(
            `${functionName}: expected "random" to return a number in [0, 1), but received ${describeReceived(sample)}.`,
        );
    }

    return sample;
}

/**
 * Counts the integers from `lower` through `upper`, or up to `upper - 1`.
 *
 * @throws {@link RangeError} When a bound is not an integer, the range is empty, or the span is not a safe integer.
 */
function readIntegerSpan({
    lower,
    upper,
    includeUpper,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    functionName: string;
}): number {
    if (!Number.isInteger(lower) || !Number.isInteger(upper)) {
        throw new RangeError(
            `${functionName}: expected "lower" and "upper" to be integers, but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    const maximum = includeUpper ? upper : upper - 1;
    if (lower > maximum) {
        throw new RangeError(
            `${functionName}: expected "lower" not to be greater than "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    const span = maximum - lower + 1;
    if (!Number.isSafeInteger(span)) {
        throw new RangeError(
            `${functionName}: expected the integer span to be a safe integer, but received ${describeReceived(span)}.`,
        );
    }

    return span;
}

/**
 * `Math.floor(sample * span)` is uniform enough at this width. Above it, the
 * product is rounded in float64 and integers near `2^53` disappear.
 */
const directIntegerSpanLimit = 0x10_0000_0000_0000;

/** Inclusive count of the 53-bit integers a unit sample can name. */
const uniformIntegerSpace = 0x20_0000_0000_0000;

/**
 * Draws to discard before returning `sample % span`. A uniform source almost
 * never needs one. A constant source that always lands in the leftover still
 * returns an integer in range.
 */
const maximumUniformDrawAttempts = 8;

/**
 * Uniform integer in the inclusive or half-open range.
 *
 * Not cryptographically secure. Throws `RangeError` when the bounds are not
 * integers, the range is empty, or the span is not a safe integer. A span
 * wider than 2^52 may read `random` more than once.
 */
export function randomIntegerBetween({
    lower,
    upper,
    includeUpper,
    random,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    random: RandomSourceType;
    functionName: string;
}): number {
    const span = readIntegerSpan({ lower, upper, includeUpper, functionName });

    return lower + integerBelowSpan({ span, random, functionName });
}

/** Integer in `[0, span)`. */
function integerBelowSpan({
    span,
    random,
    functionName,
}: {
    span: number;
    random: RandomSourceType;
    functionName: string;
}): number {
    if (span <= directIntegerSpanLimit) {
        return Math.floor(readUnitSample({ random, functionName }) * span);
    }

    const acceptanceLimit = uniformIntegerSpace - (uniformIntegerSpace % span);
    let sample = read53BitSample({ random, functionName });
    for (
        let attempt = 0;
        attempt < maximumUniformDrawAttempts && sample >= acceptanceLimit;
        attempt += 1
    ) {
        sample = read53BitSample({ random, functionName });
    }

    return sample % span;
}

/** Integer in `[0, 2^53)` from two unit samples. */
function read53BitSample({
    random,
    functionName,
}: {
    random: RandomSourceType;
    functionName: string;
}): number {
    const high = Math.floor(
        readUnitSample({ random, functionName }) * 0x1_0000_0000,
    );
    const low = Math.floor(
        readUnitSample({ random, functionName }) * 0x1_0000_0000,
    );

    return (high & 0x1f_ffff) * 0x1_0000_0000 + low;
}

/**
 * Float in `[lower, upper)` or `[lower, upper]`.
 *
 * Not cryptographically secure. Throws `RangeError` when `lower > upper`,
 * or when the half-open range is empty.
 */
export function randomRealBetween({
    lower,
    upper,
    includeUpper,
    random,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    random: RandomSourceType;
    functionName: string;
}): number {
    if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower > upper) {
        throw new RangeError(
            `${functionName}: expected "lower" to be a finite number less than or equal to "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    if (!includeUpper && lower === upper) {
        throw new RangeError(
            `${functionName}: expected "lower" to be less than "upper" when "includeUpper" is false, but received ${describeReceived(lower)}.`,
        );
    }

    const sample = readUnitSample({ random, functionName });
    if (lower === upper) return lower;

    // A span that overflows is blended instead, which stays between the bounds.
    const span = upper - lower;
    const result = Number.isFinite(span)
        ? lower + sample * span
        : lower * (1 - sample) + upper * sample;
    if (!includeUpper && result >= upper) {
        return nextLower(upper);
    }

    return Math.min(result, upper);
}

/**
 * Cryptographically secure integer. Throws when `crypto.getRandomValues` is missing.
 */
export function randomIntegerSecureBetween({
    lower,
    upper,
    includeUpper,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    functionName: string;
}): number {
    const span = readIntegerSpan({ lower, upper, includeUpper, functionName });

    return lower + randomBelow({ span, functionName });
}

/** Cryptographically secure float in the requested range. */
export function randomRealSecureBetween({
    lower,
    upper,
    includeUpper,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    functionName: string;
}): number {
    return randomRealBetween({
        lower,
        upper,
        includeUpper,
        random: () => {
            return (
                randomBelow({ span: 0x20_0000_0000_0000, functionName }) /
                0x20_0000_0000_0000
            );
        },
        functionName,
    });
}

/**
 * Shuffled bag of every integer in the range. Cycles after the last value.
 *
 * Not cryptographically secure. Throws when the range is invalid or longer
 * than the sequence limit.
 */
export function createUniqueIntegerSource({
    lower,
    upper,
    includeUpper,
    random,
    functionName,
}: {
    lower: number;
    upper: number;
    includeUpper: boolean;
    random: RandomSourceType;
    functionName: string;
}): () => number {
    const maximum = includeUpper ? upper : upper - 1;
    if (
        !Number.isInteger(lower) ||
        !Number.isInteger(upper) ||
        lower > maximum
    ) {
        throw new RangeError(
            `${functionName}: expected "lower" and "upper" to be integers with "lower" not greater than the included end, but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    const span = maximum - lower + 1;
    if (!Number.isSafeInteger(span) || span > maximumSequenceLength) {
        throw new RangeError(
            `${functionName}: expected the integer span to be from 1 to ${String(maximumSequenceLength)}, but received ${describeReceived(span)}.`,
        );
    }

    let bag = shuffleRange({ lower, span, random, functionName });
    let index = 0;
    return () => {
        // The index always points inside the bag.
        const value = Number(bag[index]);
        index += 1;
        if (index >= bag.length) {
            bag = shuffleRange({ lower, span, random, functionName });
            index = 0;
        }

        return value;
    };
}

/**
 * Mulberry32 generator. The same seed returns the same sequence.
 * Not cryptographically secure.
 */
export function createMulberry32({
    seed,
    functionName,
}: {
    seed: number | string;
    functionName: string;
}): RandomSourceType {
    let state = hashSeed({ seed, functionName });
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let mixed = state;
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Bigint in the inclusive or half-open range. Not cryptographically secure.
 */
export function randomBigIntBetween({
    lower,
    upper,
    includeUpper,
    random,
    functionName,
}: {
    lower: bigint;
    upper: bigint;
    includeUpper: boolean;
    random: RandomSourceType;
    functionName: string;
}): bigint {
    const maximum = includeUpper ? upper : upper - 1n;
    if (lower > maximum) {
        throw new RangeError(
            `${functionName}: expected "lower" not to be greater than "upper", but received lower ${describeReceived(lower)}, upper ${describeReceived(upper)}.`,
        );
    }

    const span = maximum - lower + 1n;
    return lower + randomBigIntBelow({ span, random, functionName });
}

function randomBelow({
    span,
    functionName,
}: {
    span: number;
    functionName: string;
}): number {
    const cryptoSource = readCrypto(functionName);
    const space = 0x20_0000_0000_0000;
    const limit = space - (space % span);
    let sample = random53(cryptoSource);
    while (sample >= limit) {
        sample = random53(cryptoSource);
    }

    return sample % span;
}

function random53(cryptoSource: CryptoSourceType): number {
    const bytes = new Uint32Array(2);
    cryptoSource.getRandomValues(bytes);
    const [high = 0, low = 0] = bytes;

    return (high & 0x1f_ffff) * 0x1_0000_0000 + low;
}

function randomBigIntBelow({
    span,
    random,
    functionName,
}: {
    span: bigint;
    random: RandomSourceType;
    functionName: string;
}): bigint {
    if (span <= 1n) return 0n;

    const bitLength = span.toString(2).length;
    const chunks = Math.ceil(bitLength / 32);
    const space = 1n << BigInt(chunks * 32);
    const limit = space - (space % span);
    let sample = space;
    while (sample >= limit) {
        sample = 0n;
        for (let index = 0; index < chunks; index += 1) {
            const piece = BigInt(
                Math.floor(
                    readUnitSample({ random, functionName }) * 0x1_0000_0000,
                ),
            );
            sample = (sample << 32n) | (piece & 0xffff_ffffn);
        }
    }

    return sample % span;
}

type CryptoSourceType = {
    getRandomValues<View extends ArrayBufferView>(view: View): View;
};

function readCrypto(functionName: string): CryptoSourceType {
    const candidate = (globalThis as { crypto?: CryptoSourceType }).crypto;
    if (
        candidate === undefined ||
        typeof candidate.getRandomValues !== "function"
    ) {
        const received =
            candidate === undefined ? undefined : candidate.getRandomValues;
        throw new TypeError(
            formatExpectedError(
                functionName,
                "crypto.getRandomValues",
                "a function",
                received,
            ),
        );
    }

    return candidate;
}

function nextLower(value: number): number {
    if (value === 0) return -Number.MIN_VALUE;

    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, value);
    let bits = view.getBigUint64(0);
    bits = value > 0 ? bits - 1n : bits + 1n;
    view.setBigUint64(0, bits);
    return view.getFloat64(0);
}

function shuffleRange({
    lower,
    span,
    random,
    functionName,
}: {
    lower: number;
    span: number;
    random: RandomSourceType;
    functionName: string;
}): number[] {
    const values = Array.from(
        { length: span },
        (_unused, index) => lower + index,
    );
    for (let index = values.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(
            readUnitSample({ random, functionName }) * (index + 1),
        );
        const current = Number(values[index]);
        values[index] = Number(values[swapIndex]);
        values[swapIndex] = current;
    }

    return values;
}

function hashSeed({
    seed,
    functionName,
}: {
    seed: number | string;
    functionName: string;
}): number {
    if (typeof seed === "number") {
        if (!Number.isFinite(seed)) {
            throw new RangeError(
                formatExpectedError(
                    functionName,
                    "seed",
                    "a finite number or a string",
                    seed,
                ),
            );
        }

        const view = new DataView(new ArrayBuffer(8));
        view.setFloat64(0, seed);
        return (view.getUint32(0) ^ view.getUint32(4)) >>> 0;
    }

    let hash = 2_166_136_261;
    for (let index = 0; index < seed.length; index += 1) {
        hash ^= seed.charCodeAt(index);
        hash = Math.imul(hash, 1_677_761_9);
    }

    return hash >>> 0;
}
