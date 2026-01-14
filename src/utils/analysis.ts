/**
 * Technical analysis utilities for data processing
 */

export interface DataPoint {
  date: string;
  value: number;
}

/**
 * Calculate moving average
 */
export function movingAverage(
  data: DataPoint[],
  window: number
): DataPoint[] {
  if (data.length === 0 || window <= 0) return [];

  const result: DataPoint[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = data.slice(start, i + 1);
    const sum = slice.reduce((acc, point) => acc + point.value, 0);
    const avg = sum / slice.length;

    result.push({
      date: data[i].date,
      value: avg,
    });
  }
  return result;
}

/**
 * Calculate derivative (rate of change)
 */
export function derivative(data: DataPoint[]): DataPoint[] {
  if (data.length <= 1) return [];

  const result: DataPoint[] = [];
  for (let i = 1; i < data.length; i++) {
    const prev = data[i - 1];
    const curr = data[i];
    const prevDate = new Date(prev.date).getTime();
    const currDate = new Date(curr.date).getTime();
    const timeDiff = (currDate - prevDate) / (1000 * 60 * 60 * 24); // days

    if (timeDiff > 0) {
      result.push({
        date: curr.date,
        value: (curr.value - prev.value) / timeDiff,
      });
    }
  }
  return result;
}

/**
 * Calculate variance
 */
export function variance(data: DataPoint[], window?: number): DataPoint[] {
  if (data.length === 0) return [];

  const result: DataPoint[] = [];
  const windowSize = window || data.length;

  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const slice = data.slice(start, i + 1);
    const mean = slice.reduce((acc, p) => acc + p.value, 0) / slice.length;
    const variance =
      slice.reduce((acc, p) => acc + Math.pow(p.value - mean, 2), 0) /
      slice.length;

    result.push({
      date: data[i].date,
      value: variance,
    });
  }
  return result;
}

/**
 * Calculate standard deviation
 */
export function standardDeviation(
  data: DataPoint[],
  window?: number
): DataPoint[] {
  const varData = variance(data, window);
  return varData.map((point) => ({
    date: point.date,
    value: Math.sqrt(point.value),
  }));
}

/**
 * Calculate cumulative sum
 */
export function cumulativeSum(data: DataPoint[]): DataPoint[] {
  let sum = 0;
  return data.map((point) => {
    sum += point.value;
    return {
      date: point.date,
      value: sum,
    };
  });
}

/**
 * Calculate percentage change
 */
export function percentageChange(data: DataPoint[]): DataPoint[] {
  if (data.length <= 1) return [];

  const result: DataPoint[] = [];
  for (let i = 1; i < data.length; i++) {
    const prev = data[i - 1];
    const curr = data[i];
    const change = prev.value !== 0 ? ((curr.value - prev.value) / prev.value) * 100 : 0;

    result.push({
      date: curr.date,
      value: change,
    });
  }
  return result;
}
