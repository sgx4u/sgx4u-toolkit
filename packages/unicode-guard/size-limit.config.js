/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "guardText",
        path: "dist/index.js",
        import: "{ guardText }",
        limit: "24.5 kB",
        brotli: true,
    },
    {
        name: "findHiddenCharacters",
        path: "dist/index.js",
        import: "{ findHiddenCharacters }",
        limit: "24.55 kB",
        brotli: true,
    },
    {
        name: "stripHiddenCharacters",
        path: "dist/index.js",
        import: "{ stripHiddenCharacters }",
        limit: "24.55 kB",
        brotli: true,
    },
    {
        name: "hasHiddenCharacters",
        path: "dist/index.js",
        import: "{ hasHiddenCharacters }",
        limit: "24.5 kB",
        brotli: true,
    },
    {
        name: "revealHiddenText",
        path: "dist/index.js",
        import: "{ revealHiddenText }",
        limit: "0.55 kB",
        brotli: true,
    },
    {
        name: "createUnicodeGuard",
        path: "dist/index.js",
        import: "{ createUnicodeGuard }",
        limit: "25.05 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "25.1 kB",
        brotli: true,
    },
    {
        name: "toConfusableSkeleton",
        path: "dist/confusables.js",
        import: "{ toConfusableSkeleton }",
        limit: "19.7 kB",
        brotli: true,
    },
    {
        name: "areConfusable",
        path: "dist/confusables.js",
        import: "{ areConfusable }",
        limit: "19.8 kB",
        brotli: true,
    },
    {
        name: "getScripts",
        path: "dist/confusables.js",
        import: "{ getScripts }",
        limit: "1.85 kB",
        brotli: true,
    },
    {
        name: "isMixedScript",
        path: "dist/confusables.js",
        import: "{ isMixedScript }",
        limit: "1.7 kB",
        brotli: true,
    },
    {
        name: "confusables",
        path: "dist/confusables.js",
        limit: "21.45 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
