import { canonicalizeJSON } from "../canonicalize-json/canonicalize-json.js";
import { hashObject } from "../hash-object/hash-object.js";
import type { ObjectConfigType } from "../types/object-config.type.js";
import { readObjectConfig } from "../utils/object-config.util.js";
import type { ObjectHashType } from "./create-object-hash.type.js";

/**
 * Builds a frozen hash API after validating `config`.
 *
 * `canonicalizeJSON` and `hashObject` do not read the config. Validation
 * still runs, so a value that is not a plain object throws `TypeError`, and
 * an invalid checked option throws `RangeError`. Unknown keys, `keyCase`,
 * `emptyValues`, `locale`, and `maxDepth` are ignored.
 * There is no module-level config. Two instances do not affect each other.
 *
 * @param config - Checked and then unused. Omitted selects the defaults.
 * @throws {@link TypeError} When `config` is present and is not a plain object.
 * @throws {@link RangeError} When a checked option has an unknown value, including an empty `pathDelimiter`.
 */
export function createObjectHash(config?: ObjectConfigType): ObjectHashType {
    readObjectConfig(config, "createObjectHash");
    return Object.freeze({
        canonicalizeJSON,
        hashObject,
    });
}
