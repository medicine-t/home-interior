import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './useStore';

describe('useStore', () => {
  beforeEach(() => {
    useStore.setState({
      backgroundImage: null,
      scale: null,
      scaleSetting: { p1: null, p2: null, distanceMm: 1000 },
      furnitureList: [],
      selectedFurnitureId: null,
    });
  });

  it('should set background image', () => {
    const { setBackgroundImage } = useStore.getState();
    setBackgroundImage('data:image/png;base64,...');
    expect(useStore.getState().backgroundImage).toBe('data:image/png;base64,...');
  });

  it('should calculate and apply scale', () => {
    const { setScaleSetting, applyScale } = useStore.getState();
    setScaleSetting({
      p1: { x: 0, y: 0 },
      p2: { x: 100, y: 0 },
      distanceMm: 1000, // 100px = 1000mm -> 0.1 px/mm
    });
    applyScale();
    expect(useStore.getState().scale).toBe(0.1);
  });

  it('should add, update, and remove furniture', () => {
    const { addFurniture, updateFurniture, removeFurniture } = useStore.getState();
    
    addFurniture({ type: 'rect', width: 1000, height: 500, label: 'Desk', x: 100, y: 100 });
    const list = useStore.getState().furnitureList;
    expect(list.length).toBe(1);
    expect(list[0].label).toBe('Desk');
    expect(list[0].width).toBe(1000);

    const id = list[0].id;
    updateFurniture(id, { x: 200, y: 300 });
    expect(useStore.getState().furnitureList[0].x).toBe(200);
    expect(useStore.getState().furnitureList[0].y).toBe(300);

    removeFurniture(id);
    expect(useStore.getState().furnitureList.length).toBe(0);
  });
});
