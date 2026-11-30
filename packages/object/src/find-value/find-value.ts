import type { PathSegmentType } from "../types/path.type.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { FindValueArgumentsType } from "./find-value.type.js";

type FoundValueType = {
    value: unknown;
};

/**
 * Returns the first depth-first value that matches `predicate`.
 *
 * The root is tested first. Plain objects and arrays are walked. Other
 * objects are tested and not entered. A cycle is not entered again. The
 * input is not mutated.
 *
 * @returns The matching value, or `undefined` when nothing matches.
 * @throws {@link TypeError} When `predicate` is not a function.
 */
export function findValue(findValueArguments: FindValueArgumentsType): unknown {
    assertFunction({ value: findValueArguments.predicate, name: "predicate" });
    const found = searchValue({
        value: findValueArguments.object,
        path: [],
        root: findValueArguments.object,
        predicate: findValueArguments.predicate,
        ancestors: new Set(),
    });
    if (found === undefined) return undefined;

    return found.value;
}

/**
 * Tests one node, then its plain-object and array children.
 *
 * @returns The match, or `undefined` when this subtree has none.
 */
function searchValue({
    value,
    path,
    root,
    predicate,
    ancestors,
}: {
    value: unknown;
    path: readonly PathSegmentType[];
    root: unknown;
    predicate: FindValueArgumentsType["predicate"];
    ancestors: Set<object>;
}): FoundValueType | undefined {
    if (isObjectLikeValue(value) && ancestors.has(value)) return undefined;
    if (predicate(value, path, root)) return { value };
    if (!isObjectLikeValue(value)) return undefined;
    if (!Array.isArray(value) && !isPlainObjectValue(value)) return undefined;

    ancestors.add(value);
    const found = searchValueChildren({
        value,
        path,
        root,
        predicate,
        ancestors,
    });
    ancestors.delete(value);
    return found;
}

/**
 * Searches the children of a plain object or an array.
 *
 * @param value - The parent container.
 * @returns The match, or `undefined` when no child matches.
 */
function searchValueChildren({
    value,
    path,
    root,
    predicate,
    ancestors,
}: {
    value: object;
    path: readonly PathSegmentType[];
    root: unknown;
    predicate: FindValueArgumentsType["predicate"];
    ancestors: Set<object>;
}): FoundValueType | undefined {
    if (Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
            if (!Object.hasOwn(value, index)) {
                continue;
            }

            const found = searchValue({
                value: value[index],
                path: [...path, index],
                root,
                predicate,
                ancestors,
            });
            if (found !== undefined) return found;
        }

        return undefined;
    }

    for (const key of Object.keys(value)) {
        const found = searchValue({
            value: readOwnProperty({ value, key }),
            path: [...path, key],
            root,
            predicate,
            ancestors,
        });
        if (found !== undefined) return found;
    }

    return undefined;
}
