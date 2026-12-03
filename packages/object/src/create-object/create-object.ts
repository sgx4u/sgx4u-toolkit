import { applyObjectPatch } from "../apply-object-patch/apply-object-patch.js";
import { applyPathUpdates } from "../apply-path-updates/apply-path-updates.js";
import { assign } from "../assign/assign.js";
import { clone } from "../clone/clone.js";
import { cloneDeep } from "../clone-deep/clone-deep.js";
import {
    cloneContinue,
    cloneDeepWith,
} from "../clone-deep-with/clone-deep-with.js";
import { convertKeys } from "../convert-keys/convert-keys.js";
import { createEmptyObject } from "../create-empty-object/create-empty-object.js";
import { defaults } from "../defaults/defaults.js";
import { defaultsDeep } from "../defaults-deep/defaults-deep.js";
import { diffObjects } from "../diff-objects/diff-objects.js";
import { evolve } from "../evolve/evolve.js";
import { findKey } from "../find-key/find-key.js";
import { findLastKey } from "../find-last-key/find-last-key.js";
import { findPath } from "../find-path/find-path.js";
import { findValue } from "../find-value/find-value.js";
import { flattenObject } from "../flatten-object/flatten-object.js";
import { formatObjectPath } from "../format-object-path/format-object-path.js";
import { freezeDeep } from "../freeze-deep/freeze-deep.js";
import { fromMap } from "../from-map/from-map.js";
import { fromObjectEntries } from "../from-object-entries/from-object-entries.js";
import { getObjectEntries } from "../get-object-entries/get-object-entries.js";
import { getObjectKeys } from "../get-object-keys/get-object-keys.js";
import { getObjectSize } from "../get-object-size/get-object-size.js";
import { getObjectValues } from "../get-object-values/get-object-values.js";
import { getPath } from "../get-path/get-path.js";
import { getPaths } from "../get-paths/get-paths.js";
import { hasCircularReference } from "../has-circular-reference/has-circular-reference.js";
import { hasKey } from "../has-key/has-key.js";
import { hasOwnKey } from "../has-own-key/has-own-key.js";
import { hasPath } from "../has-path/has-path.js";
import { invert } from "../invert/invert.js";
import { invertBy } from "../invert-by/invert-by.js";
import { isDeepFrozen } from "../is-deep-frozen/is-deep-frozen.js";
import { isEmptyObject } from "../is-empty-object/is-empty-object.js";
import { isEqual } from "../is-equal/is-equal.js";
import { isEqualWith } from "../is-equal-with/is-equal-with.js";
import { isFrozenObject } from "../is-frozen-object/is-frozen-object.js";
import { isJSONArray } from "../is-json-array/is-json-array.js";
import { isJSONObject } from "../is-json-object/is-json-object.js";
import { isJSONValue } from "../is-json-value/is-json-value.js";
import { isMap } from "../is-map/is-map.js";
import { isMatch } from "../is-match/is-match.js";
import { isMatchWith } from "../is-match-with/is-match-with.js";
import { isNullPrototypeObject } from "../is-null-prototype-object/is-null-prototype-object.js";
import { isObjectLike } from "../is-object-like/is-object-like.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { isSet } from "../is-set/is-set.js";
import { isShallowEqual } from "../is-shallow-equal/is-shallow-equal.js";
import { isValidJSON } from "../is-valid-json/is-valid-json.js";
import { isWeakMap } from "../is-weak-map/is-weak-map.js";
import { isWeakSet } from "../is-weak-set/is-weak-set.js";
import { listCircularPaths } from "../list-circular-paths/list-circular-paths.js";
import { mapEntries, mapSkip } from "../map-entries/map-entries.js";
import { mapKeys } from "../map-keys/map-keys.js";
import { mapValues } from "../map-values/map-values.js";
import { maskValues } from "../mask-values/mask-values.js";
import { mergeDeep } from "../merge-deep/merge-deep.js";
import { omit } from "../omit/omit.js";
import { omitBy } from "../omit-by/omit-by.js";
import { omitPaths } from "../omit-paths/omit-paths.js";
import { parseJSON } from "../parse-json/parse-json.js";
import { parseObjectPath } from "../parse-object-path/parse-object-path.js";
import { pick } from "../pick/pick.js";
import { pickBy } from "../pick-by/pick-by.js";
import { pickPaths } from "../pick-paths/pick-paths.js";
import { preventExtensionsDeep } from "../prevent-extensions-deep/prevent-extensions-deep.js";
import { removeEmptyValues } from "../remove-empty-values/remove-empty-values.js";
import { renameKeys } from "../rename-keys/rename-keys.js";
import { revertObjectPatch } from "../revert-object-patch/revert-object-patch.js";
import { sanitizeObject } from "../sanitize-object/sanitize-object.js";
import { sealDeep } from "../seal-deep/seal-deep.js";
import { setPath } from "../set-path/set-path.js";
import { sortKeys } from "../sort-keys/sort-keys.js";
import { splitObject } from "../split-object/split-object.js";
import { stringifyJSON } from "../stringify-json/stringify-json.js";
import { toMap } from "../to-map/to-map.js";
import { transformObject } from "../transform-object/transform-object.js";
import { unflattenObject } from "../unflatten-object/unflatten-object.js";
import { unsetPath } from "../unset-path/unset-path.js";
import { updatePath } from "../update-path/update-path.js";
import { walkObject } from "../walk-object/walk-object.js";
import { zipObject } from "../zip-object/zip-object.js";
import {
    arrayMergeValues,
    circularValues,
    emptyValueNames,
    keyCaseValues,
    pathStyleValues,
    prototypeKeyValues,
    prototypePolicyValues,
} from "../constants/object-options.constants.js";
import type {
    ArrayMergeType,
    CircularPolicyType,
    EmptyValueType,
    KeyCaseType,
    ObjectConfigType,
    PrototypeKeysType,
    PrototypePolicyType,
} from "../types/object-config.type.js";
import type { PathStyleType } from "../types/path.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";

