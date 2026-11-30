/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "retry",
        path: "dist/index.js",
        import: "{ retry }",
        limit: "3.95 kB",
        brotli: true,
    },
    {
        name: "getBackoffDelay",
        path: "dist/index.js",
        import: "{ getBackoffDelay }",
        limit: "0.82 kB",
        brotli: true,
    },
    {
        name: "getRetryAfter",
        path: "dist/index.js",
        import: "{ getRetryAfter }",
        limit: "1.65 kB",
        brotli: true,
    },
    {
        name: "withTimeout",
        path: "dist/index.js",
        import: "{ withTimeout }",
        limit: "0.87 kB",
        brotli: true,
    },
    {
        name: "createLimiter",
        path: "dist/index.js",
        import: "{ createLimiter }",
        limit: "1.42 kB",
        brotli: true,
    },
    {
        name: "createRetry",
        path: "dist/index.js",
        import: "{ createRetry }",
        limit: "4.1 kB",
        brotli: true,
    },
    {
        name: "isRetryableStatus",
        path: "dist/index.js",
        import: "{ isRetryableStatus }",
        limit: "0.36 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "4.9 kB",
        brotli: true,
    },
    {
        name: "getRateLimitReset",
        path: "dist/rate-limit-headers.js",
        import: "{ getRateLimitReset }",
        limit: "5.45 kB",
        brotli: true,
    },
    {
        name: "getGeminiRetryDelay",
        path: "dist/rate-limit-headers.js",
        import: "{ getGeminiRetryDelay }",
        limit: "1.65 kB",
        brotli: true,
    },
    {
        name: "createLLMRetry",
        path: "dist/rate-limit-headers.js",
        import: "{ createLLMRetry }",
        limit: "8.55 kB",
        brotli: true,
    },
    {
        name: "rate-limit-headers",
        path: "dist/rate-limit-headers.js",
        limit: "8.6 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
