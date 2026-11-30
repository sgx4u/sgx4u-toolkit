import { formatJSONPointer } from "@sgx4u/object/json-patch";

/**
 * RFC 6901 pointer for `segments`.
 *
 * `formatJSONPointer` returns `undefined` for a segment that is not a string
 * or a finite number. Callers only pass those, so a failure becomes `""`
 * rather than a thrown error on a warning path.
 */
export function schemaPointer(segments: readonly (string | number)[]): string {
    const pointer = formatJSONPointer([...segments]);
    return typeof pointer === "string" ? pointer : "";
}