import { readParameterRecord } from "../utils/parameter-record.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { ObjectInstanceType } from "./create-object.type.js";

/**
 * Builds a frozen object API with `config` bound in.
 *
 * Per-call fields replace the config. Fields the config omits keep each
 * function's own default, so `flattenObject` stays on `circular: "skip"`
 * until the config sets `circular`. `stringifyJSON` ignores `circular:
 * "preserve"` because that function only accepts `"throw"`, `"skip"`, and
 * `"replace"`. There is no module-level state. Two instances do not affect
 * each other or the standalone functions.
 *
 * @param config - Defaults for the bound functions. Omitted means each function's own default.
 * @throws {@link TypeError} When `config` is present and is not a plain object.
 * @throws {@link RangeError} When a known field has an unknown value, including an empty `pathDelimiter`.
 */
export function createObject(config?: ObjectConfigType): ObjectInstanceType {
    const bound = readBoundConfig(config);
    const pathDefaults = pickDefined({
        pathDelimiter: bound.pathDelimiter,
        pathStyle: bound.pathStyle,
        prototypeKeys: bound.prototypeKeys,
    });
    const mergeDefaults = pickDefined({
        arrayMerge: bound.arrayMerge,
        circular: bound.circular,
        prototypeKeys: bound.prototypeKeys,
    });
    const symbolDefaults = pickDefined({
        includeNonEnumerable: bound.includeNonEnumerable,
        includeSymbols: bound.includeSymbols,
    });

    const instance: ObjectInstanceType = {
        applyObjectPatch: bindDefaults({
            implementation: applyObjectPatch,
            defaults: {},
        }),
        applyPathUpdates: bindDefaults({
            implementation: applyPathUpdates,
            defaults: pathDefaults,
        }),
        assign: bindDefaults({ implementation: assign, defaults: {} }),
        clone,
        cloneContinue,
        cloneDeep: (value: unknown): unknown =>
            bindValueForm({
                implementation: cloneDeep,
                value,
                requiredKey: "value",
                allowedKeys: [
                    "value",
                    "circular",
                    "prototypes",
                    "prototypeKeys",
                ],
                defaults: pickDefined({
                    circular: bound.circular,
                    prototypeKeys: bound.prototypeKeys,
                    prototypes: bound.prototypes,
                }),
            }),
        cloneDeepWith: bindDefaults({
            implementation: cloneDeepWith,
            defaults: pickDefined({
                circular: bound.circular,
                prototypes: bound.prototypes,
            }),
        }),
        convertKeys: bindDefaults({
            implementation: convertKeys,
            defaults: {
                ...pickDefined({
                    pathStyle: bound.pathStyle,
                    preserveConsecutiveUppercase:
                        bound.preserveConsecutiveUppercase,
                }),
                ...(bound.keyCase === undefined ? {} : { case: bound.keyCase }),
            },
        }),
        createEmptyObject,
        createObject: (next?: ObjectConfigType): ObjectInstanceType =>
            createObject(mergeConfig({ config, next })),
        defaults: bindDefaults({ implementation: defaults, defaults: {} }),
        defaultsDeep: bindDefaults({
            implementation: defaultsDeep,
            defaults: pickDefined({
                arrayMerge: bound.arrayMerge,
                prototypeKeys: bound.prototypeKeys,
            }),
        }),
        diffObjects: bindDefaults({
            implementation: diffObjects,
            defaults: pickDefined({ includeSymbols: bound.includeSymbols }),
        }),
        evolve: bindDefaults({ implementation: evolve, defaults: {} }),
        findKey: bindDefaults({ implementation: findKey, defaults: {} }),
        findLastKey: bindDefaults({
            implementation: findLastKey,
            defaults: {},
        }),
        findPath: bindDefaults({
            implementation: findPath,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        findValue: bindDefaults({ implementation: findValue, defaults: {} }),
        flattenObject: bindDefaults({
            implementation: flattenObject,
            defaults: {
                ...pickDefined({
                    circular: bound.circular,
                    maxDepth: bound.maxDepth,
                }),
                ...(bound.pathDelimiter === undefined
                    ? {}
                    : { delimiter: bound.pathDelimiter }),
            },
        }),
        formatObjectPath: bindDefaults({
            implementation: formatObjectPath,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        freezeDeep: (value: unknown): unknown =>
            bindValueForm({
                implementation: freezeDeep,
                value,
                requiredKey: "value",
                allowedKeys: ["value", "circular"],
                defaults: pickDefined({
                    circular: bound.circular,
                }),
            }),
        fromMap,
        fromObjectEntries,
        getObjectEntries: ((value: unknown): unknown =>
            bindValueForm({
                implementation: getObjectEntries,
                value,
                requiredKey: "object",
                allowedKeys: [
                    "object",
                    "includeSymbols",
                    "includeNonEnumerable",
                ],
                defaults: symbolDefaults,
            })) as ObjectInstanceType["getObjectEntries"],
        getObjectKeys: ((value: unknown): unknown =>
            bindValueForm({
                implementation: getObjectKeys,
                value,
                requiredKey: "object",
                allowedKeys: [
                    "object",
                    "includeSymbols",
                    "includeNonEnumerable",
                ],
                defaults: symbolDefaults,
            })) as ObjectInstanceType["getObjectKeys"],
        getObjectSize: ((value: unknown): unknown =>
            bindValueForm({
                implementation: getObjectSize,
                value,
                requiredKey: "object",
                allowedKeys: ["object", "deep", "includeSymbols"],
                defaults: pickDefined({ includeSymbols: bound.includeSymbols }),
            })) as ObjectInstanceType["getObjectSize"],
        getObjectValues: ((value: unknown): unknown =>
            bindValueForm({
                implementation: getObjectValues,
                value,
                requiredKey: "object",
                allowedKeys: [
                    "object",
                    "includeSymbols",
                    "includeNonEnumerable",
                ],
                defaults: symbolDefaults,
            })) as ObjectInstanceType["getObjectValues"],
        getPath: bindDefaults({
            implementation: getPath,
            defaults: pathDefaults,
        }) as ObjectInstanceType["getPath"],
        getPaths: bindDefaults({
            implementation: getPaths,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        hasCircularReference,
        hasKey: bindDefaults({ implementation: hasKey, defaults: {} }),
        hasOwnKey: bindDefaults({ implementation: hasOwnKey, defaults: {} }),
        hasPath: bindDefaults({
            implementation: hasPath,
            defaults: pathDefaults,
        }),
        invert: ((value: unknown): unknown =>
            bindValueForm({
                implementation: invert as (value: unknown) => unknown,
                value,
                requiredKey: "object",
                allowedKeys: ["object", "duplicateValues"],
                defaults: {},
            })) as ObjectInstanceType["invert"],
        invertBy: bindDefaults({ implementation: invertBy, defaults: {} }),
        isDeepFrozen,
        isEmptyObject,
        isEqual: bindDefaults({
            implementation: isEqual,
            defaults: pickDefined({
                includeNonEnumerable: bound.includeNonEnumerable,
                includeSymbols: bound.includeSymbols,
            }),
        }),
        isEqualWith: bindDefaults({
            implementation: isEqualWith,
            defaults: pickDefined({ includeSymbols: bound.includeSymbols }),
        }),
        isFrozenObject,
        isJSONArray,
        isJSONObject,
        isJSONValue,
        isMap,
        isMatch: bindDefaults({ implementation: isMatch, defaults: {} }),
        isMatchWith: bindDefaults({
            implementation: isMatchWith,
            defaults: {},
        }),
        isNullPrototypeObject,
        isObjectLike,
        isPlainObject,
        isSet,
        isShallowEqual: bindDefaults({
            implementation: isShallowEqual,
            defaults: pickDefined({ includeSymbols: bound.includeSymbols }),
        }),
        isValidJSON,
        isWeakMap,
        isWeakSet,
        listCircularPaths: (value: unknown): string[] =>
            bindValueForm({
                implementation: listCircularPaths,
                value,
                requiredKey: "value",
                allowedKeys: ["value", "pathStyle", "pathDelimiter"],
                defaults: pickDefined({
                    pathDelimiter: bound.pathDelimiter,
                    pathStyle: bound.pathStyle,
                }),
            }) as string[],
        mapEntries: bindDefaults({ implementation: mapEntries, defaults: {} }),
        mapKeys: bindDefaults({ implementation: mapKeys, defaults: {} }),
        mapSkip,
        mapValues: bindDefaults({ implementation: mapValues, defaults: {} }),
        maskValues: bindDefaults({
            implementation: maskValues,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        mergeDeep: bindDefaults({
            implementation: mergeDeep,
            defaults: mergeDefaults,
        }),
        omit: bindDefaults({ implementation: omit, defaults: {} }),
        omitBy: bindDefaults({ implementation: omitBy, defaults: {} }),
        omitPaths: bindDefaults({
            implementation: omitPaths,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        parseJSON,
        parseObjectPath: (value: unknown): ReturnType<typeof parseObjectPath> =>
            bindValueForm({
                implementation: parseObjectPath as (value: unknown) => unknown,
                value,
                requiredKey: "path",
                allowedKeys: ["path", "pathStyle", "pathDelimiter"],
                defaults: pickDefined({
                    pathDelimiter: bound.pathDelimiter,
                    pathStyle: bound.pathStyle,
                }),
            }) as ReturnType<typeof parseObjectPath>,
        pick: bindDefaults({ implementation: pick, defaults: {} }),
        pickBy: bindDefaults({ implementation: pickBy, defaults: {} }),
        pickPaths: bindDefaults({
            implementation: pickPaths,
            defaults: pickDefined({
                pathDelimiter: bound.pathDelimiter,
                pathStyle: bound.pathStyle,
            }),
        }),
        preventExtensionsDeep: (value: unknown): unknown =>
            bindValueForm({
                implementation: preventExtensionsDeep,
                value,
                requiredKey: "value",
                allowedKeys: ["value", "circular"],
                defaults: pickDefined({ circular: bound.circular }),
            }),
        removeEmptyValues: bindDefaults({
            implementation: removeEmptyValues,
            defaults: pickDefined({ emptyValues: bound.emptyValues }),
        }),
        renameKeys: bindDefaults({ implementation: renameKeys, defaults: {} }),
        revertObjectPatch: bindDefaults({
            implementation: revertObjectPatch,
            defaults: {},
        }),
        sanitizeObject,
        sealDeep: (value: unknown): unknown =>
            bindValueForm({
                implementation: sealDeep,
                value,
                requiredKey: "value",
                allowedKeys: ["value", "circular"],
                defaults: pickDefined({
                    circular: bound.circular,
                }),
            }),
        setPath: bindDefaults({
            implementation: setPath,
            defaults: pathDefaults,
        }),
        sortKeys: bindDefaults({
            implementation: sortKeys,
            defaults: pickDefined({ locale: bound.locale }),
        }),
        splitObject: bindDefaults({
            implementation: splitObject,
            defaults: {},
        }),
        stringifyJSON: (value: unknown): string | undefined => {
            const circular =
                bound.circular === "throw" ||
                bound.circular === "skip" ||
                bound.circular === "replace"
                    ? bound.circular
                    : undefined;

            return bindValueForm({
                implementation: stringifyJSON,
                value,
                requiredKey: "value",
                allowedKeys: ["value", "space", "stable", "circular"],
                defaults: pickDefined({ circular }),
            }) as string | undefined;
        },
        toMap,
        transformObject: bindDefaults({
            implementation: transformObject,
            defaults: {},
        }) as ObjectInstanceType["transformObject"],
        unflattenObject: bindDefaults({
            implementation: unflattenObject,
            defaults: pickDefined({ prototypeKeys: bound.prototypeKeys }),
        }),
        unsetPath: bindDefaults({
            implementation: unsetPath,
            defaults: pathDefaults,
        }),
        updatePath: bindDefaults({
            implementation: updatePath,
            defaults: pathDefaults,
        }),
        walkObject: bindDefaults({
            implementation: walkObject,
            defaults: pickDefined({ maxDepth: bound.maxDepth }),
        }),
        zipObject: bindDefaults({ implementation: zipObject, defaults: {} }),
    };
    return Object.freeze(instance);
}

type BoundConfigType = {
    arrayMerge?: ArrayMergeType;
    circular?: CircularPolicyType;
    emptyValues?: readonly EmptyValueType[];
    includeNonEnumerable?: boolean;
    includeSymbols?: boolean;
    keyCase?: KeyCaseType;
    locale?: string | readonly string[];
    maxDepth?: number;
    pathDelimiter?: string;
    pathStyle?: PathStyleType;
    preserveConsecutiveUppercase?: boolean;
    prototypeKeys?: PrototypeKeysType;
    prototypes?: PrototypePolicyType;
};

/**
 * Validates `config` and keeps only the fields the caller set.
 *
 * @throws {@link TypeError} When `config` is present and is not a plain object.
 * @throws {@link RangeError} When a known field is invalid.
 */
function readBoundConfig(
    config: ObjectConfigType | undefined,
): BoundConfigType {
    if (config === undefined) return {};
    if (!isPlainObjectValue(config)) {
        throw new TypeError(
            formatExpectedError(
                "createObject",
                "config",
                "a plain object",
                config,
            ),
        );
    }

    const bound: BoundConfigType = {};
    if (Object.hasOwn(config, "pathStyle")) {
        bound.pathStyle = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "pathStyle" }),
            name: "config.pathStyle",
            allowed: pathStyleValues,
            fallback: "dot",
        });
    }

    if (Object.hasOwn(config, "pathDelimiter")) {
        bound.pathDelimiter = readPathDelimiter({
            functionName: "createObject",
            name: "config.pathDelimiter",
            value: readOwnProperty({ value: config, key: "pathDelimiter" }),
            fallback: ".",
        });
    }

    if (Object.hasOwn(config, "arrayMerge")) {
        bound.arrayMerge = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "arrayMerge" }),
            name: "config.arrayMerge",
            allowed: arrayMergeValues,
            fallback: "replace",
        });
    }

    if (Object.hasOwn(config, "prototypeKeys")) {
        bound.prototypeKeys = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "prototypeKeys" }),
            name: "config.prototypeKeys",
            allowed: prototypeKeyValues,
            fallback: "skip",
        });
    }

    if (Object.hasOwn(config, "circular")) {
        bound.circular = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "circular" }),
            name: "config.circular",
            allowed: circularValues,
            fallback: "preserve",
        });
    }

    if (Object.hasOwn(config, "keyCase")) {
        bound.keyCase = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "keyCase" }),
            name: "config.keyCase",
            allowed: keyCaseValues,
            fallback: "camelCase",
        });
    }

    if (Object.hasOwn(config, "includeSymbols")) {
        bound.includeSymbols = readBoolean({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "includeSymbols" }),
            name: "config.includeSymbols",
        });
    }

    if (Object.hasOwn(config, "includeNonEnumerable")) {
        bound.includeNonEnumerable = readBoolean({
            functionName: "createObject",
            value: readOwnProperty({
                value: config,
                key: "includeNonEnumerable",
            }),
            name: "config.includeNonEnumerable",
        });
    }

    if (Object.hasOwn(config, "emptyValues")) {
        bound.emptyValues = readEmptyValues(
            readOwnProperty({ value: config, key: "emptyValues" }),
        );
    }

    if (Object.hasOwn(config, "locale")) {
        bound.locale = readLocale(
            readOwnProperty({ value: config, key: "locale" }),
        );
    }

    if (Object.hasOwn(config, "preserveConsecutiveUppercase")) {
        bound.preserveConsecutiveUppercase = readBoolean({
            functionName: "createObject",
            value: readOwnProperty({
                value: config,
                key: "preserveConsecutiveUppercase",
            }),
            name: "config.preserveConsecutiveUppercase",
        });
    }

    if (Object.hasOwn(config, "prototypes")) {
        bound.prototypes = readChoice({
            functionName: "createObject",
            value: readOwnProperty({ value: config, key: "prototypes" }),
            name: "config.prototypes",
            allowed: prototypePolicyValues,
            fallback: "strip",
        });
    }

    if (Object.hasOwn(config, "maxDepth")) {
        bound.maxDepth = readMaxDepth(
            readOwnProperty({ value: config, key: "maxDepth" }),
        );
    }

    return bound;
}

