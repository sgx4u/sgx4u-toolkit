import type { ByteStandardType } from "../types/byte-standard.type.js";
import type { FormatBytesArgumentsType } from "./format-bytes.type.js";
import { formatNumberText } from "../utils/format-number.util.js";
import { getNumberFormatter } from "../utils/intl-locale.util.js";

const internationalSystemNames = [
    "byte",
    "kilobyte",
    "megabyte",
    "gigabyte",
    "terabyte",
    "petabyte",
    "exabyte",
] as const;
const binaryPrefixNames = [
    "byte",
    "kibibyte",
    "mebibyte",
    "gibibyte",
    "tebibyte",
    "pebibyte",
    "exbibyte",
] as const;
const internationalSystemBitNames = [
    "bit",
    "kilobit",
    "megabit",
    "gigabit",
    "terabit",
    "petabit",
    "exabit",
] as const;
const internationalSystemSymbols = [
    "B",
    "kB",
    "MB",
    "GB",
    "TB",
    "PB",
    "EB",
] as const;
const binaryPrefixSymbols = [
    "B",
    "KiB",
    "MiB",
    "GiB",
    "TiB",
    "PiB",
    "EiB",
] as const;
const internationalSystemBitSymbols = [
    "bit",
    "kbit",
    "Mbit",
    "Gbit",
    "Tbit",
    "Pbit",
    "Ebit",
] as const;
const binaryPrefixBitSymbols = [
    "bit",
    "Kibit",
    "Mibit",
    "Gibit",
    "Tibit",
    "Pibit",
    "Eibit",
] as const;

/**
 * Formats a byte count, or a bit count when `bits` is true. SI steps by 1000 and IEC by 1024. A unit the runtime cannot name falls back to an English symbol such as `KiB`.
 */
export function formatBytes(
    formatBytesArguments: FormatBytesArgumentsType,
): string | undefined {
    return formatByteSize({
        value: formatBytesArguments.value,
        standard: formatBytesArguments.standard ?? "SI",
        bits: formatBytesArguments.bits ?? false,
        signed: formatBytesArguments.signed ?? false,
        ...(formatBytesArguments.locale === undefined
            ? {}
            : { locale: formatBytesArguments.locale }),
        ...(formatBytesArguments.maximumFractionDigits === undefined
            ? {}
            : {
                  maximumFractionDigits:
                      formatBytesArguments.maximumFractionDigits,
              }),
    });
}

/**
 * Localized byte or bit size. `value` is bytes when `bits` is false and bits
 * when `bits` is true. A missing `Intl` unit falls back to the English symbol.
 */
function formatByteSize({
    value,
    locale,
    standard,
    bits,
    signed,
    maximumFractionDigits,
}: {
    value: number;
    locale?: string | readonly string[];
    standard: ByteStandardType;
    bits: boolean;
    signed: boolean;
    maximumFractionDigits?: number;
}): string | undefined {
    if (!Number.isFinite(value)) return undefined;

    const base = standard === "IEC" ? 1024 : 1000;
    let scaled = Math.abs(value);
    let index = 0;
    while (
        index < internationalSystemSymbols.length - 1 &&
        (scaled >= base ||
            roundsUpToBase({
                scaled,
                base,
                maximumFractionDigits: maximumFractionDigits ?? 2,
            }))
    ) {
        scaled /= base;
        index += 1;
    }

    const signedScaled = value < 0 ? -scaled : scaled;
    const unitNames: readonly string[] = bits
        ? internationalSystemBitNames
        : standard === "IEC"
          ? binaryPrefixNames
          : internationalSystemNames;
    const symbols: readonly string[] = bits
        ? standard === "IEC"
            ? binaryPrefixBitSymbols
            : internationalSystemBitSymbols
        : standard === "IEC"
          ? binaryPrefixSymbols
          : internationalSystemSymbols;
    const [unitName = ""] = unitNames.slice(index);
    const [symbol = ""] = symbols.slice(index);
    const useInternationalUnit = !(bits && standard === "IEC");
    if (useInternationalUnit) {
        const localized = tryUnitFormat({
            value: signedScaled,
            unit: unitName,
            signed,
            ...(locale === undefined ? {} : { locale }),
            ...(maximumFractionDigits === undefined
                ? {}
                : { maximumFractionDigits }),
        });
        if (localized !== undefined) return localized;
    }

    const numberText = formatNumberText({
        value: Math.abs(signedScaled),
        request: {
            maximumFractionDigits: maximumFractionDigits ?? 2,
            useGrouping: true,
            ...(locale === undefined ? {} : { locale }),
        },
        functionName: "formatBytes",
    });
    const sign = value < 0 ? "-" : signed && value > 0 ? "+" : "";
    return `${sign}${numberText} ${symbol}`;
}

/**
 * Whether `scaled` prints as `base` or more at the requested precision.
 *
 * `999.999` with two fraction digits prints as `1,000`, which belongs to the
 * next unit. The check uses the same `Intl` rounding as the final text. An
 * option `Intl` would reject is left for the formatter to report.
 */
function roundsUpToBase({
    scaled,
    base,
    maximumFractionDigits,
}: {
    scaled: number;
    base: number;
    maximumFractionDigits: number;
}): boolean {
    if (
        !Number.isInteger(maximumFractionDigits) ||
        maximumFractionDigits < 0 ||
        maximumFractionDigits > 100
    ) {
        return false;
    }

    const printed = getNumberFormatter({
        locale: "en-US",
        options: { maximumFractionDigits, useGrouping: false },
    }).format(scaled);

    return Number(printed) >= base;
}

function tryUnitFormat({
    value,
    locale,
    unit,
    signed,
    maximumFractionDigits,
}: {
    value: number;
    locale?: string | readonly string[];
    unit: string;
    signed: boolean;
    maximumFractionDigits?: number;
}): string | undefined {
    try {
        const formatter = getNumberFormatter({
            locale,
            options: {
                style: "unit",
                unit,
                unitDisplay: "short",
                maximumFractionDigits: maximumFractionDigits ?? 2,
                signDisplay: signed ? "exceptZero" : "auto",
            },
        });

        return formatter.format(value);
    } catch {
        return undefined;
    }
}
