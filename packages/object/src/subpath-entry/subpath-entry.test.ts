import { describe, expect, it } from "vitest";
import {
    canonicalizeJSON,
    hashObject,
    type HashAlgorithmType,
} from "../hash.js";
import {
    applyJSONPatch,
    createJSONPatch,
    type JSONPatchOperationType,
    type JSONValueType,
} from "../json-patch.js";

describe("json-patch and hash entries", () => {
    it("re-exports the patch and hash functions", () => {
        const value: JSONValueType = { a: 1 };
        const patch: JSONPatchOperationType[] = createJSONPatch({
            first: value,
            second: { a: 2 },
        });
        const algorithm: HashAlgorithmType = "fnv1a64";

        expect(applyJSONPatch({ object: value, patch })).toEqual({ a: 2 });
        expect(canonicalizeJSON(value)).toBe('{"a":1}');
        expect(hashObject({ value, algorithm })).toMatch(/^[0-9a-f]{16}$/);
    });
});
