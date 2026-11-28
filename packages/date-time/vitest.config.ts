import { definePackageVitestConfig } from "@sgx4u/vitest-config";
import type { ViteUserConfig } from "vitest/config";

/**
 * The binding is annotated so `isolatedDeclarations` can type the default
 * export.
 */
const vitestConfig: ViteUserConfig = definePackageVitestConfig({
    test: {
        include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
        coverage: {
            provider: "v8",
            include: ["src/**/*.ts"],
            exclude: ["src/**/*.test.ts", "src/**/*.type.ts", "src/**/*.md"],
            reporter: ["text", "json-summary"],
            thresholds: {
                lines: 90,
                branches: 84,
            },
        },
    },
});

export default vitestConfig;
