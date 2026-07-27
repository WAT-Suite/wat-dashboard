import {
  Client,
  Country,
  DailyLossMetric,
  Status,
  type AllEquipment,
  type AllSystem,
  type DailyLoss,
  type DailyLossSeries,
  type Equipment,
  type System,
} from '@wat-suite/watts';

/**
 * The API contract lives in @wat-suite/watts, not here.
 *
 * This module used to re-declare every request shape and response type by
 * hand, which meant the dashboard and the published client could drift apart
 * silently. It is now a thin domain layer over the shared client.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const client = new Client({ baseURL: API_BASE_URL });

export { Country, DailyLossMetric, Status };
export type { AllEquipment, AllSystem, DailyLoss, DailyLossSeries, Equipment, System };

/** The two sides the dashboard can chart. Excludes `Country.ALL`. */
export type Side = Country.UKRAINE | Country.RUSSIA;

export const SIDES: Side[] = [Country.UKRAINE, Country.RUSSIA];

/** A point in a chartable series. */
export interface SeriesPoint {
  date: string;
  value: number;
}

/** Numeric fields available on equipment rows. */
export const EQUIPMENT_FIELDS = ['destroyed', 'abandoned', 'captured', 'damaged', 'total'] as const;

export type EquipmentField = (typeof EQUIPMENT_FIELDS)[number];

/** Statuses a documented system loss can carry. */
export const SYSTEM_FIELDS: Status[] = [
  Status.DESTROYED,
  Status.ABANDONED,
  Status.CAPTURED,
  Status.DAMAGED,
];

/**
 * Build a time series of one numeric field of one equipment category.
 *
 * Equipment rows are already one-per-date, so this is a straight projection.
 */
export async function equipmentSeries(
  country: Side,
  type: string,
  field: EquipmentField
): Promise<SeriesPoint[]> {
  const rows = await client.getEquipments({ country, types: [type as never] });

  return rows
    .map(row => ({ date: row.date, value: Number(row[field]) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Build a time series counting losses of one system with a given status.
 *
 * System rows are individual documented losses, not daily aggregates, so they
 * have to be counted per date. The previous implementation mapped each row to
 * `row[field] === 'destroyed' ? 1 : 0`, comparing a status-less field against a
 * string, so every system series came out as a flat line of zeroes.
 */
export async function systemSeries(
  country: Side,
  system: string,
  status: Status
): Promise<SeriesPoint[]> {
  const rows = await client.getSystems({ country, systems: [system], status: [status] });

  const countsByDate = new Map<string, number>();
  for (const row of rows) {
    countsByDate.set(row.date, (countsByDate.get(row.date) ?? 0) + 1);
  }

  return [...countsByDate.entries()]
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Fetch a metric from the daily historical series.
 *
 * This is the only genuinely historical data in the product: Oryx publishes a
 * dateless running snapshot, so equipment and system series only cover dates
 * the API has scraped, while this runs back to 2022-02-24.
 */
export async function historicalSeries(
  country: Country,
  metric: DailyLossMetric
): Promise<SeriesPoint[]> {
  const series = await client.getDailyLossSeries({ country, metrics: [metric] });

  // Points arrive date-ordered from the API, grouped per country/metric.
  return series.flatMap((s: DailyLossSeries) => s.points);
}

export async function getEquipmentTypes(): Promise<string[]> {
  const types = await client.getEquipmentTypes();
  return types.map(t => t.type).filter(Boolean);
}

export async function getSystemTypes(): Promise<string[]> {
  const types = await client.getSystemTypes();
  return types.map(t => t.system).filter(Boolean);
}

export async function getHistoricalMetrics(): Promise<string[]> {
  const metrics = await client.getDailyLossMetrics();
  return metrics.map(m => m.metric).filter(Boolean);
}

export async function healthCheck(): Promise<Record<string, string>> {
  return client.healthCheck();
}
