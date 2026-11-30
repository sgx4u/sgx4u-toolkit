export type SurroundOptionsType = {
    /** Text to wrap. A non-string returns `undefined`. */
    value: string;
    /** Text placed before `value`. */
    prefix: string;
    /**
     * Text placed after `value`.
     *
     * @defaultValue the prefix
     */
    suffix?: string;
};
