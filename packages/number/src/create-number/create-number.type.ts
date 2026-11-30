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

/**
 * Defaults bound by `createNumber`.
 *
 * Every field is optional. An omitted field keeps the package default.
 * Per-call properties on an instance method replace the bound value.
 */
export type NumberConfigType = {
    /**
     * Locale or locale list passed to `Intl` when a call omits `locale`.
     *
     * @defaultValue The runtime locale.
     */
    locale?: string | readonly string[];
    /**
     * Currency code used when a call omits `currency`.
     *
     * Currency formatting still throws when neither the call nor the config
     * provides one.
     *
     * @defaultValue None.
     */
    currency?: string;
    /**
     * How a currency amount shows its unit.
     *
     * @defaultValue `"symbol"`
     */
    currencyDisplay?: CurrencyDisplayType;
    /**
     * Rounding mode used when a call omits one.
     *
     * @defaultValue `"halfExpand"`
     */
    roundingMode?: RoundingModeType;
    /**
     * When grouping separators are shown.
     *
     * @defaultValue `"auto"`
     */
    useGrouping?: UseGroupingType;
    /**
     * Numbering system passed to `Intl` when a call omits one.
     *
     * @defaultValue The locale default.
     */
    numberingSystem?: string;
    /**
     * Compact suffix length.
     *
     * @defaultValue `"short"`
     */
    compactDisplay?: CompactDisplayType;
    /**
     * Which signs to show.
     *
     * @defaultValue `"auto"`
     */
    signDisplay?: SignDisplayType;
    /**
     * Whether trailing zeros stay on integers.
     *
     * @defaultValue `"auto"`
     */
    trailingZeroDisplay?: TrailingZeroDisplayType;
    /**
     * Byte scale used by byte helpers on the instance.
     *
     * @defaultValue `"SI"`
     */
    byteStandard?: ByteStandardType;
    /**
     * Generator for non-secure random helpers. Must return a number in `[0, 1)`.
     *
     * @defaultValue `Math.random`
     */
    random?: () => number;
    /**
     * Absolute difference that still counts as equal.
     *
     * @defaultValue `0`
     */
    absoluteTolerance?: number;
    /**
     * Relative difference that still counts as equal, scaled by the larger magnitude.
     *
     * @defaultValue `Number.EPSILON * 8`
     */
    relativeTolerance?: number;
    /**
     * Quantile method used when a call omits `method`.
     *
     * @defaultValue `"linear"`
     */
    percentileMethod?: QuantileMethodType;
};

/**
 * Root helpers returned by `createNumber`, with config defaults bound in.
 *
 * When `currency` is set on the config, currency arguments become optional.
 */
export type NumberInstanceType<
    Config extends NumberConfigType = NumberConfigType,
