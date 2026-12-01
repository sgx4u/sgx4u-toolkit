import {
    arrayMergeValues,
    circularValues,
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
    prototypePolicyValues,
} from "../constants/object-options.constants.js";
import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { PathStyleType } from "../types/path.type.js";
import { readOwnProperty } from "./dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice, readPathDelimiter } from "./describe-received.util.js";

import { isPlainObjectValue } from "./value-kind.util.js";

/**
 * Options a JSON Patch or hash factory keeps after validation.
 *
 * `pathStyle` and `pathDelimiter` are checked so a shared `ObjectConfigType`
 * fails the same way for every factory. JSON Patch pointers do not read them.
 */
export type BoundObjectConfigType = {
    /** A valid path style. JSON Patch does not parse dot paths. */
    pathStyle: PathStyleType;
    /** A non-empty delimiter. JSON Patch does not join dot paths. */
    pathDelimiter: string;
    /** How dangerous keys are written. */
    prototypeKeys: PrototypeKeysType;
};

/**
 * Validates `config` and returns the options these factories bind.
 *
 * `undefined` selects the defaults. A present value that is not a plain
 * object throws `TypeError`. Unknown keys are ignored. `keyCase`,
 * `emptyValues`, `locale`, and `maxDepth` are ignored so the JSON Patch
 * subpath can stay within its size limit. The checked keys must use their
 * allowed values. `pathDelimiter` must be a non-empty string when it is
 * present. Only own properties are read.
 *
 * @param config - The caller config, or `undefined` for the defaults.
 * @throws {@link RangeError} When a known option has a value this package does not accept.
 */
export function readObjectConfig(
    config: unknown,
    functionName: string,
): BoundObjectConfigType {
    if (config === undefined) {
        return {
            pathDelimiter: defaultPathDelimiter,
            pathStyle: "dot",
            prototypeKeys: "skip",
        };
    }

    if (!isPlainObjectValue(config)) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "config",
                "a plain object",
                config,
            ),
        );
    }

    const pathStyle = readNamedChoice({
        config,
        name: "config.pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
        functionName,
    });
    const pathDelimiter = readPathDelimiter({
        value: ownOption({ config, key: "pathDelimiter" }),
        fallback: defaultPathDelimiter,
        functionName,
        name: "config.pathDelimiter",
    });
    const prototypeKeys = readNamedChoice({
        config,
        name: "config.prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
        functionName,
    });
    readNamedChoice({
        config,
        name: "config.arrayMerge",
        allowed: arrayMergeValues,
        fallback: "replace",
        functionName,
    });
    readNamedChoice({
        config,
        name: "config.circular",
        allowed: circularValues,
        fallback: "preserve",
        functionName,
    });
    readNamedChoice({
        config,
        name: "config.prototypes",
        allowed: prototypePolicyValues,
        fallback: "strip",
        functionName,
    });
    assertBooleanOption({
        value: ownOption({ config, key: "includeSymbols" }),
        name: "config.includeSymbols",
        functionName,
    });
    assertBooleanOption({
        value: ownOption({ config, key: "includeNonEnumerable" }),
        name: "config.includeNonEnumerable",
        functionName,
    });
    assertBooleanOption({
        value: ownOption({ config, key: "preserveConsecutiveUppercase" }),
        name: "config.preserveConsecutiveUppercase",
        functionName,
    });
    return { pathDelimiter, pathStyle, prototypeKeys };
}

/**
 * Reads one enum option from an own property.
 *
 * @param fallback - Value used when the option is omitted.
 * @throws {@link RangeError} When the own value is not allowed.
 */
function readNamedChoice<Choice extends string>({
    config,
    name,
    allowed,
    fallback,
    functionName,
}: {
    config: object;
    name: string;
    allowed: readonly Choice[];
    fallback: Choice;
    functionName: string;
}): Choice {
    const optionName = name.slice(name.lastIndexOf(".") + 1);
    return readChoice({
        value: ownOption({ config, key: optionName }),
        name,
        allowed,
        fallback,
        functionName,
    });
}

/**
 * Reads an own option without walking the prototype.
 *
 * @returns The own value, or `undefined` when the key is absent.
 */
function ownOption({ config, key }: { config: object; key: string }): unknown {
    if (!Object.hasOwn(config, key)) return undefined;

    return readOwnProperty({ value: config, key });
}

/**
 * Throws when a boolean option is present and is not a boolean.
 *
 * @param value - The option value. `undefined` means the key was omitted.
 * @param name - The option name, without backticks.
 * @throws {@link RangeError} When `value` is present and is not a boolean.
 */
function assertBooleanOption({
    value,
    name,
    functionName,
}: {
    value: unknown;
    name: string;
    functionName: string;
}): void {
    if (value === undefined || typeof value === "boolean") return;

    rejectOption({ name, value, functionName });
}

/**
 * Throws `RangeError` for an option value this package does not accept.
 *
 * @param name - The option name, without backticks.
 */
function rejectOption({
    name,
    value,
    functionName,
}: {
    name: string;
    value: unknown;
    functionName: string;
}): never {
    throw new RangeError(
        formatExpectedError(functionName, name, "a boolean", value),
    );
}
