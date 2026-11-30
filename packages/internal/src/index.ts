/**
 * A short label for `value` inside an error message.
 *
 * Strings are quoted. Other values use a readable type name so building
 * the message cannot throw.
 */
export function describeReceived(value: unknown): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (typeof value === "symbol") return value.toString();
    if (typeof value === "function") return describeFunction(value);
    if (value === null || typeof value !== "object") return String(value);

    return describeObject(value);
}

/** Uses the function's name when a getter or proxy does not throw. */
function describeFunction(value: { readonly name: unknown }): string {
    try {
        const name = value.name;
        if (typeof name === "string" && name !== "") {
            return `a function named ${name}`;
        }
    } catch {
        // A throwing `name` getter must not break the error message.
    }

    return "a function";
}

function describeObject(value: object): string {
    try {
        if (Array.isArray(value)) {
            return `an array of length ${value.length}`;
        }
    } catch {
        return "an object";
    }

    try {
        if (Object.prototype.toString.call(value) === "[object Date]") {
            try {
                if (Number.isNaN((value as Date).getTime())) {
                    return "Invalid Date";
                }
            } catch {
                return "Invalid Date";
            }

            return "a Date";
        }
    } catch {
        // A throwing `toString` must not break the error message.
    }

    try {
        const prototype = Object.getPrototypeOf(value);
        if (prototype === null || prototype === Object.prototype) {
            return "an object";
        }
    } catch {
        // A revoked proxy may still have a constructor name or tag.
    }

    try {
        const constructorName = value.constructor?.name;
        if (
            typeof constructorName === "string" &&
            constructorName !== "" &&
            constructorName !== "Object"
        ) {
            return withIndefiniteArticle(constructorName);
        }
    } catch {
        // A throwing `constructor` getter is not a useful type name.
    }

    try {
        const tag = (value as { [Symbol.toStringTag]?: unknown })[
            Symbol.toStringTag
        ];
        if (typeof tag === "string" && tag !== "") {
            return withIndefiniteArticle(tag);
        }
    } catch {
        // A throwing `toStringTag` getter is not a useful type name.
    }

    return "an object";
}

/**
 * Chooses `a` or `an` from the first letter, not from pronunciation,
 * so `Error` is `an Error` and `Uint8Array` is `an Uint8Array`.
 */
function withIndefiniteArticle(name: string): string {
    const firstLetter = name.charAt(0);
    if ("AEIOUaeiou".includes(firstLetter)) {
        return `an ${name}`;
    }

    return `a ${name}`;
}

/**
 * Builds a thrown-error message that names the function, the parameter
 * or option path, what was expected, and the value that was received.
 *
 * @param functionName - The public function that is throwing, such as `take`.
 * @param parameterPath - The parameter or option path, such as `count` or
 * `options.maxAttempts`.
 * @param expected - What the argument must be, without a leading "to be".
 * @param value - The value the caller passed. It is labeled with
 * {@link describeReceived}.
 */
export function formatExpectedError(
    functionName: string,
    parameterPath: string,
    expected: string,
    value: unknown,
): string {
    return `${functionName}: expected "${parameterPath}" to be ${expected}, but received ${describeReceived(value)}.`;
}
