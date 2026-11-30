export type CreateWindowsArgumentsType<Item> = {
    /** Items the windows are copied from. */
    array: readonly Item[];
    /** Length of a full window. Must be a positive finite integer. */
    size: number;
    /**
     * How many items to move before the next window starts.
     * @defaultValue 1
     */
    step?: number;
    /**
     * When `false`, a window shorter than `size` is dropped.
     * @defaultValue true
     */
    partial?: boolean;
};
