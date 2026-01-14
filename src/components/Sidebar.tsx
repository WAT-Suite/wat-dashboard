import { useState, useEffect } from 'react';
import { GripVertical, X } from 'lucide-react';
import { apiService, Country } from '../services/api';
import { DataPoint } from '../types/plot';
import clsx from 'clsx';

interface SidebarProps {
  onDataPointAdd: (dataPoint: DataPoint) => void;
  selectedDataPoints: DataPoint[];
  onDataPointRemove?: (id: string) => void;
}


export default function Sidebar({
  onDataPointAdd,
  selectedDataPoints,
  onDataPointRemove,
}: SidebarProps) {
  const [equipmentTypes, setEquipmentTypes] = useState<string[]>([]);
  const [systemTypes, setSystemTypes] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country>('ukraine');
  const [selectedCategory, setSelectedCategory] = useState<
    'equipment' | 'system'
  >('equipment');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTypes();
  }, []);

  const loadTypes = async () => {
    try {
      const [equipment, systems] = await Promise.all([
        apiService.getEquipmentTypes(),
        apiService.getSystemTypes(),
      ]);
      setEquipmentTypes(equipment.map((e) => e.type));
      setSystemTypes(systems.map((s) => s.system));
    } catch (error) {
      console.error('Failed to load types:', error);
    }
  };

  const handleAddDataPoint = async (
    category: 'equipment' | 'system',
    type: string,
    field: string
  ) => {
    setLoading(true);
    try {
      let data: Array<{ date: string; value: number }> = [];

      if (category === 'equipment') {
        const equipment = await apiService.getEquipments(selectedCountry, {
          types: [type],
        });
        data = equipment.map((e) => ({
          date: e.date,
          value: e[field as keyof typeof e] as number,
        }));
      } else {
        const systems = await apiService.getSystems(selectedCountry, {
          systems: [type],
        });
        data = systems.map((s) => ({
          date: s.date,
          value: s[field as keyof typeof s] === 'destroyed' ? 1 : 0,
        }));
      }

      const dataPoint: DataPoint = {
        id: `${category}-${type}-${field}-${Date.now()}`,
        label: `${type} - ${field}`,
        category,
        country: selectedCountry,
        field,
        data,
      };

      onDataPointAdd(dataPoint);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const equipmentFields = ['destroyed', 'abandoned', 'captured', 'damaged', 'total'];
  const systemFields = ['destroyed', 'abandoned', 'captured', 'damaged'];

  const types = selectedCategory === 'equipment' ? equipmentTypes : systemTypes;
  const fields =
    selectedCategory === 'equipment' ? equipmentFields : systemFields;

  return (
    <div className="w-80 bg-secondary border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold mb-4">Data Points</h2>
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSelectedCategory('equipment')}
            className={clsx(
              'flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              selectedCategory === 'equipment'
                ? 'bg-primary text-primary-foreground'
                : 'bg-background hover:bg-accent'
            )}
          >
            Equipment
          </button>
          <button
            onClick={() => setSelectedCategory('system')}
            className={clsx(
              'flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              selectedCategory === 'system'
                ? 'bg-primary text-primary-foreground'
                : 'bg-background hover:bg-accent'
            )}
          >
            Systems
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedCountry('ukraine')}
            className={clsx(
              'flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              selectedCountry === 'ukraine'
                ? 'bg-primary text-primary-foreground'
                : 'bg-background hover:bg-accent'
            )}
          >
            Ukraine
          </button>
          <button
            onClick={() => setSelectedCountry('russia')}
            className={clsx(
              'flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              selectedCountry === 'russia'
                ? 'bg-primary text-primary-foreground'
                : 'bg-background hover:bg-accent'
            )}
          >
            Russia
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {types.map((type) => (
          <div key={type} className="mb-4">
            <div className="text-sm font-medium text-muted-foreground mb-2">
              {type}
            </div>
            <div className="space-y-1">
              {fields.map((field) => {
                const dataPointId = `${selectedCategory}-${type}-${field}`;
                const isSelected = selectedDataPoints.some(
                  (dp) => dp.id.startsWith(dataPointId)
                );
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
                      <span>{field}</span>
                    </button>
                    {isSelected && onDataPointRemove && (
                      <button
                        onClick={() => {
                          const toRemove = selectedDataPoints.find((dp) =>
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
