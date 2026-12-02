import type {
    ToMarkdownArgumentsType,
    ToMarkdownResultType,
} from "../to-markdown/to-markdown.type.js";

/**
 * Defaults stored by `createMarkdownConverter`: every `toMarkdown` option
 * except `html`.
 *
 * A defined field on a later call replaces the stored default for that
 * call, and `dropElements` is replaced as a whole, not added to. An
 * omitted field, or one set to `undefined`, keeps the stored default.
 */
export type MarkdownConverterConfigType = Omit<ToMarkdownArgumentsType, "html">;

/** The function returned by `createMarkdownConverter`. */
export interface MarkdownConverterType {
    /** Converts HTML with the stored defaults. Returns only the Markdown. */
    toMarkdown: {
        (html: string): string;
        (toMarkdownArguments: ToMarkdownArgumentsType): ToMarkdownResultType;
    };
}
