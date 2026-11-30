/** Arguments for `parseBytes`. */
export type ParseBytesArgumentsType = {
    /**
     * The byte or bit size text, such as `"1.34 kB"` or `"1 KiB"`.
     */
    value: string;
    /**
     * `"auto"` follows the unit text. `"SI"` and `"IEC"` force that scale.
     *
     * @defaultValue `"auto"`
     */
    standard?: "SI" | "IEC" | "auto";
};
