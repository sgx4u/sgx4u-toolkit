/**
 * One redacted value, located in the original text.
 *
 * It carries no original value, so findings are safe to log.
 */
export interface RedactionFindingType {
    /** Entity type of the detector that won the match. */
    entityType: string;
    /** Offset of the first character in the original text. */
    start: number;
    /** Offset just past the last character in the original text. */
    end: number;
    /** Text that replaced the value: the placeholder, or the mask with `style: "mask"`. */
    placeholder: string;
}

/**
 * How a found value is replaced.
 *
 * `"placeholder"` swaps each value for a reversible placeholder recorded in
 * the vault. `"mask"` swaps it for a short hint and records nothing.
 */
export type RedactionStyleType = "placeholder" | "mask";

/** Builds the placeholder for the `index`-th value of `entityType`, counting from 1. */
export type FormatPlaceholderType = (
    entityType: string,
    index: number,
) => string;
