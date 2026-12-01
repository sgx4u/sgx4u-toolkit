import type { ByteStandardType } from "../types/byte-standard.type.js";
import type {
    CompactDisplayType,
    CurrencyDisplayType,
    SignDisplayType,
    TrailingZeroDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { QuantileMethodType } from "../types/quantile-method.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";
import type {
    NumberConfigType,
    NumberInstanceType,
} from "./create-number.type.js";
import { defaultRelativeTolerance } from "../constants/number-defaults.constants.js";
import { quantileMethods } from "../constants/quantile-methods.constants.js";
import { roundingModes } from "../constants/rounding-modes.constants.js";
import {
    assertCurrency,
    assertLocale,
    assertNumberingSystem,
} from "../utils/intl-locale.util.js";
import { addPrecise } from "../add-precise/add-precise.js";
import { applyPercentage } from "../apply-percentage/apply-percentage.js";
import { areAlmostEqual } from "../are-almost-equal/are-almost-equal.js";
import { bigIntToNumber } from "../big-int-to-number/big-int-to-number.js";
import { ceilNumber } from "../ceil-number/ceil-number.js";
import { clamp } from "../clamp/clamp.js";
import { clampBigInt } from "../clamp-big-int/clamp-big-int.js";
import { compareNumbers } from "../compare-numbers/compare-numbers.js";
import { createBigIntRange } from "../create-big-int-range/create-big-int-range.js";
import { createInclusiveRange } from "../create-inclusive-range/create-inclusive-range.js";
import { createRange } from "../create-range/create-range.js";
import { createSeededRandom } from "../create-seeded-random/create-seeded-random.js";
import { createUniqueRandomInteger } from "../create-unique-random-integer/create-unique-random-integer.js";
import { damp } from "../damp/damp.js";
import { decreaseByPercentage } from "../decrease-by-percentage/decrease-by-percentage.js";
import { dividePrecise } from "../divide-precise/divide-precise.js";
import { floorNumber } from "../floor-number/floor-number.js";
import { formatBinary } from "../format-binary/format-binary.js";
import { formatBytes } from "../format-bytes/format-bytes.js";
import { formatCompactNumber } from "../format-compact-number/format-compact-number.js";
import { formatCurrency } from "../format-currency/format-currency.js";
import { formatEngineeringNotation } from "../format-engineering-notation/format-engineering-notation.js";
import { formatHexadecimal } from "../format-hexadecimal/format-hexadecimal.js";
import { formatNumber } from "../format-number/format-number.js";
import { formatNumberRange } from "../format-number-range/format-number-range.js";
import { formatOctal } from "../format-octal/format-octal.js";
import { formatOrdinal } from "../format-ordinal/format-ordinal.js";
import { formatPercent } from "../format-percent/format-percent.js";
import { formatScientificNotation } from "../format-scientific-notation/format-scientific-notation.js";
import { formatUnit } from "../format-unit/format-unit.js";
import { fromBase } from "../from-base/from-base.js";
import { fromFraction } from "../from-fraction/from-fraction.js";
import { fromRomanNumeral } from "../from-roman-numeral/from-roman-numeral.js";
import { getAbsolute } from "../get-absolute/get-absolute.js";
import { getCurrencySymbol } from "../get-currency-symbol/get-currency-symbol.js";
import { getExtent } from "../get-extent/get-extent.js";
import { getGeometricMean } from "../get-geometric-mean/get-geometric-mean.js";
import { getGreatestCommonDivisor } from "../get-greatest-common-divisor/get-greatest-common-divisor.js";
import { getGreatestCommonDivisorBigInt } from "../get-greatest-common-divisor-big-int/get-greatest-common-divisor-big-int.js";
import { getHarmonicMean } from "../get-harmonic-mean/get-harmonic-mean.js";
import { getInterquartileRange } from "../get-interquartile-range/get-interquartile-range.js";
import { getLeastCommonMultiple } from "../get-least-common-multiple/get-least-common-multiple.js";
import { getLeastCommonMultipleBigInt } from "../get-least-common-multiple-big-int/get-least-common-multiple-big-int.js";
import { getLocaleNumberSymbols } from "../get-locale-number-symbols/get-locale-number-symbols.js";
import { getMaximum } from "../get-maximum/get-maximum.js";
import { getMaximumBigInt } from "../get-maximum-big-int/get-maximum-big-int.js";
import { getMinimum } from "../get-minimum/get-minimum.js";
import { getMinimumBigInt } from "../get-minimum-big-int/get-minimum-big-int.js";
import { getMode } from "../get-mode/get-mode.js";
import { getModes } from "../get-modes/get-modes.js";
import { getModulo } from "../get-modulo/get-modulo.js";
import { getNextPowerOfTwo } from "../get-next-power-of-two/get-next-power-of-two.js";
import { getNumberFormatParts } from "../get-number-format-parts/get-number-format-parts.js";
import { getPercentage } from "../get-percentage/get-percentage.js";
import { getPercentageChange } from "../get-percentage-change/get-percentage-change.js";
import { getPercentile } from "../get-percentile/get-percentile.js";
import { getQuantile } from "../get-quantile/get-quantile.js";
import { getQuartiles } from "../get-quartiles/get-quartiles.js";
import { getQuotientAndRemainder } from "../get-quotient-and-remainder/get-quotient-and-remainder.js";
import { getRemainder } from "../get-remainder/get-remainder.js";
import { getSign } from "../get-sign/get-sign.js";
import { getStandardDeviation } from "../get-standard-deviation/get-standard-deviation.js";
import { getVariance } from "../get-variance/get-variance.js";
import { getZScore } from "../get-z-score/get-z-score.js";
import { increaseByPercentage } from "../increase-by-percentage/increase-by-percentage.js";
import { interpolateAlongValues } from "../interpolate-along-values/interpolate-along-values.js";
import { interpolateAngle } from "../interpolate-angle/interpolate-angle.js";
import { interpolateInverse } from "../interpolate-inverse/interpolate-inverse.js";
import { interpolateLinear } from "../interpolate-linear/interpolate-linear.js";
import { interpolateSmootherstep } from "../interpolate-smootherstep/interpolate-smootherstep.js";
import { interpolateSmoothstep } from "../interpolate-smoothstep/interpolate-smoothstep.js";
import { isBigInt } from "../is-big-int/is-big-int.js";
import { isEven } from "../is-even/is-even.js";
import { isFiniteNumber } from "../is-finite-number/is-finite-number.js";
import { isInRange } from "../is-in-range/is-in-range.js";
import { isInRangeBigInt } from "../is-in-range-big-int/is-in-range-big-int.js";
import { isInteger } from "../is-integer/is-integer.js";
import { isMultipleOf } from "../is-multiple-of/is-multiple-of.js";
import { isNaNNumber } from "../is-nan-number/is-nan-number.js";
import { isNegative } from "../is-negative/is-negative.js";
import { isNonNegative } from "../is-non-negative/is-non-negative.js";
import { isNonPositive } from "../is-non-positive/is-non-positive.js";
import { isNumber } from "../is-number/is-number.js";
import { isOdd } from "../is-odd/is-odd.js";
import { isPositive } from "../is-positive/is-positive.js";
import { isPowerOfTwo } from "../is-power-of-two/is-power-of-two.js";
import { isPrime } from "../is-prime/is-prime.js";
import { isSafeInteger } from "../is-safe-integer/is-safe-integer.js";
import { isSafeNumberBigInt } from "../is-safe-number-big-int/is-safe-number-big-int.js";
import { mean } from "../mean/mean.js";
import { meanBy } from "../mean-by/mean-by.js";
import { median } from "../median/median.js";
import { medianBy } from "../median-by/median-by.js";
import { multiplyPrecise } from "../multiply-precise/multiply-precise.js";
import { normalize } from "../normalize/normalize.js";
import { parseBinary } from "../parse-binary/parse-binary.js";
import { parseBytes } from "../parse-bytes/parse-bytes.js";
import { parseCurrency } from "../parse-currency/parse-currency.js";
import { parseFiniteNumber } from "../parse-finite-number/parse-finite-number.js";
import { parseHexadecimal } from "../parse-hexadecimal/parse-hexadecimal.js";
import { parseInteger } from "../parse-integer/parse-integer.js";
import { parseLocaleNumber } from "../parse-locale-number/parse-locale-number.js";
import { parseNumber } from "../parse-number/parse-number.js";
import { parseOctal } from "../parse-octal/parse-octal.js";
import { parsePercent } from "../parse-percent/parse-percent.js";
import { product } from "../product/product.js";
import { randomBigInt } from "../random-big-int/random-big-int.js";
import { randomGaussian } from "../random-gaussian/random-gaussian.js";
import { randomInteger } from "../random-integer/random-integer.js";
import { randomIntegerSecure } from "../random-integer-secure/random-integer-secure.js";
import { randomNumber } from "../random-number/random-number.js";
import { randomNumberSecure } from "../random-number-secure/random-number-secure.js";
import { remapRange } from "../remap-range/remap-range.js";
import { roundNumber } from "../round-number/round-number.js";
import { roundToIncrement } from "../round-to-increment/round-to-increment.js";
import { stripImpreciseRemainder } from "../strip-imprecise-remainder/strip-imprecise-remainder.js";
import { subtractPrecise } from "../subtract-precise/subtract-precise.js";
import { sum } from "../sum/sum.js";
import { sumBigInt } from "../sum-big-int/sum-big-int.js";
import { sumBy } from "../sum-by/sum-by.js";
import { sumPrecise } from "../sum-precise/sum-precise.js";
import { toBase } from "../to-base/to-base.js";
import { toBigInt } from "../to-big-int/to-big-int.js";
import { toDegrees } from "../to-degrees/to-degrees.js";
import { toFraction } from "../to-fraction/to-fraction.js";
import { toRadians } from "../to-radians/to-radians.js";
import { toRomanNumeral } from "../to-roman-numeral/to-roman-numeral.js";
import { toSignificantDigits } from "../to-significant-digits/to-significant-digits.js";
import { truncateNumber } from "../truncate-number/truncate-number.js";
import { wrapNumber } from "../wrap-number/wrap-number.js";
import { formatExpectedError } from "@sgx4u/internal";

type BoundConfigType = {
    locale?: string | readonly string[];
    currency?: string;
    currencyDisplay: CurrencyDisplayType;
    roundingMode: RoundingModeType;
    useGrouping: UseGroupingType;
    numberingSystem?: string;
    compactDisplay: CompactDisplayType;
    signDisplay: SignDisplayType;
    trailingZeroDisplay: TrailingZeroDisplayType;
    byteStandard: ByteStandardType;
    byteStandardExplicit: boolean;
    random: () => number;
    absoluteTolerance: number;
    relativeTolerance: number;
    percentileMethod: QuantileMethodType;
};

const currencyDisplays = new Set(["symbol", "narrowSymbol", "code", "name"]);
const signDisplays = new Set([
    "auto",
    "always",
    "exceptZero",
    "negative",
    "never",
]);
const trailingZeroDisplays = new Set(["auto", "stripIfInteger"]);
const compactDisplays = new Set(["short", "long"]);
const byteStandards = new Set(["SI", "IEC"]);
const groupingValues = new Set(["always", "min2", "auto"]);
const roundingModeValues = new Set<string>(roundingModes);
const quantileMethodValues = new Set<string>(quantileMethods);

/**
 * Returns a frozen set of root number helpers with `config` bound in.
 *
 * Per-call properties override the bound values. Instances do not share
 * user-visible state. Word-list helpers are not included.
 *
 * @throws {@link RangeError} When a locale, currency, numbering system, or option value is invalid.
 * @throws {@link TypeError} When `random` is not a function.
 */
export function createNumber<
    Config extends NumberConfigType = NumberConfigType,
>(config: Config = {} as Config): NumberInstanceType<Config> {
    validateConfig(config);

    const bound: BoundConfigType = {
        currencyDisplay: config.currencyDisplay ?? "symbol",
        roundingMode: config.roundingMode ?? "halfExpand",
        useGrouping: config.useGrouping ?? "auto",
        compactDisplay: config.compactDisplay ?? "short",
        signDisplay: config.signDisplay ?? "auto",
        trailingZeroDisplay: config.trailingZeroDisplay ?? "auto",
        byteStandard: config.byteStandard ?? "SI",
        byteStandardExplicit: Object.prototype.hasOwnProperty.call(
            config,
            "byteStandard",
        ),
        random: config.random ?? Math.random,
        absoluteTolerance: config.absoluteTolerance ?? 0,
        relativeTolerance: config.relativeTolerance ?? defaultRelativeTolerance,
        percentileMethod: config.percentileMethod ?? "linear",
    };
    if (config.locale !== undefined) {
        bound.locale = config.locale;
    }

    if (config.currency !== undefined) {
        bound.currency = config.currency;
    }

    if (config.numberingSystem !== undefined) {
        bound.numberingSystem = config.numberingSystem;
    }
    Object.freeze(bound);

    const instance = {
        addPrecise,
        applyPercentage,
        areAlmostEqual: withDefaults(areAlmostEqual, {
            absoluteTolerance: bound.absoluteTolerance,
            relativeTolerance: bound.relativeTolerance,
        }),
        bigIntToNumber,
        ceilNumber,
        clamp,
        clampBigInt,
        compareNumbers,
        createBigIntRange,
        createInclusiveRange,
        createRange,
        createSeededRandom,
        createUniqueRandomInteger: withDefaults(createUniqueRandomInteger, {
            random: bound.random,
        }),
        damp,
        decreaseByPercentage,
        dividePrecise,
        floorNumber,
        formatBinary,
        formatBytes: withDefaults(formatBytes, {
            locale: bound.locale,
            standard: bound.byteStandard,
        }),
        formatCompactNumber: withDefaults(
            formatCompactNumber,
            formatDefaults(bound),
        ),
        formatCurrency: (
            formatCurrencyArguments: Omit<
                Parameters<typeof formatCurrency>[0],
                "currency"
            > & { currency?: string },
        ): ReturnType<typeof formatCurrency> => {
            const currency = formatCurrencyArguments.currency ?? bound.currency;
            if (currency === undefined) {
                throw new RangeError(
                    formatExpectedError(
                        "formatCurrency",
                        "currency",
                        "a currency code",
                        undefined,
                    ),
                );
            }

            return formatCurrency(
                merge({
                    callArguments: { ...formatCurrencyArguments, currency },
                    defaults: {
                        ...formatDefaults(bound),
                        currencyDisplay: bound.currencyDisplay,
                    } as Partial<Parameters<typeof formatCurrency>[0]>,
                }),
            );
        },
        formatEngineeringNotation: withDefaults(formatEngineeringNotation, {
            locale: bound.locale,
        }),
        formatHexadecimal,
        formatNumber: withDefaults(formatNumber, formatDefaults(bound)),
        formatNumberRange: withDefaults(
            formatNumberRange,
            formatDefaults(bound),
        ),
        formatOctal,
        formatOrdinal: withDefaults(formatOrdinal, { locale: bound.locale }),
        formatPercent: withDefaults(formatPercent, formatDefaults(bound)),
        formatScientificNotation: withDefaults(formatScientificNotation, {
            locale: bound.locale,
        }),
        formatUnit: withDefaults(formatUnit, formatDefaults(bound)),
        fromBase,
        fromFraction,
        fromRomanNumeral,
        getAbsolute,
        getCurrencySymbol: (
            getCurrencySymbolArguments: Omit<
                Parameters<typeof getCurrencySymbol>[0],
                "currency"
            > & { currency?: string },
        ): ReturnType<typeof getCurrencySymbol> => {
            const currency =
                getCurrencySymbolArguments.currency ?? bound.currency;
            if (currency === undefined) {
                throw new RangeError(
                    formatExpectedError(
                        "getCurrencySymbol",
                        "currency",
                        "a currency code",
                        undefined,
                    ),
                );
            }

            return getCurrencySymbol(
                merge({
                    callArguments: {
                        ...getCurrencySymbolArguments,
                        currency,
                    },
                    defaults: {
                        currencyDisplay: bound.currencyDisplay,
                        ...(bound.locale === undefined
                            ? {}
                            : { locale: bound.locale }),
                    },
                }),
            );
        },
        getExtent,
        getGeometricMean,
        getGreatestCommonDivisor,
        getGreatestCommonDivisorBigInt,
        getHarmonicMean,
        getInterquartileRange,
        getLeastCommonMultiple,
        getLeastCommonMultipleBigInt,
        getLocaleNumberSymbols: withDefaults(getLocaleNumberSymbols, {
            locale: bound.locale,
        }),
        getMaximum,
        getMaximumBigInt,
        getMinimum,
        getMinimumBigInt,
        getMode,
        getModes,
        getModulo,
        getNextPowerOfTwo,
        getNumberFormatParts: withDefaults(
            getNumberFormatParts,
            formatDefaults(bound),
        ),
        getPercentage,
        getPercentageChange,
        getPercentile: withDefaults(getPercentile, {
            method: bound.percentileMethod,
        }),
        getQuantile: withDefaults(getQuantile, {
            method: bound.percentileMethod,
        }),
        getQuartiles: (
            values: Parameters<typeof getQuartiles>[0],
        ): ReturnType<typeof getQuartiles> => {
            const lower = getPercentile({
                values,
                percentile: 25,
                method: bound.percentileMethod,
            });
            const median = getPercentile({
                values,
                percentile: 50,
                method: bound.percentileMethod,
            });
            const upper = getPercentile({
                values,
                percentile: 75,
                method: bound.percentileMethod,
            });
            if (
                lower === undefined ||
                median === undefined ||
                upper === undefined
            ) {
                return undefined;
            }

            return { lower, median, upper };
        },
        getQuotientAndRemainder,
        getRemainder,
        getSign,
        getStandardDeviation,
        getVariance,
        getZScore,
        increaseByPercentage,
        interpolateAlongValues,
        interpolateAngle,
        interpolateInverse,
        interpolateLinear,
        interpolateSmootherstep,
        interpolateSmoothstep,
        isBigInt,
        isEven,
        isFiniteNumber,
        isInRange,
        isInRangeBigInt,
        isInteger,
        isMultipleOf,
        isNaNNumber,
        isNegative,
        isNonNegative,
        isNonPositive,
        isNumber,
        isOdd,
        isPositive,
        isPowerOfTwo,
        isPrime,
        isSafeInteger,
        isSafeNumberBigInt,
        mean,
        meanBy,
        median,
        medianBy,
        multiplyPrecise,
        normalize,
        parseBinary,
        parseBytes: withDefaults(
            parseBytes,
            bound.byteStandardExplicit
                ? { standard: bound.byteStandard }
                : ({} as Partial<Parameters<typeof parseBytes>[0]>),
        ),
        parseCurrency: withDefaults(parseCurrency, {
            locale: bound.locale,
            currency: bound.currency,
        }),
        parseFiniteNumber,
        parseHexadecimal,
        parseInteger,
        parseLocaleNumber: withDefaults(parseLocaleNumber, {
            locale: bound.locale,
        }),
        parseNumber,
        parseOctal,
        parsePercent: withDefaults(parsePercent, { locale: bound.locale }),
        product,
        randomBigInt: withDefaults(randomBigInt, { random: bound.random }),
        randomGaussian: withDefaults(randomGaussian, { random: bound.random }),
        randomInteger: withDefaults(randomInteger, { random: bound.random }),
        randomIntegerSecure,
        randomNumber: withDefaults(randomNumber, { random: bound.random }),
        randomNumberSecure,
        remapRange,
        roundNumber: withDefaults(roundNumber, { mode: bound.roundingMode }),
        roundToIncrement: withDefaults(roundToIncrement, {
            mode: bound.roundingMode,
        }),
        stripImpreciseRemainder,
        subtractPrecise,
        sum,
        sumBigInt,
        sumBy,
        sumPrecise,
        toBase,
        toBigInt,
        toDegrees,
        toFraction,
        toRadians,
        toRomanNumeral,
        toSignificantDigits: withDefaults(toSignificantDigits, {
            mode: bound.roundingMode,
        }),
        truncateNumber,
        wrapNumber,
    };

    return Object.freeze(instance) as NumberInstanceType<Config>;
}

function formatDefaults(bound: BoundConfigType): {
    locale?: string | readonly string[];
    roundingMode: RoundingModeType;
    useGrouping: UseGroupingType;
    numberingSystem?: string;
    compactDisplay: CompactDisplayType;
    signDisplay: SignDisplayType;
    trailingZeroDisplay: TrailingZeroDisplayType;
} {
    return {
        roundingMode: bound.roundingMode,
        useGrouping: bound.useGrouping,
        compactDisplay: bound.compactDisplay,
        signDisplay: bound.signDisplay,
        trailingZeroDisplay: bound.trailingZeroDisplay,
        ...(bound.locale === undefined ? {} : { locale: bound.locale }),
        ...(bound.numberingSystem === undefined
            ? {}
            : { numberingSystem: bound.numberingSystem }),
    };
}

function withDefaults<ArgumentRecord extends object, Result>(
    targetFunction: (callArguments: ArgumentRecord) => Result,
    defaults: {
        [Key in keyof ArgumentRecord]?: ArgumentRecord[Key] | undefined;
    },
): (callArguments: ArgumentRecord) => Result {
    return (callArguments) =>
        targetFunction(merge({ callArguments, defaults }));
}

function merge<ArgumentRecord extends object>({
    callArguments,
    defaults,
}: {
    callArguments: ArgumentRecord;
    defaults: Partial<ArgumentRecord>;
}): ArgumentRecord {
    const merged: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(defaults)) {
        if (value !== undefined) {
            merged[key] = value;
        }
    }

    for (const [key, value] of Object.entries(callArguments)) {
        if (value !== undefined) {
            merged[key] = value;
        }
    }

    return merged as ArgumentRecord;
}

