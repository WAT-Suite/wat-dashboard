import { useState, useEffect } from 'react';
import { GripVertical, X } from 'lucide-react';
import {
  Country,
  DailyLossMetric,
  EQUIPMENT_FIELDS,
  SYSTEM_FIELDS,
  equipmentSeries,
  getEquipmentTypes,
  getHistoricalMetrics,
  getSystemTypes,
  historicalSeries,
  systemSeries,
  type EquipmentField,
  type Side,
  type Status,
} from '../services/api';
import { DataCategory, DataPoint } from '../types/plot';
import clsx from 'clsx';

interface SidebarProps {
  onDataPointAdd: (dataPoint: DataPoint) => void;
  selectedDataPoints: DataPoint[];
  onDataPointRemove?: (id: string) => void;
}

const CATEGORY_LABELS: Record<DataCategory, string> = {
  equipment: 'Equipment',
  system: 'Systems',
  historical: 'Historical',
};

const CATEGORIES = Object.keys(CATEGORY_LABELS) as DataCategory[];

/** Metrics in the historical series that belong to no single side. */
const SHARED_METRICS = new Set<string>([
  DailyLossMetric.RATIO_RU_UA,
  DailyLossMetric.UNHCR_UKRAINE_BORDER,
  DailyLossMetric.UNHCR_UKRAINE_REFUGEES,
  DailyLossMetric.UNHCR_RETURNING_UKRAINE_REFUGEES,
]);

export default function Sidebar({
  onDataPointAdd,
  selectedDataPoints,
  onDataPointRemove,
}: SidebarProps) {
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [systemTypes, setSystemTypes] = useState<string[]>([]);
  const [historicalMetrics, setHistoricalMetrics] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Side>(Country.UKRAINE);
  const [selectedCategory, setSelectedCategory] = useState<DataCategory>('equipment');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTypes = async () => {
      // Settled rather than all: one unpopulated dataset should not blank the
      // whole sidebar.
      const [equipment, systems, historical] = await Promise.allSettled([
        getEquipmentTypes(),
        getSystemTypes(),
        getHistoricalMetrics(),
      ]);

      if (equipment.status === 'fulfilled') setEquipmentTypes(equipment.value);
      if (systems.status === 'fulfilled') setSystemTypes(systems.value);
      if (historical.status === 'fulfilled') setHistoricalMetrics(historical.value);

      if ([equipment, systems, historical].every(r => r.status === 'rejected')) {
        setError('Could not reach the API');
      }
    };

    void loadTypes();
  }, []);

  const loadSeries = async (category: DataCategory, type: string, field: string) => {
    if (category === 'equipment') {
      return equipmentSeries(selectedCountry, type, field as EquipmentField);
    }
    if (category === 'system') {
      return systemSeries(selectedCountry, type, field as Status);
    }
    // Shared metrics live under country "all"; per-country ones under the side.
    const country = SHARED_METRICS.has(type) ? Country.ALL : selectedCountry;
    return historicalSeries(country, type as DailyLossMetric);
  };

  const handleAddDataPoint = async (category: DataCategory, type: string, field: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadSeries(category, type, field);

      if (data.length === 0) {
        setError(`No data for ${type} — ${field}`);
        return;
      }

      onDataPointAdd({
        id: `${category}-${type}-${field}-${Date.now()}`,
        label: category === 'historical' ? type : `${type} - ${field}`,
        category,
        country: selectedCountry,
        field,
        data,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Historical metrics are one series each, so they need no field breakdown.
  const typesByCategory: Record<DataCategory, string[]> = {
    equipment: equipmentTypes,
    system: systemTypes,
    historical: historicalMetrics,
  };
  const fieldsByCategory: Record<DataCategory, readonly string[]> = {
    equipment: EQUIPMENT_FIELDS,
    system: SYSTEM_FIELDS,
    historical: ['value'],
  };

  const types = typesByCategory[selectedCategory];
  const fields = fieldsByCategory[selectedCategory];

  return (
    <div className="w-80 bg-secondary border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold mb-4">Data Points</h2>
        <div className="flex gap-2 mb-4">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={clsx(
                'flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                selectedCategory === category
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background hover:bg-accent'
              )}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {([Country.UKRAINE, Country.RUSSIA] as Side[]).map(country => (
            <button
              key={country}
              onClick={() => setSelectedCountry(country)}
              className={clsx(
                'flex-1 px-3 py-2 rounded-md text-sm font-medium capitalize transition-colors',
                selectedCountry === country
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background hover:bg-accent'
              )}
            >
              {country}
            </button>
          ))}
        </div>
        {selectedCategory === 'historical' && (
          <p className="mt-3 text-xs text-muted-foreground">
            Daily series back to 2022-02-24. Equipment and system data only cover dates the API has
            scraped.
          </p>
        )}
      </div>

      {error && (
        <div className="mx-4 mt-4 px-3 py-2 rounded-md bg-destructive/10 text-destructive text-xs">
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {types.length === 0 && !error && (
          <div className="text-sm text-muted-foreground">No data points available.</div>
        )}
        {types.map(type => (
          <div key={type} className="mb-4">
            <div className="text-sm font-medium text-muted-foreground mb-2">{type}</div>
            <div className="space-y-1">
              {fields.map(field => {
                const dataPointId = `${selectedCategory}-${type}-${field}`;
                const isSelected = selectedDataPoints.some(dp => dp.id.startsWith(dataPointId));
                return (
                  <div key={field} className="flex items-center gap-2">
                    <button
                      onClick={() => handleAddDataPoint(selectedCategory, type, field)}
                      disabled={loading}
                      className={clsx(
                        'flex-1 px-3 py-2 text-left rounded-md text-sm transition-colors flex items-center gap-2',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background hover:bg-accent border border-border',
                        loading && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <GripVertical className="w-4 h-4" />
                      <span>{selectedCategory === 'historical' ? 'add series' : field}</span>
                    </button>
                    {isSelected && onDataPointRemove && (
                      <button
                        onClick={() => {
                          const toRemove = selectedDataPoints.find(dp =>
                            dp.id.startsWith(dataPointId)
                          );
                          if (toRemove) {
                            onDataPointRemove(toRemove.id);
                          }
                        }}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground">
          Drag data points to the plot area or click to add
        </div>
      </div>
    </div>
  );
}
