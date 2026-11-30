import { describe, expect, it } from "vitest";
import { createRetry, retry } from "../index.js";

describe("createRetry", () => {
    it("binds defaults and lets a call replace them", async () => {
        const limited = createRetry({
            retries: 1,
            minimumDelay: 0,
            jitter: "none",
        });
        let calls = 0;
        await expect(
            limited.retry({
                run: () => {
                    calls += 1;
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("offline");
        expect(calls).toBe(2);

        calls = 0;
        await expect(
            limited.retry({
                retries: 0,
                run: () => {
                    calls += 1;
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("offline");
        expect(calls).toBe(1);
    });

    it("does not share option objects between instances", async () => {
        const options = {
            retries: 0,
            minimumDelay: 0,
            jitter: "none" as const,
        };
        const first = createRetry(options);
        options.retries = 4;
        let calls = 0;
        await expect(
            first.retry({
                run: () => {
                    calls += 1;
                    throw new TypeError("offline");
                },
            }),
        ).rejects.toThrow("offline");
        expect(calls).toBe(1);

        const second = createRetry({ retries: 0 });
        await expect(
            retry({
                retries: 4,
                minimumDelay: 0,
                jitter: "none",
                run: () => "package",
            }),
        ).resolves.toBe("package");
        await expect(second.retry({ run: () => "instance" })).resolves.toBe(
            "instance",
        );
    });

    it("ignores an explicit undefined option and keeps the bound default", async () => {
        const options = {
            retries: undefined,
            minimumDelay: 0,
            jitter: "none" as const,
        };
        const client = createRetry(
            options as unknown as Parameters<typeof createRetry>[0],
        );
        let calls = 0;
        await expect(
            client.retry({
                retries: undefined,
                run: () => {
                    calls += 1;
                    if (calls < 4) throw new TypeError("offline");
                    return "done";
                },
            } as unknown as Parameters<typeof client.retry>[0]),
        ).resolves.toBe("done");
        expect(calls).toBe(4);
    });

    it("throws at creation when an option is invalid", () => {
        expect(() => createRetry(null as never)).toThrow(TypeError);
        expect(() => createRetry([] as never)).toThrow(TypeError);
        expect(() => createRetry({ retries: -1 })).toThrow(RangeError);
        expect(() =>
            createRetry({ minimumDelay: 600, maximumDelay: 500 }),
        ).toThrow(/minimumDelay/);
        expect(() =>
            createRetry({ maximumDelay: 100 }).retry({
                run: () => "done",
                minimumDelay: 200,
            }),
        ).toThrow(/minimumDelay/);
        expect(() => createRetry({ preset: "chat" as never })).toThrow(
            /preset/,
        );
    });
});
