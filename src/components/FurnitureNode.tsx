import { useRef, useEffect } from 'react';
import { Rect, Circle, Group, Text, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useStore } from '../store/useStore';
import type { Furniture } from '../store/useStore';

interface FurnitureNodeProps {
  furniture: Furniture;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (newAttrs: Partial<Furniture>) => void;
}

export function FurnitureNode({ furniture, isSelected, onSelect, onChange }: FurnitureNodeProps) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const scale = useStore((state) => state.scale) || 0.1; // default scale if not set

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  useEffect(() => {
    if (!isSelected) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        if (trRef.current) {
          trRef.current.rotationSnaps([0, 45, 90, 135, 180, 225, 270, 315]);
          trRef.current.rotationSnapTolerance(45);
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        if (trRef.current) {
          trRef.current.rotationSnaps([]);
          trRef.current.rotationSnapTolerance(5);
        }
      }
    };
    const handleBlur = () => {
      if (trRef.current) {
        trRef.current.rotationSnaps([]);
        trRef.current.rotationSnapTolerance(5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isSelected]);

  const widthPx = furniture.width * scale;
  const heightPx = furniture.height * scale;

  return (
    <>
      <Group
        ref={groupRef}
        x={furniture.x}
        y={furniture.y}
        offsetX={widthPx / 2}
        offsetY={heightPx / 2}
        rotation={furniture.rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) return;

          const scaleX = node.scaleX();
          const scaleY = node.scaleY();

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            width: Math.max(5, Math.round(furniture.width * scaleX)),
            height: Math.max(5, Math.round(furniture.height * scaleY)),
          });
        }}
      >
        {furniture.type === 'rect' ? (
          <Rect
            width={widthPx}
            height={heightPx}
            fill="#bfdbfe" // blue-200
            stroke="#3b82f6" // blue-500
            strokeWidth={2}
          />
        ) : (
          <Circle
            x={widthPx / 2}
            y={heightPx / 2}
            radius={widthPx / 2}
            fill="#bfdbfe"
            stroke="#3b82f6"
            strokeWidth={2}
            scaleY={heightPx / widthPx} // Allow oval shapes if resized
          />
        )}
        
        {/* Label */}
        <Text
          x={0}
          y={heightPx / 2 - 6}
          width={widthPx}
          text={furniture.label}
          fontSize={12}
          align="center"
          fill="#1e3a8a" // blue-900
          listening={false}
        />
      </Group>

      {isSelected && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 10 || newBox.height < 10) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}