/**
 * Drops `undefined` fields so optional properties stay omitted.
 *
 * @returns The same fields, without `undefined`.
 */
function pickDefined<Fields extends object>(value: Fields): Partial<Fields> {
    return definedFields(value) as Partial<Fields>;
}

function bindDefaults<CallArguments extends object, Result>({
    implementation,
    defaults,
}: {
    implementation: (callArguments: CallArguments) => Result;
    defaults: object;
}): (callArguments: CallArguments) => Result {
    return (callArguments: CallArguments): Result => {
        if (!isPlainObjectValue(callArguments))
            return implementation(callArguments);

        return implementation({
            ...defaults,
            ...definedFields(callArguments),
        } as CallArguments);
    };
}

/** Applies config defaults to either a bare value or an options object. */
function bindValueForm({
    implementation,
    value,
    requiredKey,
    allowedKeys,
    defaults,
}: {
    implementation: (value: unknown) => unknown;
    value: unknown;
    requiredKey: string;
    allowedKeys: readonly string[];
    defaults: Record<string, unknown>;
}): unknown {
    const record = readParameterRecord({ value, requiredKey, allowedKeys });
    if (record !== undefined) {
        return implementation({ ...defaults, ...definedFields(record) });
    }

    if (Object.keys(defaults).length === 0) return implementation(value);

    return implementation({ ...defaults, [requiredKey]: value });
}

