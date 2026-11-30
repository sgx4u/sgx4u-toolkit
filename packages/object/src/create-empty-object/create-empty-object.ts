import { describeReceived } from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import type { CreateEmptyObjectArgumentsType } from "./create-empty-object.type.js";

const emptyFields = ["prototype"] as const;

/**
 * Creates an object with `Object.create`.
 *
 * Called with no argument, the prototype is `null`. Pass
 * `{ prototype }` to choose another prototype. The options object is
 * recognized when it is plain, owns `prototype`, and owns no other string key.
 *
 * @returns An empty object.
 * @throws {@link TypeError} When an argument is not `{ prototype }`, or when `prototype` is not `null` or an object.
 */
export function createEmptyObject(): object;
export function createEmptyObject(
    createEmptyObjectArguments: CreateEmptyObjectArgumentsType,
): object;
export function createEmptyObject(
    createEmptyObjectArguments?: CreateEmptyObjectArgumentsType,
): object {
    if (createEmptyObjectArguments === undefined) return Object.create(null);
    if (
        !readParameterRecord({
            value: createEmptyObjectArguments,
            requiredKey: "prototype",
            allowedKeys: emptyFields,
        })
    ) {
        throw new TypeError(
            `\`createEmptyObject\` expected \`{ prototype }\`; received ${describeReceived(createEmptyObjectArguments)}.`,
        );
    }

    const prototype = createEmptyObjectArguments.prototype;
    if (!isPrototype(prototype)) {
        throw new TypeError(
            `\`prototype\` must be an object or null; received ${describeReceived(prototype)}.`,
        );
    }

    return Object.create(prototype);
}

/**
 * Whether `value` can be passed to `Object.create`.
 *
 * @returns `true` for `null`, an object, or a function.
 */
function isPrototype(value: unknown): value is object | null {
    if (value === null) return true;

    return typeof value === "object" || typeof value === "function";
}
