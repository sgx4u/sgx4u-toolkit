/** Default chunk size, in tokens, for the `"default"` preset. */
export const defaultMaxTokens = 800;

/** Default overlap, in tokens, for the `"default"` preset. It is 15 percent of 800. */
export const defaultOverlapTokens = 120;

/** Chunk size, in tokens, for the `"openai"` preset. */
export const openAIMaxTokens = 800;

/**
 * Overlap, in tokens, for the `"openai"` preset.
 * OpenAI file search `auto` uses 400.
 */
export const openAIOverlapTokens = 400;

/** Locale used for sentence, word, and grapheme boundaries when none is passed. */
export const defaultLocale = "en";

/** Code lines a truncated fence must keep, besides its opening and closing lines. */
export const defaultMinimumCodeLines = 3;
