/** Reports whether `error` is the timeout `DOMException`. */
export function isTimeoutError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "TimeoutError";
}

/**
 * One `AbortSignal` that follows the input signals and an optional timeout.
 *
 * A timeout of 0 aborts before this function returns. `clear` drops the
 * timer even when the work finished early. Listeners are removed on
 * `clear` so a long-lived caller signal does not keep the scope alive.
 */
export function createAbortScope({
    signals,
    timeout,
}: {
    signals: readonly AbortSignal[];
    timeout?: number;
}): AbortScopeType {
    const controller = new AbortController();
    const listeners: Array<{ signal: AbortSignal; onAbort: () => void }> = [];

    const abortFrom = (reason: unknown): void => {
        if (!controller.signal.aborted) controller.abort(reason);
    };

    for (const signal of signals) {
        if (signal.aborted) {
            abortFrom(signal.reason);
            break;
        }

        const onAbort = (): void => {
            abortFrom(signal.reason);
        };
        signal.addEventListener("abort", onAbort, { once: true });
        listeners.push({ signal, onAbort });
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (timeout !== undefined && !controller.signal.aborted) {
        if (timeout === 0) {
            abortFrom(createTimeoutError());
        } else {
            timer = setTimeout(() => {
                timer = undefined;
                abortFrom(createTimeoutError());
            }, timeout);
        }
    }

    return {
        signal: controller.signal,
        clear() {
            if (timer !== undefined) {
                clearTimeout(timer);
                timer = undefined;
            }

            for (const listener of listeners) {
                listener.signal.removeEventListener("abort", listener.onAbort);
            }
            listeners.length = 0;
        },
    };
}

export type AbortScopeType = {
    /** Aborted when an input signal aborts or the timeout fires. */
    signal: AbortSignal;
    /** Clears the timeout and the abort listeners. Safe to call more than once. */
    clear: () => void;
};

/**
 * Runs `run` and rejects when `signal` aborts, without waiting for `run`.
 *
 * `run` is called immediately so it can observe `signal` before the caller
 * continues. The promise from `run` is always observed, including when the
 * abort wins, so a late rejection does not become unhandled.
 */
export function runWithAbort<Value>(
    run: () => Promise<Value> | Value,
    signal: AbortSignal,
): Promise<Value> {
    return new Promise((resolve, reject) => {
        let settled = false;
        const finishResolve = (value: Value): void => {
            if (settled) return;
            settled = true;
            resolve(value);
        };
        const finishReject = (reason: unknown): void => {
            if (settled) return;
            settled = true;
            reject(reason);
        };
        const onAbort = (): void => {
            finishReject(signal.reason);
        };

        if (!signal.aborted) {
            signal.addEventListener("abort", onAbort, { once: true });
        }

        let outcome:
            | { ok: true; value: Promise<Value> | Value }
            | { ok: false; error: unknown };
        try {
            outcome = { ok: true, value: run() };
        } catch (error) {
            outcome = { ok: false, error };
        }

        if (signal.aborted) {
            signal.removeEventListener("abort", onAbort);
            if (outcome.ok) {
                Promise.resolve(outcome.value).then(
                    () => undefined,
                    () => undefined,
                );
            }
            finishReject(signal.reason);
            return;
        }

        if (!outcome.ok) {
            signal.removeEventListener("abort", onAbort);
            finishReject(outcome.error);
            return;
        }

        Promise.resolve(outcome.value).then(
            (value) => {
                signal.removeEventListener("abort", onAbort);
                finishResolve(value);
            },
            (error: unknown) => {
                signal.removeEventListener("abort", onAbort);
                finishReject(error);
            },
        );
    });
}

/** The same `DOMException` `AbortSignal.timeout` rejects with. */
export function createTimeoutError(): DOMException {
    return new DOMException(
        "The operation was aborted due to timeout",
        "TimeoutError",
    );
}
