export type SplitOnceOptionsType = {
    value: string;
    /** The literal separator. An empty string throws. */
    separator: string;
    /** @defaultValue `"start"` */
    from?: "start" | "end";
};
