import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { countLeadingFits } from "./count-leading-fits.util.js";

const propertySeed = 20_261_130;

describe("countLeadingFits", () => {
    it("returns 0 for no items and never calls fits", () => {
        let calls = 0;
        expect(
            countLeadingFits(0, () => {
                calls += 1;
                return true;
            }),
        ).toBe(0);
        expect(calls).toBe(0);
    });

    it("counts the leading run for pinned boundaries", () => {
        for (const [itemCount, leading] of [
            [1, 0],
            [1, 1],
            [2, 1],
            [3, 3],
            [7, 0],
            [7, 6],
            [8, 7],
            [8, 8],
            [100, 63],
            [100, 64],
        ] as const) {
            expect(
                countLeadingFits(itemCount, (index) => index < leading),
            ).toBe(leading);
        }
    });

    it("matches a linear scan for every item count and prefix length", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 300 }),
                fc.integer({ min: 0, max: 300 }),
                (itemCount, requested) => {
                    const leading = Math.min(itemCount, requested);
                    expect(
                        countLeadingFits(itemCount, (index) => index < leading),
                    ).toBe(leading);
                },
            ),
            { numRuns: 200, seed: propertySeed },
        );
    });

    it("never probes past about twice the answer, so a short run in a long list stays cheap", () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 1, max: 1_000_000 }),
                fc.integer({ min: 0, max: 200 }),
                (itemCount, requested) => {
                    const leading = Math.min(itemCount, requested);
                    let highestProbe = -1;
                    let calls = 0;
                    const result = countLeadingFits(itemCount, (index) => {
                        calls += 1;
                        highestProbe = Math.max(highestProbe, index);
                        return index < leading;
                    });
                    expect(result).toBe(leading);
                    // A bisection from the middle of the list probes index
                    // `itemCount / 2` first, however short the run is.
                    expect(highestProbe).toBeLessThanOrEqual(2 * leading);
                    expect(calls).toBeLessThanOrEqual(
                        2 * Math.ceil(Math.log2(leading + 2)) + 2,
                    );
                },
            ),
            { numRuns: 200, seed: propertySeed },
        );
    });
});
