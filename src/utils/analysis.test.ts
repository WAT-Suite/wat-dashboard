import { describe, expect, it } from 'vitest';
import {
  cumulativeSum,
  derivative,
  movingAverage,
  percentageChange,
  standardDeviation,
  variance,
  type DataPoint,
} from './analysis';

const series = (...values: number[]): DataPoint[] =>
  values.map((value, i) => ({ date: `2024-01-0${i + 1}`, value }));

describe('movingAverage', () => {
  it('averages over a trailing window', () => {
    const result = movingAverage(series(2, 4, 6, 8), 2);

    expect(result.map(p => p.value)).toEqual([2, 3, 5, 7]);
  });

  it('uses a partial window before enough points exist', () => {
    const result = movingAverage(series(10, 20), 5);

    expect(result.map(p => p.value)).toEqual([10, 15]);
  });

  it('preserves the dates', () => {
    expect(movingAverage(series(1, 2), 2).map(p => p.date)).toEqual(['2024-01-01', '2024-01-02']);
  });

  it('returns nothing for empty input or a non-positive window', () => {
    expect(movingAverage([], 3)).toEqual([]);
    expect(movingAverage(series(1, 2), 0)).toEqual([]);
  });
});

describe('derivative', () => {
  it('reports the change between consecutive points', () => {
    expect(derivative(series(1, 4, 9)).map(p => p.value)).toEqual([3, 5]);
  });

  it('goes negative when the series falls', () => {
    expect(derivative(series(10, 4)).map(p => p.value)).toEqual([-6]);
  });

  it('needs at least two points', () => {
    expect(derivative(series(1))).toEqual([]);
    expect(derivative([])).toEqual([]);
  });
});

describe('cumulativeSum', () => {
  it('accumulates a running total', () => {
    expect(cumulativeSum(series(1, 2, 3)).map(p => p.value)).toEqual([1, 3, 6]);
  });

  it('handles an empty series', () => {
    expect(cumulativeSum([])).toEqual([]);
  });
});

describe('percentageChange', () => {
  it('reports change relative to the previous point', () => {
    expect(percentageChange(series(100, 150)).map(p => p.value)).toEqual([50]);
  });

  it('does not produce Infinity when the previous value is zero', () => {
    const result = percentageChange(series(0, 5));

    expect(result.every(p => Number.isFinite(p.value))).toBe(true);
  });
});

describe('variance and standardDeviation', () => {
  it('reports zero spread for a flat series', () => {
    expect(variance(series(5, 5, 5)).every(p => p.value === 0)).toBe(true);
    expect(standardDeviation(series(5, 5, 5)).every(p => p.value === 0)).toBe(true);
  });

  it('keeps standard deviation as the root of variance', () => {
    const data = series(2, 4, 4, 4, 5, 5, 7, 9);
    const variances = variance(data);
    const deviations = standardDeviation(data);

    deviations.forEach((point, i) => {
      expect(point.value).toBeCloseTo(Math.sqrt(variances[i].value), 10);
    });
  });

  it('never reports negative spread', () => {
    const data = series(3, 1, 4, 1, 5, 9, 2, 6);

    expect(variance(data).every(p => p.value >= 0)).toBe(true);
    expect(standardDeviation(data).every(p => p.value >= 0)).toBe(true);
  });
});
