// @ts-expect-error
type DiffObject = Record<string, [any, any] | DiffObject>;

export function objectDiff(
  before: Record<string, any>,
  after: Record<string, any>,
) {
  const diffObject: DiffObject = {};

  // Check for new keys
  const newKeys = Object.keys(after).filter((key) => !(key in before));
  for (const key of newKeys) {
    diffObject[key] = [null, after[key]];
  }

  // Check for removed keys
  const removedKeys = Object.keys(before).filter((key) => !(key in after));
  for (const key of removedKeys) {
    diffObject[key] = [before[key], null];
  }

  // Check for changed keys
  for (const key of Object.keys(after)) {
    if (key in diffObject) continue; // Already added
    if (typeof before[key] === 'object') {
      diffObject[key] = objectDiff(before[key], after[key]);
      continue;
    }
    if (before[key] === after[key]) continue;

    diffObject[key] = [before[key], after[key]];
  }

  return diffObject;
}
