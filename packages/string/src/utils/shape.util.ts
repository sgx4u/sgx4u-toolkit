import { formatExpectedError } from "@sgx4u/internal";
import type { StringUnitType } from "../types/string-unit.type.js";
import type { TruncationLocationType } from "../types/string-unit.type.js";
import {
    readEnum,
    readInteger,
    readOptionalString,
} from "./assertions.util.js";
import { measureDisplayWidth } from "./display-width.util.js";
import { readOptionsCall } from "./read-call.util.js";
import { readUnit, splitIntoUnits } from "./units.util.js";

/**
 * Pads `value` out to `maximumLength` units.
 *
 * @param align - Where the original text sits.
 * @returns `value` when it is already long enough, otherwise the padded string.
 */
export function padToLength({
    value,
    maximumLength,
    padString,
    align,
    unit,
    functionName,
}: {
    value: string;
    maximumLength: number;
    padString: string;
    align: "start" | "end" | "center";
    unit: StringUnitType;
    functionName: string;
}): string {
    const length = splitIntoUnits({ value, unit }).length;
    if (length >= maximumLength) return value;

    const deficit = maximumLength - length;
    if (align === "end") {
        return (
            value + repeatPad({ padString, count: deficit, unit, functionName })
        );
    }

    if (align === "start") {
        return (
            repeatPad({ padString, count: deficit, unit, functionName }) + value
        );
    }

    const startCount = Math.floor(deficit / 2);
    const padding = splitIntoUnits({
        value: repeatPad({ padString, count: deficit, unit, functionName }),
        unit,
    });
    return (
        padding.slice(0, startCount).join("") +
        value +
        padding.slice(startCount).join("")
    );
}

/**
 * Reads the shared pad options.
 *
 * @param alignFallback - Used when `align` is omitted. Pass `undefined` when the function has no align option.
 * @returns The checked options and the string, or `undefined` when `value` is not a string.
 */
export function readPadCall({
    options,
    alignFallback,
    functionName,
}: {
    options: unknown;
    alignFallback: "start" | "end" | "center" | undefined;
    functionName: string;
}):
    | {
          value: string;
          maximumLength: number;
          padString: string;
          align: "start" | "end" | "center";
          unit: StringUnitType;
      }
    | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            maximumLength: readInteger({
                name: "maximumLength",
                value: record.maximumLength,
                minimum: 0,
                maximum: undefined,
                functionName,
            }),
            padString:
                readOptionalString({
                    name: "padString",
                    value: record.padString,
                    functionName,
                }) ?? " ",
            align:
                alignFallback === undefined
                    ? "start"
                    : readEnum({
                          name: "align",
                          value: record.align,
                          allowed: ["start", "end", "center"] as const,
                          fallback: alignFallback,
                          functionName,
                      }),
            unit: readUnit({ value: record.unit, functionName }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return { value: resolved.record.value, ...resolved.options };
}

/**
 * Truncates unit arrays without cutting a unit.
 *
 * @param omission - The omission text, already split into the same unit.
 * @param location - Which side keeps the original text.
 */
export function truncateUnits({
    units,
    maximumLength,
    omission,
    location,
}: {
    units: readonly string[];
    maximumLength: number;
    omission: readonly string[];
    location: TruncationLocationType;
}): string {
    if (units.length <= maximumLength) return units.join("");
    if (omission.length >= maximumLength) {
        return omission.slice(0, maximumLength).join("");
    }

    const contentLength = maximumLength - omission.length;
    if (location === "start") {
        return (
            omission.join("") +
            units.slice(units.length - contentLength).join("")
        );
    }

    if (location === "middle") {
        const headLength = Math.ceil(contentLength / 2);
        const tailLength = contentLength - headLength;
        return (
            units.slice(0, headLength).join("") +
            omission.join("") +
            units.slice(units.length - tailLength).join("")
        );
    }

    return units.slice(0, contentLength).join("") + omission.join("");
}

const locations = ["end", "start", "middle"] as const;

/**
 * Trims a truncated prefix back to the last separator.
 *
 * @param text - The kept prefix, without the omission.
 */
export function trimToSeparator({
    text,
    separator,
}: {
    text: string;
    separator: string | RegExp;
}): string {
    if (typeof separator === "string") {
        const index = text.lastIndexOf(separator);
        return index === -1 ? text : text.slice(0, index);
    }

    const flags = separator.flags.includes("g")
        ? separator.flags
        : `${separator.flags}g`;
    const expression = new RegExp(separator.source, flags);
    let lastIndex = -1;
    for (const match of text.matchAll(expression)) {
        lastIndex = match.index;
    }

    return lastIndex === -1 ? text : text.slice(0, lastIndex);
}

export function truncateByWidth({
    value,
    maximumWidth,
    omission,
    location,
}: {
    value: string;
    maximumWidth: number;
    omission: string;
    location: TruncationLocationType;
}): string {
    if (
        measureDisplayWidth({ value, countAnsiEscapeCodes: false }) <=
        maximumWidth
    )
        return value;
    const omissionWidth = measureDisplayWidth({
        value: omission,
        countAnsiEscapeCodes: false,
    });
    if (omissionWidth >= maximumWidth) {
        return graphemesThatFit({
            graphemes: splitIntoUnits({ value: omission, unit: "grapheme" }),
            budget: maximumWidth,
        }).join("");
    }

    const budget = maximumWidth - omissionWidth;
    const graphemes = splitIntoUnits({ value, unit: "grapheme" });
    if (location === "start") {
        const tail = graphemesThatFit({
            graphemes: [...graphemes].reverse(),
            budget,
        })
            .reverse()
            .join("");

        return omission + tail;
    }

    if (location === "middle") {
        const headBudget = Math.ceil(budget / 2);
        const head = graphemesThatFit({ graphemes, budget: headBudget });
        const tailBudget =
            budget -
            measureDisplayWidth({
                value: head.join(""),
                countAnsiEscapeCodes: false,
            });
        const tail = graphemesThatFit({
            graphemes: [...graphemes].reverse(),
            budget: tailBudget,
        })
            .reverse()
            .join("");

        return head.join("") + omission + tail;
    }

    return graphemesThatFit({ graphemes, budget }).join("") + omission;
}

/**
 * Repeats `padString` until it covers `count` units, then slices it.
 *
 * @param padString - An empty string throws.
 * @param count - How many units to produce.
 * @throws {@link RangeError} When `padString` is empty.
 */
export function repeatPad({
    padString,
    count,
    unit,
    functionName,
}: {
    padString: string;
    count: number;
    unit: StringUnitType;
    functionName: string;
}): string {
    if (padString.length === 0) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "padString",
                "a non-empty string",
                padString,
            ),
        );
    }

    const padUnits = splitIntoUnits({ value: padString, unit });
    const produced: string[] = [];
    while (produced.length < count) {
        produced.push(...padUnits);
    }

    return produced.slice(0, count).join("");
}

/**
 * Truncates by display columns.
 *
 * @param location - Which side keeps the original text.
 */
/**
 * Takes graphemes from `graphemes` while the display width stays within `budget`.
 *
 * @param graphemes - Graphemes in the order they should be considered.
 */
function graphemesThatFit({
    graphemes,
    budget,
}: {
    graphemes: readonly string[];
    budget: number;
}): string[] {
    const fitting: string[] = [];
    for (const grapheme of graphemes) {
        const next = [...fitting, grapheme].join("");
        if (
            measureDisplayWidth({ value: next, countAnsiEscapeCodes: false }) >
            budget
        ) {
            break;
        }

        fitting.push(grapheme);
    }

    return fitting;
}

export { locations };
