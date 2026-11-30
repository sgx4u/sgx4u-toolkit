import { defineLibraryConfig } from "@sgx4u/tsdown-config";
import type { UserConfig } from "tsdown";

/**
 * The binding is annotated so `isolatedDeclarations` can type the default
 * export. The root entry and the schema subpath emit ESM and CommonJS.
 */
const libraryConfig: UserConfig = defineLibraryConfig({
    entry: {
        index: "src/index.ts",
        schema: "src/schema/index.ts",
    },
    // Keep each module separate so a caller can import one function
    // without downloading the rest of the package.
    unbundle: true,
});

export default libraryConfig;
