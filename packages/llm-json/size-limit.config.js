/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "extractJson",
        path: "dist/index.js",
        import: "{ extractJson }",
        limit: "3.65 kB",
        brotli: true,
    },
    {
        name: "repairJson",
        path: "dist/index.js",
        import: "{ repairJson }",
        limit: "3.75 kB",
        brotli: true,
    },
    {
        name: "parsePartialJson",
        path: "dist/index.js",
        import: "{ parsePartialJson }",
        limit: "3.55 kB",
        brotli: true,
    },
    {
        name: "parseLlmJson",
        path: "dist/index.js",
        import: "{ parseLlmJson }",
        limit: "4.1 kB",
        brotli: true,
    },
    {
        name: "createLlmJson",
        path: "dist/index.js",
        import: "{ createLlmJson }",
        limit: "4.2 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "4.45 kB",
        brotli: true,
    },
    {
        name: "createJsonStream",
        path: "dist/stream.js",
        import: "{ createJsonStream }",
        limit: "4.32 kB",
        brotli: true,
    },
    {
        name: "parseNdjsonStream",
        path: "dist/stream.js",
        import: "{ parseNdjsonStream }",
        limit: "4.45 kB",
        brotli: true,
    },
    {
        name: "stream",
        path: "dist/stream.js",
        limit: "4.9 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
