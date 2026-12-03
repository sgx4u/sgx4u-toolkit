/**
 * Plain sentence for a keyword that will not be sent to the provider.
 *
 * Numbers are written with `String`, not a locale. The sentence is appended
 * to `description` when `lossy` is `"describe"`.
 */
export function describeDroppedKeyword(
    keyword: string,
    value: unknown,
): string {
    const amount = finiteNumber(value);
    if (keyword === "minLength" && amount !== undefined) {
        return `Must be at least ${amount} ${noun(amount, "character")}.`;
    }
    if (keyword === "maxLength" && amount !== undefined) {
        return `Must be at most ${amount} ${noun(amount, "character")}.`;
    }
    if (keyword === "minimum" && amount !== undefined) {
        return `Must be at least ${amount}.`;
    }
    if (keyword === "maximum" && amount !== undefined) {
        return `Must be at most ${amount}.`;
    }
    if (keyword === "exclusiveMinimum" && amount !== undefined) {
        return `Must be greater than ${amount}.`;
    }
    if (keyword === "exclusiveMaximum" && amount !== undefined) {
        return `Must be less than ${amount}.`;
    }
    if (keyword === "multipleOf" && amount !== undefined) {
        return `Must be a multiple of ${amount}.`;
    }
    if (keyword === "minItems" && amount !== undefined) {
        return `Must have at least ${amount} ${noun(amount, "item")}.`;
    }
    if (keyword === "maxItems" && amount !== undefined) {
        return `Must have at most ${amount} ${noun(amount, "item")}.`;
    }
    if (keyword === "minProperties" && amount !== undefined) {
        return `Must have at least ${amount} ${noun(amount, "property", "properties")}.`;
    }
    if (keyword === "maxProperties" && amount !== undefined) {
        return `Must have at most ${amount} ${noun(amount, "property", "properties")}.`;
    }
    if (keyword === "minContains" && amount !== undefined) {
        return `Must contain at least ${amount} matching ${noun(amount, "item")}.`;
    }
    if (keyword === "maxContains" && amount !== undefined) {
        return `Must contain at most ${amount} matching ${noun(amount, "item")}.`;
    }
    if (keyword === "pattern" && typeof value === "string") {
        return `Must match the pattern ${value}.`;
    }
    if (keyword === "format" && typeof value === "string") {
        return `Must use the format ${value}.`;
    }
    if (keyword === "uniqueItems") return "Items must be unique.";
    if (keyword === "contains") return "Must contain a matching item.";
    if (keyword === "allOf") return "Must match every combined schema.";
    if (keyword === "not") return "Must not match the rejected schema.";
    if (keyword === "if" || keyword === "then" || keyword === "else") {
        return "Must follow the conditional schema.";
    }
    if (keyword === "dependentRequired" || keyword === "dependentSchemas") {
        return "Must satisfy the dependent schema.";
    }
    if (keyword === "prefixItems") return "Must match the tuple item schemas.";
    if (keyword === "patternProperties") {
        return "Property names must match the declared patterns.";
    }
    if (keyword === "default") {
        return `The default value is ${defaultValueText(value)}.`;
    }
    if (keyword === "oneOf") {
        return "Must match exactly one branch.";
    }

    return `Dropped unsupported keyword ${keyword}.`;
}

/** `singular` for an amount of exactly 1, otherwise the plural. */
function noun(
    amount: string,
    singular: string,
    plural = `${singular}s`,
): string {
    return amount === "1" ? singular : plural;
}

function finiteNumber(value: unknown): string | undefined {
    if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
    return String(value);
}

/**
 * JSON text of a default value, or `"unknown"`.
 *
 * `JSON.stringify` throws on a cyclic object or a bigint. A sentence must
 * never stop the conversion, so those fall back to `"unknown"`.
 */
function defaultValueText(value: unknown): string {
    try {
        return JSON.stringify(value) ?? "unknown";
    } catch {
        return "unknown";
    }
}
