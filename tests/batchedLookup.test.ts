import { expect, test } from "bun:test";
import { loadUniqueBatches } from "../src/lib/batchedLookup";

test("repeated task assignees are loaded once", async () => {
  const calls: string[][] = [];
  const result = await loadUniqueBatches(["member-a", "member-a", "member-b"], async ids => {
    calls.push(ids);
    return ids;
  });
  expect(calls).toEqual([["member-a", "member-b"]]);
  expect(result).toEqual(["member-a", "member-b"]);
});

test("large teams use sequential bounded reads without dropping members", async () => {
  const ids = Array.from({ length: 250 }, (_, i) => `member-${i}`);
  let active = 0;
  let peak = 0;
  const sizes: number[] = [];
  const result = await loadUniqueBatches(ids, async batch => {
    active++;
    peak = Math.max(peak, active);
    sizes.push(batch.length);
    await Promise.resolve();
    active--;
    return batch;
  });
  expect(sizes).toEqual([100, 100, 50]);
  expect(peak).toBe(1);
  expect(result).toEqual(ids);
});

test("unassigned tasks make no profile request", async () => {
  let calls = 0;
  expect(await loadUniqueBatches([], async () => { calls++; return []; })).toEqual([]);
  expect(calls).toBe(0);
});