/**
 * Layers `next` over `config`.
 *
 * @param next - A later config. Omitted repeats `config`.
 * @throws {@link TypeError} When `next` is present and is not a plain object.
 */
function mergeConfig({
    config,
    next,
}: {
    config: ObjectConfigType | undefined;
    next: ObjectConfigType | undefined;
}): ObjectConfigType | undefined {
    if (next === undefined) return config;
    if (!isPlainObjectValue(next)) {
        throw new TypeError(
            formatExpectedError(
                "createObject",
                "config",
                "a plain object",
                next,
            ),
        );
    }

    return { ...(config ?? {}), ...next };
}

/**
 * Reads a boolean option.
 *
 * @throws {@link RangeError} When `value` is not a boolean.
 */
function readBoolean({
    value,
    name,
    functionName,
}: {
    value: unknown;
    name: string;
    functionName: string;
}): boolean {
    if (typeof value === "boolean") return value;

    throw new RangeError(
        formatExpectedError(functionName, name, "a boolean", value),
    );
}

/**
 * Reads `emptyValues`.
 *
 * @throws {@link RangeError} When `value` is not an array of known names.
 */
function readEmptyValues(value: unknown): readonly EmptyValueType[] {
    if (!Array.isArray(value)) {
        throw new RangeError(
            formatExpectedError(
                "createObject",
                "config.emptyValues",
                "an array of empty-value names",
                value,
            ),
        );
    }

    const names: EmptyValueType[] = [];
    for (const entry of value) {
        names.push(
            readChoice({
                functionName: "createObject",
                value: entry,
                name: "config.emptyValues",
                allowed: emptyValueNames,
                fallback: "undefined",
            }),
        );
    }

    return names;
}

/**
 * Reads `locale`.
 *
 * @throws {@link RangeError} When `value` is not a string or a list of strings.
 */
function readLocale(value: unknown): string | readonly string[] {
    if (typeof value === "string") return value;
    if (
        Array.isArray(value) &&
        value.every((entry) => typeof entry === "string")
    ) {
        return value as string[];
    }

    throw new RangeError(
        formatExpectedError(
            "createObject",
            "config.locale",
            "a string or a list of strings",
            value,
        ),
    );
}

/**
 * Reads `maxDepth`.
 *
 * @returns A non-negative finite number, or `Infinity`.
 * @throws {@link RangeError} When `value` is not that kind of number.
 */
function readMaxDepth(value: unknown): number {
    if (
        typeof value === "number" &&
        (value === Number.POSITIVE_INFINITY ||
            (Number.isFinite(value) && value >= 0))
    ) {
        return value;
    }

    throw new RangeError(
        formatExpectedError(
            "createObject",
            "config.maxDepth",
            "a non-negative number",
            value,
        ),
    );
}

/** Copies fields whose value is not `undefined`. */
function definedFields(value: object): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
        const property = (value as Record<string, unknown>)[key];
        if (property !== undefined) {
            result[key] = property;
        }
    }

    return result;
}