> = {
    addPrecise: typeof addPrecise;
    applyPercentage: typeof applyPercentage;
    areAlmostEqual: typeof areAlmostEqual;
    bigIntToNumber: typeof bigIntToNumber;
    ceilNumber: typeof ceilNumber;
    clamp: typeof clamp;
    clampBigInt: typeof clampBigInt;
    compareNumbers: typeof compareNumbers;
    createBigIntRange: typeof createBigIntRange;
    createInclusiveRange: typeof createInclusiveRange;
    createRange: typeof createRange;
    createSeededRandom: typeof createSeededRandom;
    createUniqueRandomInteger: typeof createUniqueRandomInteger;
    damp: typeof damp;
    decreaseByPercentage: typeof decreaseByPercentage;
    dividePrecise: typeof dividePrecise;
    floorNumber: typeof floorNumber;
    formatBinary: typeof formatBinary;
    formatBytes: typeof formatBytes;
    formatCompactNumber: typeof formatCompactNumber;
    formatCurrency: (
        formatCurrencyArguments: Config extends { currency: string }
            ? Omit<Parameters<typeof formatCurrency>[0], "currency"> & {
                  currency?: string;
              }
            : Parameters<typeof formatCurrency>[0],
    ) => ReturnType<typeof formatCurrency>;
    formatEngineeringNotation: typeof formatEngineeringNotation;
    formatHexadecimal: typeof formatHexadecimal;
    formatNumber: typeof formatNumber;
    formatNumberRange: typeof formatNumberRange;
    formatOctal: typeof formatOctal;
    formatOrdinal: typeof formatOrdinal;
    formatPercent: typeof formatPercent;
    formatScientificNotation: typeof formatScientificNotation;
    formatUnit: typeof formatUnit;
    fromBase: typeof fromBase;
    fromFraction: typeof fromFraction;
    fromRomanNumeral: typeof fromRomanNumeral;
    getAbsolute: typeof getAbsolute;
    getCurrencySymbol: (
        getCurrencySymbolArguments: Config extends { currency: string }
            ? Omit<Parameters<typeof getCurrencySymbol>[0], "currency"> & {
                  currency?: string;
              }
            : Parameters<typeof getCurrencySymbol>[0],
    ) => ReturnType<typeof getCurrencySymbol>;
    getExtent: typeof getExtent;
    getGeometricMean: typeof getGeometricMean;
    getGreatestCommonDivisor: typeof getGreatestCommonDivisor;
    getGreatestCommonDivisorBigInt: typeof getGreatestCommonDivisorBigInt;
    getHarmonicMean: typeof getHarmonicMean;
    getInterquartileRange: typeof getInterquartileRange;
    getLeastCommonMultiple: typeof getLeastCommonMultiple;
    getLeastCommonMultipleBigInt: typeof getLeastCommonMultipleBigInt;
    getLocaleNumberSymbols: typeof getLocaleNumberSymbols;
    getMaximum: typeof getMaximum;
    getMaximumBigInt: typeof getMaximumBigInt;
    getMinimum: typeof getMinimum;
    getMinimumBigInt: typeof getMinimumBigInt;
    getMode: typeof getMode;
    getModes: typeof getModes;
    getModulo: typeof getModulo;
    getNextPowerOfTwo: typeof getNextPowerOfTwo;
    getNumberFormatParts: typeof getNumberFormatParts;
    getPercentage: typeof getPercentage;
    getPercentageChange: typeof getPercentageChange;
    getPercentile: typeof getPercentile;
    getQuantile: typeof getQuantile;
    getQuartiles: typeof getQuartiles;
    getQuotientAndRemainder: typeof getQuotientAndRemainder;
    getRemainder: typeof getRemainder;
    getSign: typeof getSign;
    getStandardDeviation: typeof getStandardDeviation;
    getVariance: typeof getVariance;
    getZScore: typeof getZScore;
    increaseByPercentage: typeof increaseByPercentage;
    interpolateAlongValues: typeof interpolateAlongValues;
    interpolateAngle: typeof interpolateAngle;
    interpolateInverse: typeof interpolateInverse;
    interpolateLinear: typeof interpolateLinear;
    interpolateSmootherstep: typeof interpolateSmootherstep;
    interpolateSmoothstep: typeof interpolateSmoothstep;
    isBigInt: typeof isBigInt;
    isEven: typeof isEven;
    isFiniteNumber: typeof isFiniteNumber;
    isInRange: typeof isInRange;
    isInRangeBigInt: typeof isInRangeBigInt;
    isInteger: typeof isInteger;
    isMultipleOf: typeof isMultipleOf;
    isNaNNumber: typeof isNaNNumber;
    isNegative: typeof isNegative;
    isNonNegative: typeof isNonNegative;
    isNonPositive: typeof isNonPositive;
    isNumber: typeof isNumber;
    isOdd: typeof isOdd;
    isPositive: typeof isPositive;
    isPowerOfTwo: typeof isPowerOfTwo;
    isPrime: typeof isPrime;
    isSafeInteger: typeof isSafeInteger;
    isSafeNumberBigInt: typeof isSafeNumberBigInt;
    mean: typeof mean;
    meanBy: typeof meanBy;
    median: typeof median;
    medianBy: typeof medianBy;
    multiplyPrecise: typeof multiplyPrecise;
    normalize: typeof normalize;
    parseBinary: typeof parseBinary;
    parseBytes: typeof parseBytes;
    parseCurrency: typeof parseCurrency;
    parseFiniteNumber: typeof parseFiniteNumber;
    parseHexadecimal: typeof parseHexadecimal;
    parseInteger: typeof parseInteger;
    parseLocaleNumber: typeof parseLocaleNumber;
    parseNumber: typeof parseNumber;
    parseOctal: typeof parseOctal;
    parsePercent: typeof parsePercent;
    product: typeof product;
    randomBigInt: typeof randomBigInt;
    randomGaussian: typeof randomGaussian;
    randomInteger: typeof randomInteger;
    randomIntegerSecure: typeof randomIntegerSecure;
    randomNumber: typeof randomNumber;
    randomNumberSecure: typeof randomNumberSecure;
    remapRange: typeof remapRange;
    roundNumber: typeof roundNumber;
    roundToIncrement: typeof roundToIncrement;
    stripImpreciseRemainder: typeof stripImpreciseRemainder;
    subtractPrecise: typeof subtractPrecise;
    sum: typeof sum;
    sumBigInt: typeof sumBigInt;
    sumBy: typeof sumBy;
    sumPrecise: typeof sumPrecise;
    toBase: typeof toBase;
    toBigInt: typeof toBigInt;
    toDegrees: typeof toDegrees;
    toFraction: typeof toFraction;
    toRadians: typeof toRadians;
    toRomanNumeral: typeof toRomanNumeral;
    toSignificantDigits: typeof toSignificantDigits;
    truncateNumber: typeof truncateNumber;
    wrapNumber: typeof wrapNumber;
};
