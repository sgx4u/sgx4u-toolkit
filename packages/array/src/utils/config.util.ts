import type { ArrayConfigType } from "../types/config.type.js";
import type { EqualsType } from "../types/equals.type.js";
import { assertChoice, typeError } from "./errors.util.js";
import { assertConcurrency } from "./number.util.js";
import {
    assertLocale,
    sortNullPlacements,
    sortSensitivities,
} from "./locale.util.js";

/**
 * Config stored on an instance after validation.
 *
 * Fields the caller omitted stay absent, so per-call values and the built-in
 * defaults still apply.
 */
export type ResolvedArrayConfigType = {
    readonly equals?: EqualsType<unknown>;
    readonly locale?: string | readonly string[];
    readonly numeric?: boolean;
    readonly sensitivity?: "base" | "accent" | "case" | "variant";
    readonly nulls?: "first" | "last";
    readonly random?: () => number;
    readonly concurrency?: number;
};

/**
 * Validates `config` once and returns a frozen copy.
 *
 * `undefined` is an empty config. Unused fields are still validated so a
 * typo fails at creation on every factory.
 *
 * @throws {@link TypeError} When `config` is not an object, or a field has the wrong type.
 * @throws {@link RangeError} When a field is the right type but not usable.
 */
export function resolveArrayConfig(
    config: ArrayConfigType | undefined,
): ResolvedArrayConfigType {
    if (config === undefined) return Object.freeze({});
    if (
        config === null ||
        typeof config !== "object" ||
        Array.isArray(config)
    ) {
        throw typeError({
            name: "config",
            requirement: "an object",
            received: config,
        });
    }

    const equals = readEquals(config.equals);
    const locale = readLocale(config.locale);
    const numeric = readBoolean({ name: "numeric", value: config.numeric });
    assertChoice({
        name: "sensitivity",
        value: config.sensitivity,
        choices: sortSensitivities,
    });
    assertChoice({
        name: "nulls",
        value: config.nulls,
        choices: sortNullPlacements,
    });
    const random = readRandom(config.random);
    const concurrency = assertConcurrency({
        name: "concurrency",
        value: config.concurrency,
    });

    const resolved: {
        equals?: EqualsType<unknown>;
        locale?: string | readonly string[];
        numeric?: boolean;
        sensitivity?: "base" | "accent" | "case" | "variant";
        nulls?: "first" | "last";
        random?: () => number;
        concurrency?: number;
    } = {};
    if (equals !== undefined) {
        resolved.equals = equals;
    }

    if (locale !== undefined) {
        resolved.locale = locale;
    }

    if (numeric !== undefined) {
        resolved.numeric = numeric;
    }

    if (config.sensitivity !== undefined) {
        resolved.sensitivity = config.sensitivity;
    }

    if (config.nulls !== undefined) {
        resolved.nulls = config.nulls;
    }

    if (random !== undefined) {
        resolved.random = random;
    }

    if (concurrency !== undefined) {
        resolved.concurrency = concurrency;
    }

    return Object.freeze(resolved);
}

/**
 * @returns The comparer, or `undefined` when it was omitted.
 */
function readEquals(equals: unknown): EqualsType<unknown> | undefined {
    if (equals === undefined) return undefined;
    if (typeof equals !== "function") {
        throw typeError({
            name: "equals",
            requirement: "a function",
            received: equals,
        });
    }

    return equals as EqualsType<unknown>;
}

/**
 * @returns A string, a frozen copy of a tag list, or `undefined`.
 */
function readLocale(locale: unknown): string | readonly string[] | undefined {
    if (locale === undefined) return undefined;

    assertLocale(locale as string | readonly string[]);
    if (typeof locale === "string") return locale;

    return Object.freeze([...(locale as readonly string[])]);
}

/**
 * @returns The boolean, or `undefined` when it was omitted.
 */
function readBoolean({
    name,
    value,
}: {
    name: string;
    value: unknown;
}): boolean | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== "boolean") {
        throw typeError({ name, requirement: "a boolean", received: value });
    }

    return value;
}

/**
 * @returns The function, or `undefined` when it was omitted.
 */
function readRandom(random: unknown): (() => number) | undefined {
    if (random === undefined) return undefined;
    if (typeof random !== "function") {
        throw typeError({
            name: "random",
            requirement: "a function",
            received: random,
        });
    }

    return random as () => number;
}

/**
 * Copies config fields onto a callArguments object when the call omitted them.
 *
 * A call property that is present, including an explicit `undefined`, is
 * left alone. The implementation then treats `undefined` as the built-in
 * default rather than the instance default.
 */
export function assignConfigDefaults({
    callArguments,
    config,
    fields,
}: {
    callArguments: Record<string, unknown>;
    config: ResolvedArrayConfigType;
    fields: readonly (keyof ResolvedArrayConfigType)[];
}): void {
    for (const field of fields) {
        if (callArguments[field] === undefined && config[field] !== undefined) {
            callArguments[field] = config[field];
        }
    }
}
