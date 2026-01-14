export type PlotType = 'line' | 'bar' | 'area' | 'scatter';

export type AnalysisType =
  | 'none'
  | 'movingAverage'
  | 'derivative'
  | 'variance'
  | 'standardDeviation'
  | 'cumulativeSum'
  | 'percentageChange';

export interface PlotConfig {
  id: string;
  type: PlotType;
  analysis: AnalysisType;
  analysisWindow?: number;
  dataKeys: string[];
  title: string;
  xAxisKey: string;
  colors?: string[];
}

export interface DataPoint {
  id: string;
  label: string;
  category: 'equipment' | 'system';
  country: 'ukraine' | 'russia';
  field: string;
  data: Array<{ date: string; value: number }>;
}
