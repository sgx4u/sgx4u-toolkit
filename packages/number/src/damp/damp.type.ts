/** Arguments for `damp`. */
export type DampArgumentsType = {
    /**
     * The value to move from.
     */
    current: number;
    /**
     * The value to move toward.
     */
    target: number;
    /**
     * Time constant in the same unit as `deltaTime`. `0` snaps to `target`.
     */
    smoothing: number;
    /**
     * Elapsed time since the previous sample, in the same unit as `smoothing`.
     */
    deltaTime: number;
};
