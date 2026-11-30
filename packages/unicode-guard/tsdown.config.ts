import { defineLibraryConfig } from "@sgx4u/tsdown-config";
import type { UserConfig } from "tsdown";

/**
 * The binding is annotated so `isolatedDeclarations` can type the default
 * export. The root entry and the confusables and ideographic-variation
 * subpaths emit ESM and CommonJS.
 */
const libraryConfig: UserConfig = defineLibraryConfig({
    entry: {
        index: "src/index.ts",
        confusables: "src/confusables/index.ts",
        "ideographic-variation": "src/ideographic-variation/index.ts",
    },
    // Keep each module separate so a caller can import one function
    // without downloading the confusable table, the ideographic variation
    // table, or the rest of the package.
    unbundle: true,
});

export default libraryConfig;
