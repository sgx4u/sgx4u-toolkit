import {
    defaultAllowedURLSchemes,
    defaultGlobalAttributes,
    defaultPlainElements,
} from "./constants/sanitizer-policy.constants.js";
import type { CompleteSanitizerConfigType } from "./create-sanitizer/create-sanitizer.type.js";

/**
 * The frozen default allowlist.
 *
 * Callers can spread this and replace a field. `createSanitizer` still
 * validates the result, so adding `script` or `style` throws. The object
 * and every array on it are frozen; copy a list before you push to it.
 */
export const defaultSanitizerConfig: CompleteSanitizerConfigType =
    Object.freeze({
        elements: Object.freeze([
            ...defaultPlainElements,
            Object.freeze({
                name: "a",
                attributes: Object.freeze(["href"]),
            }),
            Object.freeze({
                name: "img",
                attributes: Object.freeze(["src", "alt", "width", "height"]),
            }),
            Object.freeze({
                name: "th",
                attributes: Object.freeze(["colspan", "rowspan", "scope"]),
            }),
            Object.freeze({
                name: "td",
                attributes: Object.freeze(["colspan", "rowspan", "scope"]),
            }),
            Object.freeze({
                name: "time",
                attributes: Object.freeze(["datetime"]),
            }),
            Object.freeze({
                name: "blockquote",
                attributes: Object.freeze(["cite"]),
            }),
            Object.freeze({
                name: "q",
                attributes: Object.freeze(["cite"]),
            }),
        ]),
        removeElements: Object.freeze([]),
        replaceWithChildrenElements: Object.freeze([]),
        attributes: Object.freeze([...defaultGlobalAttributes]),
        removeAttributes: Object.freeze([]),
        comments: false,
        dataAttributes: false,
        allowedURLSchemes: Object.freeze([...defaultAllowedURLSchemes]),
        idPrefix: "user-content-",
    });
