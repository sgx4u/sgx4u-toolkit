/** The header list carried by a `Response` or a `Headers` object. */
export function readHeaders(source: unknown): Headers | undefined {
    if (typeof Headers !== "undefined" && source instanceof Headers) {
        return source;
    }

    if (typeof Response !== "undefined" && source instanceof Response) {
        return source.headers;
    }

    return undefined;
}

/** `source` when it is a `Response`. */
export function readResponse(source: unknown): Response | undefined {
    if (typeof Response !== "undefined" && source instanceof Response) {
        return source;
    }

    return undefined;
}

/** Whether `value` is a Fetch `Response`. */
export function isResponse(value: unknown): value is Response {
    return typeof Response !== "undefined" && value instanceof Response;
}
