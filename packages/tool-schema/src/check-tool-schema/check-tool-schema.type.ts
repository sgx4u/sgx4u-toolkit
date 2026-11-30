import type { ToToolSchemaOptionsType } from "../to-tool-schema/to-tool-schema.type.js";

/** Options for `checkToolSchema`. */
export interface CheckToolSchemaOptionsType extends ToToolSchemaOptionsType {
    /**
     * Other tool schemas in the same request.
     *
     * Anthropic's strict-tool, optional-parameter, and union-parameter
     * limits are counted across `schema` and these schemas. Each entry is
     * checked on its own as well.
     *
     * @defaultValue undefined
     */
    schemas?: readonly unknown[];
}
