/** Deterministic pseudo-random helpers so mock data is stable across app reloads. */

let seed = 42;

export function resetSeed(value = 42) {
  seed = value;
}

/** Mulberry32 PRNG — fast, deterministic, good enough for fixture data. */
export function nextRandom(): number {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(nextRandom() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number, decimals = 1): number {
  const value = nextRandom() * (max - min) + min;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function pick<T>(items: readonly T[]): T {
  return items[randomInt(0, items.length - 1)];
}

export function pickMany<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  const result: T[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const index = randomInt(0, pool.length - 1);
    result.push(pool[index]);
    pool.splice(index, 1);
  }
  return result;
}

export function shuffle<T>(items: readonly T[]): T[] {
  return pickMany(items, items.length);
}

let idCounter = 0;
export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter.toString(36)}`;
}

export function isoDaysFromNow(days: number, hour = 9): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, randomInt(0, 59), 0, 0);
  return date.toISOString();
}

export function isoHoursFromNow(hours: number): string {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date.toISOString();
}

/** Seeded picsum image — stable per seed string, so a given course/lesson always renders the same art. */
export function coverImage(seedKey: string, width = 640, height = 400): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seedKey)}/${width}/${height}`;
}

export function avatarImage(seedKey: string): string {
  return `https://i.pravatar.cc/150?u=${encodeURIComponent(seedKey)}`;
}
