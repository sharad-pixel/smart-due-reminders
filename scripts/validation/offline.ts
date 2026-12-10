/** Loaded by both test runners before tests, with a scrubbed child environment. */
globalThis.fetch = (() => { throw new Error("Stage 0 offline tests cannot call external services"); }) as typeof fetch;
