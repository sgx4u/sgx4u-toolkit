import { emptyValueNames } from "../constants/object-options.constants.js";
import type { EmptyValueType } from "../types/object-config.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { formatAllowedList } from "../utils/describe-received.util.js";

import {
    createDictionary,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { RemoveEmptyValuesArgumentsType } from "./remove-empty-values.type.js";

const removeEmptyFields = ["object", "emptyValues", "deep"] as const;

type RemoveStateType = {
    kinds: ReadonlySet<EmptyValueType>;
    deep: boolean;
};

/**
 * Copies a plain object or array without the selected empty values.
 *
 * Children are cleaned first when `deep` is true. A nested object or array is
 * dropped only when it is empty after that cleaning and `emptyObject` or
 * `emptyArray` is listed. Empty array elements are removed and later elements
 * shift. `nan` matches `Number.NaN` and does not match `0` or any other
 * number. Dangerous keys are skipped. A repeated reference stays shared, and
 * a cycle points at the new container. The input is not mutated. `null` and
 * primitives return `undefined`.
 *
 * @throws {@link RangeError} When `emptyValues` is not an array of known names.
 */
export function removeEmptyValues(
    removeEmptyValuesArguments: RemoveEmptyValuesArgumentsType,
): unknown {
    if (
        !readParameterRecord({
            value: removeEmptyValuesArguments,
            requiredKey: "object",
            allowedKeys: removeEmptyFields,
        })
    )
        return undefined;
    const state = resolveRemoveState(removeEmptyValuesArguments);
    if (
        !isPlainObjectValue(removeEmptyValuesArguments.object) &&
        !Array.isArray(removeEmptyValuesArguments.object)
    ) {
        return undefined;
    }

    return cleanContainer({
        source: removeEmptyValuesArguments.object,
        state,
        clones: new WeakMap(),
    });
}

/**
 * Reads removal options from a recognized parameter object.
 *
 * @throws {@link RangeError} When `emptyValues` is not an array of known names.
 */
function resolveRemoveState(
    removeEmptyValuesArguments: Record<string, unknown>,
): RemoveStateType {
    return {
        deep: removeEmptyValuesArguments.deep !== false,
        kinds: new Set(readEmptyValues(removeEmptyValuesArguments.emptyValues)),
    };
}

/**
 * Reads `emptyValues`.
 *
 * @returns The selected kinds. An omitted option is `["undefined"]`.
 * @throws {@link RangeError} When `value` is present and is not an array of known names.
 */
function readEmptyValues(value: unknown): readonly EmptyValueType[] {
    if (value === undefined) return ["undefined"];
    if (!Array.isArray(value)) {
        throw new RangeError(
            formatExpectedError(
                "removeEmptyValues",
                "emptyValues",
                `an array of ${formatAllowedList(emptyValueNames)}`,
                value,
            ),
        );
    }

    const selected: EmptyValueType[] = [];
    for (let index = 0; index < value.length; index += 1) {
        selected.push(readEmptyValue(value[index], index));
    }

    return selected;
}

/**
 * Reads one empty-value name.
 *
 * @throws {@link RangeError} When `value` is not a known name.
 */
function readEmptyValue(value: unknown, index: number): EmptyValueType {
    if (typeof value === "string" && isEmptyValueName(value)) return value;

    throw new RangeError(
        formatExpectedError(
            "removeEmptyValues",
            `emptyValues[${index}]`,
            formatAllowedList(emptyValueNames),
            value,
        ),
    );
}

/**
 * Whether `value` is one of {@link emptyValueNames}.
 *
 * @returns `true` when `value` names an empty kind.
 */
function isEmptyValueName(value: string): value is EmptyValueType {
    return emptyValueNames.some((name) => name === value);
}

/**
 * Cleans one plain object or array.
 *
 * @param clones - Containers already cleaned during this call.
 */
function cleanContainer({
    source,
    state,
    clones,
}: {
    source: object;
    state: RemoveStateType;
    clones: WeakMap<object, object>;
}): object {
    const cached = clones.get(source);
    if (cached !== undefined) return cached;
    if (Array.isArray(source)) return cleanArray({ source, state, clones });

    return cleanObject({
        source: source as Record<string, unknown>,
        state,
        clones,
    });
}

/**
 * Copies an array without empty elements.
 *
 * @param clones - Containers already cleaned during this call.
 * @returns A dense array. Kept holes are removed when `undefined` is empty.
 */
function cleanArray({
    source,
    state,
    clones,
}: {
    source: readonly unknown[];
    state: RemoveStateType;
    clones: WeakMap<object, object>;
}): unknown[] {
    const copy: unknown[] = [];
    clones.set(source, copy);
    for (let index = 0; index < source.length; index += 1) {
        const item = Object.hasOwn(source, index) ? source[index] : undefined;
        const cleaned = cleanChild({ value: item, state, clones });
        if (!isEmptyItem({ value: cleaned, kinds: state.kinds })) {
            copy.push(cleaned);
        }
    }

    return copy;
}

/**
 * Copies a plain object without empty properties.
 *
 * @param clones - Containers already cleaned during this call.
 * @returns A new dictionary. A null-prototype source stays null-prototype.
 */
function cleanObject({
    source,
    state,
    clones,
}: {
    source: Record<string, unknown>;
    state: RemoveStateType;
    clones: WeakMap<object, object>;
}): Record<string, unknown> {
    const result = createDictionary(source);
    clones.set(source, result);

    for (const key of Object.keys(source)) {
        const cleaned = cleanChild({ value: source[key], state, clones });
        if (isEmptyItem({ value: cleaned, kinds: state.kinds })) {
            continue;
        }

        writeOwnProperty({
            functionName: "removeEmptyValues",
            target: result,
            key,
            value: cleaned,
            prototypeKeys: "skip",
        });
    }

    return result;
}

/**
 * Cleans `value` when deep cleaning is enabled and `value` is a container.
 *
 * @param clones - Containers already cleaned during this call.
 */
function cleanChild({
    value,
    state,
    clones,
}: {
    value: unknown;
    state: RemoveStateType;
    clones: WeakMap<object, object>;
}): unknown {
    if (!state.deep) return value;
    if (isPlainObjectValue(value) || Array.isArray(value)) {
        return cleanContainer({ source: value, state, clones });
    }

    return value;
}

/**
 * Whether `value` should be dropped.
 *
 * @param kinds - The selected empty kinds.
 * @returns `true` when `value` matches one of `kinds`.
 */
function isEmptyItem({
    value,
    kinds,
}: {
    value: unknown;
    kinds: ReadonlySet<EmptyValueType>;
}): boolean {
    if (kinds.has("undefined") && value === undefined) return true;
    if (kinds.has("null") && value === null) return true;
    if (kinds.has("emptyString") && value === "") return true;
    if (kinds.has("nan") && typeof value === "number" && Number.isNaN(value)) {
        return true;
    }

    if (kinds.has("emptyArray") && Array.isArray(value) && value.length === 0) {
        return true;
    }

    return (
        kinds.has("emptyObject") &&
        isPlainObjectValue(value) &&
        Object.keys(value).length === 0
    );
}
