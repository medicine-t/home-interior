import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type FurnitureType = 'rect' | 'circle';

export interface Furniture {
  id: string;
  type: FurnitureType;
  width: number; // in mm
  height: number; // in mm
  label: string;
  x: number; // in pixels
  y: number; // in pixels
  rotation: number; // in degrees
}

export interface Point {
  x: number;
  y: number;
}

export interface Measurement {
  id: string;
  p1: Point;
  p2: Point;
}

export interface ScaleSetting {
  p1: Point | null;
  p2: Point | null;
  distanceMm: number;
}

interface AppState {
  backgroundImage: string | null;
  setBackgroundImage: (image: string | null) => void;

  scale: number | null; // pixels per mm
  setScale: (scale: number | null) => void;

  scaleSetting: ScaleSetting;
  setScaleSetting: (setting: Partial<ScaleSetting>) => void;
  applyScale: () => void;

  furnitureList: Furniture[];
  addFurniture: (furniture: Omit<Furniture, 'id' | 'rotation'>) => void;
  updateFurniture: (id: string, updates: Partial<Furniture>) => void;
  removeFurniture: (id: string) => void;

  selectedFurnitureId: string | null;
  setSelectedFurnitureId: (id: string | null) => void;

  measurements: Measurement[];
  addMeasurement: (measurement: Omit<Measurement, 'id'>) => void;
  removeMeasurement: (id: string) => void;
  clearMeasurements: () => void;

  loadState: (state: Partial<AppState>) => void;
}

export const useStore = create<AppState>((set, get) => ({
  backgroundImage: null,
  setBackgroundImage: (image) => set({ backgroundImage: image }),

  scale: null,
  setScale: (scale) => set({ scale }),

  scaleSetting: { p1: null, p2: null, distanceMm: 1000 },
  setScaleSetting: (setting) => set((state) => ({
    scaleSetting: { ...state.scaleSetting, ...setting }
  })),
  applyScale: () => {
    const { scaleSetting } = get();
    if (scaleSetting.p1 && scaleSetting.p2 && scaleSetting.distanceMm > 0) {
      const dx = scaleSetting.p2.x - scaleSetting.p1.x;
      const dy = scaleSetting.p2.y - scaleSetting.p1.y;
      const distancePx = Math.sqrt(dx * dx + dy * dy);
      const scale = distancePx / scaleSetting.distanceMm;
      set({ scale });
    }
  },

  furnitureList: [],
  addFurniture: (furniture) => set((state) => ({
    furnitureList: [
      ...state.furnitureList,
      {
        ...furniture,
        id: uuidv4(),
        rotation: 0,
      }
    ]
  })),
  updateFurniture: (id, updates) => set((state) => ({
    furnitureList: state.furnitureList.map((f) =>
      f.id === id ? { ...f, ...updates } : f
    )
  })),
  removeFurniture: (id) => set((state) => ({
    furnitureList: state.furnitureList.filter((f) => f.id !== id),
    selectedFurnitureId: state.selectedFurnitureId === id ? null : state.selectedFurnitureId
  })),

  selectedFurnitureId: null,
  setSelectedFurnitureId: (id) => set({ selectedFurnitureId: id }),

  measurements: [],
  addMeasurement: (measurement) => set((state) => ({
    measurements: [
      ...state.measurements,
      {
        ...measurement,
        id: uuidv4(),
      }
    ]
  })),
  removeMeasurement: (id) => set((state) => ({
    measurements: state.measurements.filter((m) => m.id !== id)
  })),
  clearMeasurements: () => set({ measurements: [] }),

  loadState: (state) => set((currentState) => ({ ...currentState, ...state })),
}));
