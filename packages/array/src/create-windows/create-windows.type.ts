export type CreateWindowsArgumentsType<Item> = {
    array: readonly Item[];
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
