import { useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import type { FurnitureType } from '../store/useStore';

type SidebarProps = {
  isMobile?: boolean;
  onClose?: () => void;
};

export function Sidebar({ isMobile = false, onClose }: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { 
    setBackgroundImage, 
    furnitureList, 
    removeFurniture,
    scale
  } = useStore();
  
  const [newFurnitureType, setNewFurnitureType] = useState<FurnitureType>('rect');
  const [newFurnitureWidth, setNewFurnitureWidth] = useState(1000);
  const [newFurnitureHeight, setNewFurnitureHeight] = useState(500);
  const [newFurnitureDiameter, setNewFurnitureDiameter] = useState(1000);
  const [newFurnitureLabel, setNewFurnitureLabel] = useState('');

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setBackgroundImage(result);
        // Save to localStorage as per requirements
        try {
          localStorage.setItem('floorPlanImage', result);
        } catch (error) {
          console.error('Failed to save image to localStorage', error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <aside className={`bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto ${isMobile ? 'absolute left-0 top-0 z-40 w-80 max-w-[85vw] shadow-xl' : 'w-80'}`}>
      {isMobile && (
        <div className="p-3 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-800">メニュー</h2>
          <button
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            onClick={onClose}
            title="サイドバーを閉じる"
            aria-label="サイドバーを閉じる"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">1. 間取り図の設定</h2>
        <div className="space-y-4">
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 cursor-pointer transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/png, image/jpeg, image/gif" 
              onChange={handleImageUpload}
            />
            <div className="text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-1 text-sm text-gray-600">クリックして画像をアップロード</p>
              <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="text-sm font-medium text-gray-700 mb-2">縮尺の設定</h3>
            {scale ? (
              <div className="text-sm text-green-600 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                設定済み (1px = {(1 / scale).toFixed(2)}mm)
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                キャンバス右上の「縮尺を設定」ボタンを押し、画像上の2点を選択して実際の長さを入力してください。
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 flex-1">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">2. 家具の配置</h2>
        
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">新しい家具を追加</h3>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button 
                className={`flex flex-col items-center justify-center p-3 border rounded-md transition-colors ${newFurnitureType === 'rect' ? 'bg-blue-50 border-blue-400' : 'border-gray-200 hover:bg-gray-50'}`}
                onClick={() => setNewFurnitureType('rect')}
              >
                <div className="w-8 h-8 border-2 border-gray-400 mb-1"></div>
                <span className="text-xs text-gray-600">矩形</span>
              </button>
              <button 
                className={`flex flex-col items-center justify-center p-3 border rounded-md transition-colors ${newFurnitureType === 'circle' ? 'bg-blue-50 border-blue-400' : 'border-gray-200 hover:bg-gray-50'}`}
                onClick={() => setNewFurnitureType('circle')}
              >
                <div className="w-8 h-8 border-2 border-gray-400 rounded-full mb-1"></div>
                <span className="text-xs text-gray-600">円形</span>
              </button>
            </div>
            
            <div className="space-y-2 bg-gray-50 p-3 rounded-md">
              {newFurnitureType === 'rect' ? (
                <>
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-600">幅 (mm)</label>
                    <input 
                      type="number" 
                      value={newFurnitureWidth} 
                      onChange={(e) => setNewFurnitureWidth(Number(e.target.value))}
                      className="w-20 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1 border" 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-600">奥行き (mm)</label>
                    <input 
                      type="number" 
                      value={newFurnitureHeight} 
                      onChange={(e) => setNewFurnitureHeight(Number(e.target.value))}
                      className="w-20 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1 border" 
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between">
                  <label className="text-xs text-gray-600">直径 (mm)</label>
                  <input 
                    type="number" 
                    value={newFurnitureDiameter} 
                    onChange={(e) => setNewFurnitureDiameter(Number(e.target.value))}
                    className="w-20 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1 border" 
                  />
                </div>
              )}
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600">ラベル</label>
                <input 
                  type="text" 
                  placeholder="例: デスク" 
                  value={newFurnitureLabel}
                  onChange={(e) => setNewFurnitureLabel(e.target.value)}
                  className="w-28 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1 border" 
                />
              </div>
              <button 
                className="w-full mt-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 disabled:opacity-50"
                disabled={!scale}
                onClick={() => {
                  // Dispatch a custom event to let Canvas handle the addition with its current view center
                  const event = new CustomEvent('add-furniture', {
                    detail: {
                      type: newFurnitureType,
                      width: newFurnitureType === 'circle' ? newFurnitureDiameter : newFurnitureWidth,
                      height: newFurnitureType === 'circle' ? newFurnitureDiameter : newFurnitureHeight,
                      label: newFurnitureLabel || (newFurnitureType === 'rect' ? '矩形' : '円形'),
                    }
                  });
                  window.dispatchEvent(event);
                  setNewFurnitureLabel('');
                }}
              >
                キャンバスに追加
              </button>
              {!scale && (
                <p className="text-xs text-red-500 mt-1 text-center">
                  先に縮尺を設定してください
                </p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">配置済みの家具</h3>
            <ul className="space-y-2">
              {furnitureList.map((furniture) => (
                <li key={furniture.id} className="flex items-center justify-between p-2 bg-white border border-gray-200 rounded-md shadow-sm">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 bg-blue-200 border border-blue-400 mr-2 ${furniture.type === 'circle' ? 'rounded-full' : ''}`}></div>
                    <span className="text-sm text-gray-700 truncate max-w-[150px]">
                      {furniture.label} ({furniture.type === 'circle' ? `直径${Math.round(furniture.width)}` : `${furniture.width}x${furniture.height}`})
                    </span>
                  </div>
                  <button 
                    className="text-gray-400 hover:text-red-500"
                    onClick={() => removeFurniture(furniture.id)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </li>
              ))}
              {furnitureList.length === 0 && (
                <li className="text-sm text-gray-500 text-center py-2">家具がありません</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
}
