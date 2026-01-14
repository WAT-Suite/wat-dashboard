import { DndContext, DragEndEvent } from '@dnd-kit/core';
import Dashboard from './components/Dashboard';
import { DataPoint } from './types/plot';

function App() {
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && over.id === 'plot-area' && active.data.current) {
      const dataPoint = active.data.current as DataPoint;
      // Dispatch custom event for PlotArea to handle
      window.dispatchEvent(
        new CustomEvent('data-point-dropped', { detail: dataPoint })
      );
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <Dashboard />
    </DndContext>
  );
}

export default App;
