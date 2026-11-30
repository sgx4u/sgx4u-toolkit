import { defineLibraryConfig } from "@sgx4u/tsdown-config";
import type { UserConfig } from "tsdown";

/**
 * The binding is annotated so `isolatedDeclarations` can type the default
 * export. The root entry and each provider subpath emit ESM and CommonJS.
 * `unbundle` keeps a one-provider import from pulling the other rule tables.
 */
const libraryConfig: UserConfig = defineLibraryConfig({
    entry: {
        index: "src/index.ts",
        openai: "src/openai.ts",
        anthropic: "src/anthropic.ts",
        gemini: "src/gemini.ts",
        mcp: "src/mcp.ts",
    },
    unbundle: true,
});

export default libraryConfig;
