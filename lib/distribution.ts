function mulberry32(seed: number) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function standardNormal(rng: () => number) {
  const u1 = Math.max(rng(), Number.EPSILON);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(Math.PI * 2 * u2);
}

export function roundMoney(value: number): number {
  const amount = Math.max(1, value);
  if (amount < 25) return Math.round(amount);
  if (amount < 150) return Math.round(amount / 5) * 5;
  if (amount < 1000) return Math.round(amount / 10) * 10;
  if (amount < 10_000) return Math.round(amount / 50) * 50;
  if (amount < 100_000) return Math.round(amount / 100) * 100;
  if (amount < 1_000_000) return Math.round(amount / 1000) * 1000;
  return Math.round(amount / 10_000) * 10_000;
}

export function generateAmounts(options: {
  seed: number;
  count: number;
  median: number;
  sigma: number;
  low: number;
  high: number;
  min: number;
  max: number;
}): number[] {
  const rng = mulberry32(options.seed);
  const amounts: number[] = [];
  for (let index = 0; index < options.count; index += 1) {
    const sample = options.median * Math.exp(options.sigma * standardNormal(rng));
    const rounded = roundMoney(sample);
    amounts.push(Math.min(options.max, Math.max(options.min, rounded)));
  }
  if (amounts.length > 0) amounts[0] = Math.min(options.max, Math.max(options.min, options.low));
  if (amounts.length > 1) amounts[1] = Math.min(options.max, Math.max(options.min, options.high));
  return amounts;
}
