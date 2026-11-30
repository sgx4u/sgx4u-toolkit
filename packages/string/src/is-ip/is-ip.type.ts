/**
 * Which IP version `isIP` accepts.
 *
 * `"any"` allows IPv4 and IPv6.
 */
export type IPVersionType = 4 | 6 | "any";

export type IsIPOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Address version to accept.
     *
     * @defaultValue `"any"`
     */
    version?: IPVersionType;
};
