/**
 * Exact Ideographic Variation Database checks. Import this subpath only when
 * registered sequences must be told apart, because it carries the database.
 */

export { isRegisteredIdeographicVariation } from "./is-registered-ideographic-variation/is-registered-ideographic-variation.js";
export { stripUnregisteredIdeographicVariations } from "./strip-unregistered-ideographic-variations/strip-unregistered-ideographic-variations.js";
