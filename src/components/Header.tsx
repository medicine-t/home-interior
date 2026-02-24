import { useStore } from '../store/useStore';

export function Header() {
  const store = useStore();

  const handleSave = () => {
    const stateToSave = {
      scale: store.scale,
      scaleSetting: store.scaleSetting,
      furnitureList: store.furnitureList,
      measurements: store.measurements,
    };
    localStorage.setItem('houseInteriorState', JSON.stringify(stateToSave));
    alert('保存しました');
  };

  const handleExport = () => {
    window.dispatchEvent(new CustomEvent('export-canvas'));
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">House Interior Planner</h1>
        <div className="flex space-x-4">
          <button 
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            保存
          </button>
          <button 
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            エクスポート
          </button>
        </div>
      </div>
    </header>
  );
}
