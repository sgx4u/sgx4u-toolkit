/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "extractJSON",
        path: "dist/index.js",
        import: "{ extractJSON }",
        limit: "3.65 kB",
        brotli: true,
    },
    {
        name: "repairJSON",
        path: "dist/index.js",
        import: "{ repairJSON }",
        limit: "3.75 kB",
        brotli: true,
    },
    {
        name: "parsePartialJSON",
        path: "dist/index.js",
        import: "{ parsePartialJSON }",
        limit: "3.55 kB",
        brotli: true,
    },
    {
        name: "parseLLMJSON",
        path: "dist/index.js",
        import: "{ parseLLMJSON }",
        limit: "4.1 kB",
        brotli: true,
    },
    {
        name: "createLLMJSON",
        path: "dist/index.js",
        import: "{ createLLMJSON }",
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
        name: "createJSONStream",
        path: "dist/stream.js",
        import: "{ createJSONStream }",
        limit: "4.32 kB",
        brotli: true,
    },
    {
        name: "parseNDJSONStream",
        path: "dist/stream.js",
        import: "{ parseNDJSONStream }",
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
