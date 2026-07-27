import { useState, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Settings, Trash2, BarChart3 } from 'lucide-react';
import { DataPoint, PlotConfig, PlotType, AnalysisType } from '../types/plot';
import {
  movingAverage,
  derivative,
  variance,
  standardDeviation,
  cumulativeSum,
  percentageChange,
} from '../utils/analysis';
import clsx from 'clsx';

/**
 * One row of chart data: a date, plus one numeric series per plotted data
 * point, keyed by the data point's id.
 */
interface ChartRow {
  date: string;
  [series: string]: number | string;
}

interface PlotAreaProps {
  dataPoints: DataPoint[];
  onDataPointRemove: (id: string) => void;
}

function PlotCard({
  config,
  dataPoints,
  onConfigChange,
  onRemove,
}: {
  config: PlotConfig;
  dataPoints: DataPoint[];
  onConfigChange: (config: PlotConfig) => void;
  onRemove: () => void;
}) {
  const [showSettings, setShowSettings] = useState(false);

  const selectedData = dataPoints.filter(dp => config.dataKeys.includes(dp.id));

  const processData = () => {
    if (selectedData.length === 0) return [];

    // Combine all data points by date. Each row is a date plus one numeric
    // series per selected data point, keyed by its id.
    const dateMap = new Map<string, ChartRow>();

    selectedData.forEach(dp => {
      dp.data.forEach(point => {
        if (!dateMap.has(point.date)) {
          dateMap.set(point.date, { date: point.date });
        }
        dateMap.get(point.date)![dp.id] = point.value;
      });
    });

    let processed = Array.from(dateMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Apply analysis
    if (config.analysis !== 'none') {
      config.dataKeys.forEach(key => {
        const dataPoint = selectedData.find(dp => dp.id === key);
        if (!dataPoint) return;

        const data = dataPoint.data.map(p => ({
          date: p.date,
          value: p.value,
        }));

        let analyzed: Array<{ date: string; value: number }> = [];
        switch (config.analysis) {
          case 'movingAverage':
            analyzed = movingAverage(data, config.analysisWindow || 7);
            break;
          case 'derivative':
            analyzed = derivative(data);
            break;
          case 'variance':
            analyzed = variance(data, config.analysisWindow);
            break;
          case 'standardDeviation':
            analyzed = standardDeviation(data, config.analysisWindow);
            break;
          case 'cumulativeSum':
            analyzed = cumulativeSum(data);
            break;
          case 'percentageChange':
            analyzed = percentageChange(data);
            break;
        }

        // Merge analyzed data back
        const analyzedMap = new Map(analyzed.map(p => [p.date, p.value]));
        processed = processed.map(p => ({
          ...p,
          [key]: analyzedMap.get(p.date) ?? p[key],
        }));
      });
    }

    return processed;
  };

  const chartData = processData();
  const colors = config.colors || [
    '#3b82f6',
    '#ef4444',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#ec4899',
  ];

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    };

    switch (config.type) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {config.dataKeys.map((key, idx) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[idx % colors.length]}
                name={selectedData.find(dp => dp.id === key)?.label || key}
              />
            ))}
          </LineChart>
        );
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {config.dataKeys.map((key, idx) => (
              <Bar
                key={key}
                dataKey={key}
                fill={colors[idx % colors.length]}
                name={selectedData.find(dp => dp.id === key)?.label || key}
              />
            ))}
          </BarChart>
        );
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {config.dataKeys.map((key, idx) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stroke={colors[idx % colors.length]}
                fill={colors[idx % colors.length]}
                fillOpacity={0.6}
                name={selectedData.find(dp => dp.id === key)?.label || key}
              />
            ))}
          </AreaChart>
        );
      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {config.dataKeys.map((key, idx) => (
              <Scatter
                key={key}
                dataKey={key}
                fill={colors[idx % colors.length]}
                name={selectedData.find(dp => dp.id === key)?.label || key}
              />
            ))}
          </ScatterChart>
        );
    }
  };

  return (
    <div className="bg-background border border-border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{config.title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-accent rounded-md transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={onRemove}
            className="p-2 hover:bg-accent rounded-md transition-colors text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="mb-4 p-4 bg-secondary rounded-lg space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Plot Type</label>
            <div className="flex gap-2">
              {(['line', 'bar', 'area', 'scatter'] as PlotType[]).map(type => (
                <button
                  key={type}
                  onClick={() => onConfigChange({ ...config, type })}
                  className={clsx(
                    'px-3 py-2 rounded-md text-sm transition-colors',
                    config.type === type
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background hover:bg-accent'
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Analysis Type</label>
            <select
              value={config.analysis}
              onChange={e =>
                onConfigChange({
                  ...config,
                  analysis: e.target.value as AnalysisType,
                })
              }
              className="w-full px-3 py-2 bg-background border border-border rounded-md"
            >
              <option value="none">None</option>
              <option value="movingAverage">Moving Average</option>
              <option value="derivative">Derivative</option>
              <option value="variance">Variance</option>
              <option value="standardDeviation">Standard Deviation</option>
              <option value="cumulativeSum">Cumulative Sum</option>
              <option value="percentageChange">Percentage Change</option>
            </select>
          </div>

          {(config.analysis === 'movingAverage' ||
            config.analysis === 'variance' ||
            config.analysis === 'standardDeviation') && (
            <div>
              <label className="text-sm font-medium mb-2 block">Window</label>
              <input
                type="number"
                value={config.analysisWindow || 7}
                onChange={e =>
                  onConfigChange({
                    ...config,
                    analysisWindow: parseInt(e.target.value) || 7,
                  })
                }
                className="w-full px-3 py-2 bg-background border border-border rounded-md"
                min="1"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium mb-2 block">Data Points</label>
            <div className="space-y-2">
              {selectedData.map(dp => (
                <div
                  key={dp.id}
                  className="flex items-center justify-between p-2 bg-background rounded"
                >
                  <span className="text-sm">{dp.label}</span>
                  <button
                    onClick={() =>
                      onConfigChange({
                        ...config,
                        dataKeys: config.dataKeys.filter(k => k !== dp.id),
                      })
                    }
                    className="text-destructive hover:text-destructive/80"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="h-80">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No data available
          </div>
        )}
      </div>
    </div>
  );
}

export default function PlotArea({ dataPoints, onDataPointRemove }: PlotAreaProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'plot-area',
  });

  const [plots, setPlots] = useState<PlotConfig[]>([]);

  useEffect(() => {
    // Drag end is handled by the DndContext in App.tsx, which re-dispatches
    // drops as the 'data-point-dropped' event below.
    const handleCustomDrop = (event: CustomEvent) => {
      const dataPoint = event.detail as DataPoint;
      if (!dataPoint) return;

      // Check if this data point is already in a plot
      const existingPlot = plots.find(p => p.dataKeys.includes(dataPoint.id));
      if (existingPlot) {
        // Add to existing plot if not already there
        return;
      }

      const newPlot: PlotConfig = {
        id: `plot-${Date.now()}`,
        type: 'line',
        analysis: 'none',
        dataKeys: [dataPoint.id],
        title: dataPoint.label,
        xAxisKey: 'date',
      };

      setPlots(prev => [...prev, newPlot]);
    };

    window.addEventListener('data-point-dropped', handleCustomDrop as EventListener);
    return () => {
      window.removeEventListener('data-point-dropped', handleCustomDrop as EventListener);
    };
  }, [plots]);

  const handlePlotConfigChange = (updatedConfig: PlotConfig) => {
    setPlots(plots.map(p => (p.id === updatedConfig.id ? updatedConfig : p)));
  };

  const handlePlotRemove = (plotId: string) => {
    // Release the plot's data points too, or the sidebar keeps showing them as
    // selected after their only plot is gone. A data point belongs to at most
    // one plot - handleCustomDrop refuses to add one that is already plotted -
    // so nothing else can still be using these.
    const removed = plots.find(p => p.id === plotId);
    removed?.dataKeys.forEach(key => onDataPointRemove(key));

    setPlots(plots.filter(p => p.id !== plotId));
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-border">
        <h1 className="text-2xl font-bold">War Track Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Drag data points from the sidebar to create plots
        </p>
      </div>

      <div
        ref={setNodeRef}
        className={clsx('flex-1 overflow-y-auto p-4 transition-colors', isOver && 'bg-accent/50')}
      >
        {plots.length === 0 ? (
          <div className="flex items-center justify-center h-full border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Drop data points here to create plots</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {plots.map(plot => (
              <PlotCard
                key={plot.id}
                config={plot}
                dataPoints={dataPoints}
                onConfigChange={handlePlotConfigChange}
                onRemove={() => handlePlotRemove(plot.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
