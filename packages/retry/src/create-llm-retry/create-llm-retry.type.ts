import type { CreateRetryOptionsType } from "../retry/retry.type.js";

/** Defaults for {@link createLLMRetry}. */
export type CreateLLMRetryOptionsType = CreateRetryOptionsType & {
    /**
     * Reads the response body once per `Response` object.
     *
     * Used for Gemini `RetryInfo` and for an Anthropic spend-cap 429,
     * which sends no reset header. The spend-cap check accepts an object
     * or a string body, including text/plain or HTML. Omit it to decide
     * from headers only.
     */
    readBody?: (response: Response) => Promise<unknown>;
};
