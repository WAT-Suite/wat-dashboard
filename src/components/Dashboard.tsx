import { useState } from 'react';
import Sidebar from './Sidebar';
import PlotArea from './PlotArea';
import { DataPoint } from '../types/plot';

function Dashboard() {
  const [selectedDataPoints, setSelectedDataPoints] = useState<DataPoint[]>([]);

  const handleDataPointAdd = (dataPoint: DataPoint) => {
    setSelectedDataPoints((prev) => [...prev, dataPoint]);
  };

  const handleDataPointRemove = (id: string) => {
    setSelectedDataPoints((prev) => prev.filter((dp) => dp.id !== id));
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        onDataPointAdd={handleDataPointAdd}
        selectedDataPoints={selectedDataPoints}
        onDataPointRemove={handleDataPointRemove}
      />
      <PlotArea
        dataPoints={selectedDataPoints}
        onDataPointRemove={handleDataPointRemove}
      />
    </div>
  );
}

export default Dashboard;
