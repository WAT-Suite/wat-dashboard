import { describe, expect, it, vi, beforeEach } from 'vitest';

const getEquipments = vi.fn();
const getSystems = vi.fn();
const getDailyLossSeries = vi.fn();
const getEquipmentTypes = vi.fn();
const getSystemTypes = vi.fn();
const getDailyLossMetrics = vi.fn();

vi.mock('@wat-suite/watts', async () => {
  const actual = await vi.importActual<typeof import('@wat-suite/watts')>('@wat-suite/watts');
  return {
    ...actual,
    // A class, not an arrow function: api.ts calls `new Client(...)`.
    Client: class {
      getEquipments = getEquipments;
      getSystems = getSystems;
      getDailyLossSeries = getDailyLossSeries;
      getEquipmentTypes = getEquipmentTypes;
      getSystemTypes = getSystemTypes;
      getDailyLossMetrics = getDailyLossMetrics;
    },
  };
});

const api = await import('./api');
const { Country, Status } = await import('@wat-suite/watts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('equipmentSeries', () => {
  it('projects a numeric field into a date-ordered series', async () => {
    getEquipments.mockResolvedValue([
      { date: '2024-01-02', destroyed: 5, total: 9 },
      { date: '2024-01-01', destroyed: 2, total: 4 },
    ]);

    const series = await api.equipmentSeries(Country.RUSSIA, 'Tanks', 'destroyed');

    expect(series).toEqual([
      { date: '2024-01-01', value: 2 },
      { date: '2024-01-02', value: 5 },
    ]);
  });

  it('filters by the requested category', async () => {
    getEquipments.mockResolvedValue([]);

    await api.equipmentSeries(Country.UKRAINE, 'Aircraft', 'total');

    expect(getEquipments).toHaveBeenCalledWith({
      country: Country.UKRAINE,
      types: ['Aircraft'],
    });
  });
});

describe('systemSeries', () => {
  /**
   * System rows are individual documented losses, so a series means counting
   * rows per date. The previous implementation compared a numeric field to the
   * string 'destroyed', so every system series was a flat line of zeroes.
   */
  it('counts losses per date rather than reading a field', async () => {
    getSystems.mockResolvedValue([
      { date: '2024-01-01', status: 'destroyed' },
      { date: '2024-01-01', status: 'destroyed' },
      { date: '2024-01-02', status: 'destroyed' },
    ]);

    const series = await api.systemSeries(Country.RUSSIA, 'T-62M', Status.DESTROYED);

    expect(series).toEqual([
      { date: '2024-01-01', value: 2 },
      { date: '2024-01-02', value: 1 },
    ]);
  });

  it('never yields zero-valued points for rows that exist', async () => {
    getSystems.mockResolvedValue([{ date: '2024-01-01', status: 'captured' }]);

    const series = await api.systemSeries(Country.RUSSIA, 'T-62M', Status.CAPTURED);

    expect(series.every(p => p.value > 0)).toBe(true);
  });

  it('asks the API to filter by system and status', async () => {
    getSystems.mockResolvedValue([]);

    await api.systemSeries(Country.UKRAINE, 'T-72AV', Status.ABANDONED);

    expect(getSystems).toHaveBeenCalledWith({
      country: Country.UKRAINE,
      systems: ['T-72AV'],
      status: [Status.ABANDONED],
    });
  });

  it('returns an empty series when nothing was lost', async () => {
    getSystems.mockResolvedValue([]);

    expect(await api.systemSeries(Country.RUSSIA, 'T-90M', Status.DAMAGED)).toEqual([]);
  });
});

describe('historicalSeries', () => {
  it('flattens the grouped series into points', async () => {
    getDailyLossSeries.mockResolvedValue([
      {
        country: 'russia',
        metric: 'tanks',
        points: [
          { date: '2022-02-24', value: 5 },
          { date: '2022-02-25', value: 12 },
        ],
      },
    ]);

    const series = await api.historicalSeries(Country.RUSSIA, api.DailyLossMetric.TANKS);

    expect(series).toEqual([
      { date: '2022-02-24', value: 5 },
      { date: '2022-02-25', value: 12 },
    ]);
  });

  it('requests a single metric', async () => {
    getDailyLossSeries.mockResolvedValue([]);

    await api.historicalSeries(Country.ALL, api.DailyLossMetric.RATIO_RU_UA);

    expect(getDailyLossSeries).toHaveBeenCalledWith({
      country: Country.ALL,
      metrics: [api.DailyLossMetric.RATIO_RU_UA],
    });
  });
});

describe('type listings', () => {
  it('extracts equipment type names', async () => {
    getEquipmentTypes.mockResolvedValue([{ type: 'Tanks' }, { type: 'Aircraft' }]);

    expect(await api.getEquipmentTypes()).toEqual(['Tanks', 'Aircraft']);
  });

  it('extracts system names', async () => {
    getSystemTypes.mockResolvedValue([{ system: 'T-62M' }]);

    expect(await api.getSystemTypes()).toEqual(['T-62M']);
  });

  it('extracts historical metric names', async () => {
    getDailyLossMetrics.mockResolvedValue([{ metric: 'tanks' }, { metric: 'total' }]);

    expect(await api.getHistoricalMetrics()).toEqual(['tanks', 'total']);
  });

  it('drops entries with no name rather than rendering blanks', async () => {
    getEquipmentTypes.mockResolvedValue([{ type: 'Tanks' }, { type: '' }]);

    expect(await api.getEquipmentTypes()).toEqual(['Tanks']);
  });
});
