export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export type Placement = {
  lowerPercent: number;
  isLowest: boolean;
  isHighest: boolean;
  tiedLot: boolean;
};

export function placement(amountUsd: number, values: number[]): Placement {
  if (values.length === 0) {
    return { lowerPercent: 0, isLowest: true, isHighest: true, tiedLot: true };
  }
  const lower = values.filter((value) => value < amountUsd).length;
  const higher = values.filter((value) => value > amountUsd).length;
  return {
    lowerPercent: Math.round((lower / values.length) * 100),
    isLowest: lower === 0,
    isHighest: higher === 0,
    tiedLot: lower === 0 && higher === 0,
  };
}
