import type { DampArgumentsType } from "./damp.type.js";
import { interpolateBetween } from "../utils/interpolation.util.js";
/**
 * Frame-rate independent exponential smoothing. `smoothing` is the time constant in the same unit as `deltaTime`. After one time constant, about 37% of the gap remains. A smoothing of `0` snaps to `target`.
 */
export function damp(dampArguments: DampArgumentsType): number | undefined {
    const { current, target, smoothing, deltaTime } = dampArguments;
    if (
        !Number.isFinite(current) ||
        !Number.isFinite(target) ||
        !Number.isFinite(smoothing) ||
        smoothing < 0 ||
        !Number.isFinite(deltaTime) ||
        deltaTime < 0
    ) {
        return undefined;
    }

    if (smoothing === 0) return target;

    const blend = 1 - Math.exp(-deltaTime / smoothing);

    // The blend is in [0, 1], so the result stays between the two finite ends.
    return interpolateBetween({ start: current, end: target, amount: blend });
}
