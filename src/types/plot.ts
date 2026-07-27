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

/**
 * Which dataset a data point was pulled from.
 *
 * `historical` is the daily series from the maintained spreadsheet, running
 * back to 2022-02-24. `equipment` and `system` are Oryx-derived and only cover
 * dates the API has scraped.
 */
export type DataCategory = 'equipment' | 'system' | 'historical';

export interface DataPoint {
  id: string;
  label: string;
  category: DataCategory;
  country: string;
  field: string;
  data: Array<{ date: string; value: number }>;
}
