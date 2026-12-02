// Deduplicate identifiers and bound each read without creating a request storm.
export async function loadUniqueBatches<T>(
  ids: readonly string[],
  load: (batch: string[]) => Promise<T[]>,
  batchSize = 100,
): Promise<T[]> {
  if (!Number.isInteger(batchSize) || batchSize < 1) throw new Error("Invalid batch size");
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  const rows: T[] = [];
  for (let offset = 0; offset < uniqueIds.length; offset += batchSize) {
    rows.push(...await load(uniqueIds.slice(offset, offset + batchSize)));
  }
  return rows;
}