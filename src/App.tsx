import { useEffect } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { Canvas } from './components/Canvas'
import { useStore } from './store/useStore'
import './App.css'

function App() {
  const setBackgroundImage = useStore((state) => state.setBackgroundImage);
  const selectedFurnitureId = useStore((state) => state.selectedFurnitureId);
  const removeFurniture = useStore((state) => state.removeFurniture);
  const updateFurniture = useStore((state) => state.updateFurniture);
  const furnitureList = useStore((state) => state.furnitureList);
  const loadState = useStore((state) => state.loadState);

  useEffect(() => {
    const savedImage = localStorage.getItem('floorPlanImage');
    if (savedImage) {
      setBackgroundImage(savedImage);
    }

    const savedState = localStorage.getItem('houseInteriorState');
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        loadState(parsedState);
      } catch (e) {
        console.error('Failed to load state', e);
      }
    }
  }, [setBackgroundImage, loadState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input field
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedFurnitureId) {
        removeFurniture(selectedFurnitureId);
      }

      if ((e.key === 'r' || e.key === 'R') && selectedFurnitureId) {
        const selected = furnitureList.find(f => f.id === selectedFurnitureId);
        if (selected && selected.type === 'rect') {
          updateFurniture(selectedFurnitureId, {
            rotation: (selected.rotation + 90) % 360
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFurnitureId, removeFurniture, updateFurniture, furnitureList]);

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <Canvas />
      </div>
    </div>
  )
}

export default App
