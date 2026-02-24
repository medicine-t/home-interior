import { useStore } from '../store/useStore';

type HeaderProps = {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
};

export function Header({ isSidebarOpen, onToggleSidebar }: HeaderProps) {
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
      <div className="w-full px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onToggleSidebar}
            title={isSidebarOpen ? 'サイドバーを閉じる' : 'サイドバーを開く'}
            className="px-2.5 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            aria-label={isSidebarOpen ? 'サイドバーを閉じる' : 'サイドバーを開く'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-base sm:text-xl font-bold text-gray-900 truncate">House Interior Planner</h1>
        </div>
        <div className="flex space-x-2 sm:space-x-4">
          <button 
            onClick={handleSave}
            title="保存"
            className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <span className="sm:hidden">💾</span>
            <span className="hidden sm:inline">保存</span>
          </button>
          <button 
            onClick={handleExport}
            title="エクスポート"
            className="px-3 sm:px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            <span className="sm:hidden">⬇️</span>
            <span className="hidden sm:inline">エクスポート</span>
          </button>
        </div>
      </div>
    </header>
  );
}
