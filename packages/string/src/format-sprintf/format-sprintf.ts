import { describeReceived } from "../utils/describe-received.util.js";
import { isOptionsRecord } from "../utils/assertions.util.js";
import type { FormatSprintfOptionsType } from "./format-sprintf.type.js";

const valueSpecifiers: ReadonlySet<string> = new Set(["s", "d", "i", "f", "j"]);

/** One specifier read from a template. */
type ParsedSpecifierType = {
    /** `"percent"` for `%%`. `"value"` for a conversion. */
    kind: "percent" | "value";
    /** The conversion letter. Absent for `%%`. */
    specifier?: string;
    /** Zero-based argument index for a numbered specifier such as `%1$s`. */
    argumentIndex?: number;
    /** Index just after the specifier. */
    end: number;
};

/**
 * Formats a template with a small, safe `sprintf` subset.
 *
 * `%%` writes `%`. `%s` uses `String`. `%d` and `%i` write an integer
 * truncated toward zero. `%f` writes `Number`. `%j` writes
 * `JSON.stringify`, or the word `undefined` when that returns `undefined`.
 * `%1$s` selects the first argument. Numbered specifiers do not move the
 * cursor used by unnumbered ones. Nothing in the template is evaluated.
 * The `values` array is not changed.
 *
 * @throws {@link TypeError} When `values` is not an array. `JSON.stringify` and `Number` may also throw for values they cannot convert.
 * @throws {@link RangeError} When a specifier is unknown or its argument is missing.
 */
export function formatSprintf(
    options: FormatSprintfOptionsType,
): string | undefined {
    if (!isOptionsRecord(options)) {
        throw new TypeError(
            `values must be an array. Received ${describeReceived(options)}.`,
        );
    }

    if (!Array.isArray(options.values)) {
        throw new TypeError(
            `values must be an array. Received ${describeReceived(options.values)}.`,
        );
    }

    if (typeof options.template !== "string") return undefined;

    return formatTemplate({
        template: options.template,
        values: options.values,
    });
}

/**
 * @param values - It is not changed.
 * @returns The formatted text.
 */
function formatTemplate({
    template,
    values,
}: {
    template: string;
    values: readonly unknown[];
}): string {
    let result = "";
    let index = 0;
    let nextArgument = 0;
    while (index < template.length) {
        if (template[index] !== "%") {
            result += template.charAt(index);
            index += 1;
            continue;
        }

        const parsed = readSpecifier({ template, start: index });
        if (parsed === undefined) {
            throw new RangeError(
                `template has an unknown specifier ${JSON.stringify(template.slice(index))}.`,
            );
        }

        if (parsed.kind === "percent") {
            result += "%";
            index = parsed.end;
            continue;
        }

        const argumentIndex = parsed.argumentIndex ?? nextArgument;
        if (parsed.argumentIndex === undefined) {
            nextArgument += 1;
        }

        if (argumentIndex < 0 || argumentIndex >= values.length) {
            throw new RangeError(
                `template is missing an argument for ${JSON.stringify(template.slice(index, parsed.end))}.`,
            );
        }
        result += formatArgument({
            specifier: parsed.specifier as string,
            argument: values[argumentIndex],
        });
        index = parsed.end;
    }

    return result;
}

/** @returns The specifier, or `undefined` when the text is not in the safe subset. */
function readSpecifier({
    template,
    start,
}: {
    template: string;
    start: number;
}): ParsedSpecifierType | undefined {
    let index = start + 1;
    if (template[index] === "%") return { kind: "percent", end: index + 1 };

    let argumentIndex: number | undefined;
    if (isDigit(template.charAt(index))) {
        const numberStart = index;
        while (isDigit(template.charAt(index))) {
            index += 1;
        }

        if (template[index] !== "$") return undefined;

        const number = Number(template.slice(numberStart, index));
        if (!Number.isSafeInteger(number) || number < 1) return undefined;

        argumentIndex = number - 1;
        index += 1;
    }

    const specifier = template.charAt(index);
    if (!valueSpecifiers.has(specifier)) return undefined;

    return {
        kind: "value",
        specifier,
        ...(argumentIndex === undefined ? {} : { argumentIndex }),
        end: index + 1,
    };
}

/** @returns `true` for ASCII `0` through `9`. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}

/**
 * @param specifier - `s`, `d`, `i`, `f`, or `j`.
 * @param argument - It is not changed.
 * @returns The text for that specifier.
 */
function formatArgument({
    specifier,
    argument,
}: {
    specifier: string;
    argument: unknown;
}): string {
    if (specifier === "s") return String(argument);
    if (specifier === "d" || specifier === "i") {
        return String(Math.trunc(Number(argument)));
    }

    if (specifier === "f") return String(Number(argument));

    const json = JSON.stringify(argument);
    return json === undefined ? "undefined" : json;
}