function validateConfig(config: NumberConfigType): void {
    if (config.locale !== undefined) {
        assertLocale({
            locale: config.locale,
            argumentName: "config.locale",
            functionName: "createNumber",
        });
    }

    if (config.currency !== undefined) {
        assertCurrency({
            currency: config.currency,
            locale: config.locale,
            argumentName: "config.currency",
            functionName: "createNumber",
        });
    }

    if (config.numberingSystem !== undefined) {
        assertNumberingSystem({
            numberingSystem: config.numberingSystem,
            argumentName: "config.numberingSystem",
            functionName: "createNumber",
        });
    }

    assertMember({
        value: config.roundingMode,
        allowed: roundingModeValues,
        argumentName: "config.roundingMode",
    });
    assertMember({
        value: config.currencyDisplay,
        allowed: currencyDisplays,
        argumentName: "config.currencyDisplay",
    });
    assertMember({
        value: config.signDisplay,
        allowed: signDisplays,
        argumentName: "config.signDisplay",
    });
    assertMember({
        value: config.trailingZeroDisplay,
        allowed: trailingZeroDisplays,
        argumentName: "config.trailingZeroDisplay",
    });
    assertMember({
        value: config.compactDisplay,
        allowed: compactDisplays,
        argumentName: "config.compactDisplay",
    });
    assertMember({
        value: config.byteStandard,
        allowed: byteStandards,
        argumentName: "config.byteStandard",
    });
    assertMember({
        value: config.percentileMethod,
        allowed: quantileMethodValues,
        argumentName: "config.percentileMethod",
    });
    if (
        config.useGrouping !== undefined &&
        typeof config.useGrouping !== "boolean" &&
        !groupingValues.has(config.useGrouping)
    ) {
        throw new RangeError(
            formatExpectedError(
                "createNumber",
                "config.useGrouping",
                'a boolean, "always", "min2", or "auto"',
                config.useGrouping,
            ),
        );
    }

    if (config.random !== undefined && typeof config.random !== "function") {
        throw new TypeError(
            formatExpectedError(
                "createNumber",
                "config.random",
                "a function",
                config.random,
            ),
        );
    }

    assertTolerance({
        value: config.absoluteTolerance,
        argumentName: "config.absoluteTolerance",
    });
    assertTolerance({
        value: config.relativeTolerance,
        argumentName: "config.relativeTolerance",
    });
}

function assertMember({
    value,
    allowed,
    argumentName,
}: {
    value: string | undefined;
    allowed: ReadonlySet<string>;
    argumentName: string;
}): void {
    if (value !== undefined && !allowed.has(value)) {
        throw new RangeError(
            formatExpectedError(
                "createNumber",
                argumentName,
                "one of the allowed values",
                value,
            ),
        );
    }
}

function assertTolerance({
    value,
    argumentName,
}: {
    value: number | undefined;
    argumentName: string;
}): void {
    if (value !== undefined && (!Number.isFinite(value) || value < 0)) {
        throw new RangeError(
            formatExpectedError(
                "createNumber",
                argumentName,
                "a finite number of at least 0",
                value,
            ),
        );
    }
}
