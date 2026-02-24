import { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Circle, Label, Tag, Text, Group } from 'react-konva';
import useImage from 'use-image';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Stage as KonvaStage } from 'konva/lib/Stage';
import type { Image as KonvaImageNode } from 'konva/lib/shapes/Image';
import { useStore } from '../store/useStore';
import { FurnitureNode } from './FurnitureNode';

export function Canvas() {
  const { 
    backgroundImage, 
    furnitureList, 
    selectedFurnitureId, 
    setSelectedFurnitureId, 
    updateFurniture,
    scaleSetting,
    setScaleSetting,
    applyScale,
    measurements,
    addMeasurement,
    removeMeasurement
  } = useStore();
  const [image] = useImage(backgroundImage || '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [isSettingScale, setIsSettingScale] = useState(false);
  const [showScalePopover, setShowScalePopover] = useState(false);
  const [scaleInputValue, setScaleInputValue] = useState<string>('1000');
  const [scaleUnit, setScaleUnit] = useState<'mm' | 'cm' | 'm'>('mm');

  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measureP1, setMeasureP1] = useState<{x: number, y: number} | null>(null);
  const [measureP2, setMeasureP2] = useState<{x: number, y: number} | null>(null);
  const [currentMousePos, setCurrentMousePos] = useState<{x: number, y: number} | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateDimensions = () => {
      if (element) {
        setDimensions({
          width: element.offsetWidth,
          height: element.offsetHeight,
        });
      }
    };

    updateDimensions();
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(element);
    window.addEventListener('resize', updateDimensions);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  const fitImageToScreen = () => {
    if (image && dimensions.width > 0 && dimensions.height > 0) {
      const padding = 40;
      const scaleX = (dimensions.width - padding * 2) / image.width;
      const scaleY = (dimensions.height - padding * 2) / image.height;
      const fitScale = Math.min(scaleX, scaleY, 1); // Don't scale up more than 1x if it's a small image

      setStageScale(fitScale);
      setStagePos({
        x: (dimensions.width - image.width * fitScale) / 2,
        y: (dimensions.height - image.height * fitScale) / 2,
      });
    } else {
      setStageScale(1);
      setStagePos({ x: 0, y: 0 });
    }
  };

  const lastFittedImageSrc = useRef<string | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    if (image && dimensions.width > 0 && dimensions.height > 0) {
      if (lastFittedImageSrc.current !== image.src) {
        const padding = 40;
        const scaleX = (dimensions.width - padding * 2) / image.width;
        const scaleY = (dimensions.height - padding * 2) / image.height;
        const fitScale = Math.min(scaleX, scaleY, 1);

        rafId = window.requestAnimationFrame(() => {
          setStageScale(fitScale);
          setStagePos({
            x: (dimensions.width - image.width * fitScale) / 2,
            y: (dimensions.height - image.height * fitScale) / 2,
          });
        });
        lastFittedImageSrc.current = image.src;
      }
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [image, dimensions.width, dimensions.height]);

  useEffect(() => {
    const handleAddFurniture = (e: Event) => {
      const customEvent = e as CustomEvent;
      const furnitureData = customEvent.detail;
      
      // Calculate the center of the current view in stage coordinates
      const centerX = (dimensions.width / 2 - stagePos.x) / stageScale;
      const centerY = (dimensions.height / 2 - stagePos.y) / stageScale;

      // Adjust for the furniture's own width/height so it's truly centered
      // Note: furnitureData.width/height are in mm, we need to convert to px using the store's scale
      useStore.getState().addFurniture({
        ...furnitureData,
        x: centerX,
        y: centerY,
      });
    };

    window.addEventListener('add-furniture', handleAddFurniture);
    return () => window.removeEventListener('add-furniture', handleAddFurniture);
  }, [dimensions, stagePos, stageScale]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMeasuring) {
          setIsMeasuring(false);
          setMeasureP1(null);
          setMeasureP2(null);
          setCurrentMousePos(null);
        }
        if (isSettingScale) {
          setIsSettingScale(false);
          setScaleSetting({ p1: null, p2: null });
          setShowScalePopover(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMeasuring, isSettingScale, setScaleSetting]);

  const stageRef = useRef<KonvaStage | null>(null);
  const imageRef = useRef<KonvaImageNode | null>(null);

  useEffect(() => {
    const handleExport = () => {
      if (stageRef.current && image) {
        // Deselect any selected furniture before exporting
        setSelectedFurnitureId(null);
        
        // Wait for the next tick to ensure deselection is rendered
        setTimeout(() => {
          const stage = stageRef.current;
          if (!stage) return;
          const oldScale = stage.scaleX();
          const oldPos = stage.position();

          // Temporarily reset scale and position to capture the whole image
          stage.scale({ x: 1, y: 1 });
          stage.position({ x: 0, y: 0 });
          
          // Temporarily make the background image fully opaque
          if (imageRef.current) {
            imageRef.current.opacity(1);
          }
          
          stage.batchDraw();

          const dataURL = stage.toDataURL({ 
            pixelRatio: 2,
            x: 0,
            y: 0,
            width: image.width,
            height: image.height
          });

          // Restore original scale, position, and opacity
          stage.scale({ x: oldScale, y: oldScale });
          stage.position(oldPos);
          if (imageRef.current) {
            imageRef.current.opacity(0.5);
          }
          stage.batchDraw();

          const link = document.createElement('a');
          link.download = 'house-interior-plan.png';
          link.href = dataURL;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, 50);
      }
    };

    window.addEventListener('export-canvas', handleExport);
    return () => window.removeEventListener('export-canvas', handleExport);
  }, [setSelectedFurnitureId, image]);

  const handleWheel = (e: KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    if (!stage) return;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    setStageScale(newScale);
    setStagePos({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const checkDeselect = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const clickedOnEmpty = e.target === e.target.getStage() || e.target.name() === 'backgroundImage';
    if (clickedOnEmpty) {
      setSelectedFurnitureId(null);
    }
  };

  const handleStageClick = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isSettingScale && !isMeasuring) return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    const scale = stage.scaleX();
    
    const x = (pointer.x - stage.x()) / scale;
    const y = (pointer.y - stage.y()) / scale;

    if (isSettingScale) {
      if (!scaleSetting.p1) {
        setScaleSetting({ p1: { x, y } });
      } else if (!scaleSetting.p2) {
        setScaleSetting({ p2: { x, y } });
        setIsSettingScale(false);
        setShowScalePopover(true);
      }
    } else if (isMeasuring) {
      if (!measureP1) {
        setMeasureP1({ x, y });
      } else if (!measureP2) {
        addMeasurement({ p1: measureP1, p2: { x, y } });
        setMeasureP1(null);
        setMeasureP2(null);
        setCurrentMousePos(null);
      }
    }
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    if (isMeasuring && measureP1 && !measureP2) {
      const stage = e.target.getStage();
      if (!stage) return;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;
      const scale = stage.scaleX();
      setCurrentMousePos({
        x: (pointer.x - stage.x()) / scale,
        y: (pointer.y - stage.y()) / scale,
      });
    }
  };

  return (
    <main className="flex-1 bg-gray-100 p-2 sm:p-4 lg:p-8 overflow-hidden relative flex flex-col">
      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white p-2 rounded-md shadow-sm border border-gray-200 flex space-x-1 sm:space-x-2 z-10">
        <button 
          title={isSettingScale ? '縮尺設定中' : '縮尺を設定'}
          className={`p-1.5 rounded text-sm font-medium ${isSettingScale ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
          onClick={() => {
            setIsSettingScale(!isSettingScale);
            setIsMeasuring(false);
            setMeasureP1(null);
            setMeasureP2(null);
            if (!isSettingScale) {
              setScaleSetting({ p1: null, p2: null });
              setShowScalePopover(false);
            }
          }}
        >
          <span className="sm:hidden">📏</span>
          <span className="hidden sm:inline">{isSettingScale ? '縮尺設定中...' : '📏 縮尺を設定'}</span>
        </button>
        <button 
          title={isMeasuring ? '計測中' : '長さを測る'}
          className={`p-1.5 rounded text-sm font-medium ${isMeasuring ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
          onClick={() => {
            setIsMeasuring(!isMeasuring);
            setIsSettingScale(false);
            setScaleSetting({ p1: null, p2: null });
            setShowScalePopover(false);
            if (isMeasuring) {
              setMeasureP1(null);
              setMeasureP2(null);
            }
          }}
        >
          <span className="sm:hidden">📐</span>
          <span className="hidden sm:inline">{isMeasuring ? '計測中...' : '📐 長さを測る'}</span>
        </button>
        <div className="w-px bg-gray-300 mx-1"></div>
        <button className="p-1.5 text-gray-600 hover:bg-gray-100 rounded" title="ズームイン" onClick={() => setStageScale(s => s * 1.2)}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg>
        </button>
        <button className="p-1.5 text-gray-600 hover:bg-gray-100 rounded" title="ズームアウト" onClick={() => setStageScale(s => s / 1.2)}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7"></path></svg>
        </button>
        <div className="w-px bg-gray-300 mx-1"></div>
        <button className="p-1.5 text-gray-600 hover:bg-gray-100 rounded" title="リセット" onClick={fitImageToScreen}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
        </button>
      </div>

      <div 
        ref={containerRef} 
        className="flex-1 bg-white shadow-lg border border-gray-300 overflow-hidden relative" 
        style={{ 
          backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)', 
          backgroundSize: `${20 * stageScale}px ${20 * stageScale}px`,
          backgroundPosition: `${stagePos.x}px ${stagePos.y}px`
        }}
      >
        <Stage
          ref={stageRef}
          width={dimensions.width}
          height={dimensions.height}
          onWheel={handleWheel}
          scaleX={stageScale}
          scaleY={stageScale}
          x={stagePos.x}
          y={stagePos.y}
          draggable={!isSettingScale && !isMeasuring}
          onDragMove={(e) => {
            if (e.target === e.target.getStage()) {
              setStagePos({
                x: e.target.x(),
                y: e.target.y()
              });
            }
          }}
          onMouseDown={checkDeselect}
          onTouchStart={checkDeselect}
          onClick={handleStageClick}
          onTap={handleStageClick}
          onMouseMove={handleMouseMove}
          style={{ cursor: isSettingScale || isMeasuring ? 'crosshair' : 'default' }}
        >
          <Layer>
            {image && (
              <KonvaImage
                ref={imageRef}
                image={image}
                name="backgroundImage"
                opacity={0.5}
              />
            )}
            {scaleSetting.p1 && (
              <Circle x={scaleSetting.p1.x} y={scaleSetting.p1.y} radius={5 / stageScale} fill="red" />
            )}
            {scaleSetting.p2 && (
              <Circle x={scaleSetting.p2.x} y={scaleSetting.p2.y} radius={5 / stageScale} fill="red" />
            )}
            {scaleSetting.p1 && scaleSetting.p2 && (
              <Line
                points={[scaleSetting.p1.x, scaleSetting.p1.y, scaleSetting.p2.x, scaleSetting.p2.y]}
                stroke="red"
                strokeWidth={2 / stageScale}
                dash={[10 / stageScale, 5 / stageScale]}
              />
            )}
            {isMeasuring && measureP1 && (
              <>
                <Circle x={measureP1.x} y={measureP1.y} radius={5 / stageScale} fill="green" />
                {(measureP2 || currentMousePos) && (
                  <>
                    <Line
                      points={[
                        measureP1.x, measureP1.y,
                        measureP2 ? measureP2.x : currentMousePos!.x,
                        measureP2 ? measureP2.y : currentMousePos!.y
                      ]}
                      stroke="green"
                      strokeWidth={2 / stageScale}
                      dash={[10 / stageScale, 5 / stageScale]}
                    />
                    <Circle 
                      x={measureP2 ? measureP2.x : currentMousePos!.x} 
                      y={measureP2 ? measureP2.y : currentMousePos!.y} 
                      radius={5 / stageScale} 
                      fill="green" 
                    />
                  </>
                )}
              </>
            )}
            {measurements.map((m) => {
              const dx = m.p2.x - m.p1.x;
              const dy = m.p2.y - m.p1.y;
              const distancePx = Math.sqrt(dx * dx + dy * dy);
              const storeScale = useStore.getState().scale;
              
              let text = '縮尺未設定';
              if (storeScale) {
                const distanceMm = distancePx / storeScale;
                if (distanceMm >= 1000) {
                  text = `${(distanceMm / 1000).toFixed(2)} m`;
                } else if (distanceMm >= 10) {
                  text = `${(distanceMm / 10).toFixed(1)} cm`;
                } else {
                  text = `${Math.round(distanceMm)} mm`;
                }
              }

              return (
                <Group key={m.id}>
                  <Line
                    points={[m.p1.x, m.p1.y, m.p2.x, m.p2.y]}
                    stroke="green"
                    strokeWidth={2 / stageScale}
                  />
                  <Circle x={m.p1.x} y={m.p1.y} radius={4 / stageScale} fill="green" />
                  <Circle x={m.p2.x} y={m.p2.y} radius={4 / stageScale} fill="green" />
                  <Label
                    x={(m.p1.x + m.p2.x) / 2}
                    y={(m.p1.y + m.p2.y) / 2}
                    onClick={() => removeMeasurement(m.id)}
                    onTap={() => removeMeasurement(m.id)}
                    onMouseEnter={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'pointer';
                    }}
                    onMouseLeave={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = isSettingScale || isMeasuring ? 'crosshair' : 'default';
                    }}
                  >
                    <Tag
                      fill="white"
                      stroke="green"
                      strokeWidth={1 / stageScale}
                      cornerRadius={4 / stageScale}
                      shadowColor="black"
                      shadowBlur={4}
                      shadowOpacity={0.2}
                      shadowOffset={{ x: 0, y: 2 }}
                    />
                    <Text
                      text={`${text} (×)`}
                      padding={6 / stageScale}
                      fill="green"
                      fontSize={14 / stageScale}
                      fontStyle="bold"
                    />
                  </Label>
                </Group>
              );
            })}
          </Layer>
          <Layer>
            {furnitureList.map((furniture) => (
              <FurnitureNode
                key={furniture.id}
                furniture={furniture}
                isSelected={furniture.id === selectedFurnitureId}
                onSelect={() => setSelectedFurnitureId(furniture.id)}
                onChange={(newAttrs) => updateFurniture(furniture.id, newAttrs)}
              />
            ))}
          </Layer>
        </Stage>
        
        {!backgroundImage && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-8">
            <div className="border-4 border-dashed border-gray-400 w-full h-full max-w-[400px] max-h-[800px] flex items-center justify-center opacity-20">
              <span className="text-2xl font-bold text-gray-500">間取り図画像 (縦長)</span>
            </div>
          </div>
        )}

        {isMeasuring && measureP1 && (measureP2 || currentMousePos) && (
          <div 
            className="absolute bg-white px-3 py-2 rounded-md shadow-lg border border-gray-200 z-20 pointer-events-none"
            style={{
              left: Math.min(((measureP2 ? measureP2.x : currentMousePos!.x) + measureP1.x) / 2 * stageScale + stagePos.x, dimensions.width - 100),
              top: Math.max(((measureP2 ? measureP2.y : currentMousePos!.y) + measureP1.y) / 2 * stageScale + stagePos.y - 40, 10),
            }}
          >
            {(() => {
              const p2 = measureP2 || currentMousePos!;
              const dx = p2.x - measureP1.x;
              const dy = p2.y - measureP1.y;
              const distancePx = Math.sqrt(dx * dx + dy * dy);
              const storeScale = useStore.getState().scale;
              
              if (!storeScale) return <span className="text-sm font-bold text-gray-700">縮尺未設定</span>;
              
              const distanceMm = distancePx / storeScale;
              if (distanceMm >= 1000) {
                return <span className="text-sm font-bold text-green-700">{(distanceMm / 1000).toFixed(2)} m</span>;
              } else if (distanceMm >= 10) {
                return <span className="text-sm font-bold text-green-700">{(distanceMm / 10).toFixed(1)} cm</span>;
              } else {
                return <span className="text-sm font-bold text-green-700">{Math.round(distanceMm)} mm</span>;
              }
            })()}
          </div>
        )}

        {showScalePopover && scaleSetting.p2 && (
          <div 
            className="absolute bg-white p-3 rounded-md shadow-lg border border-gray-200 z-20"
            style={{
              left: Math.min(scaleSetting.p2.x * stageScale + stagePos.x + 15, dimensions.width - 250),
              top: Math.min(scaleSetting.p2.y * stageScale + stagePos.y + 15, dimensions.height - 150),
            }}
          >
            <h4 className="text-sm font-medium text-gray-700 mb-2">実際の長さを入力</h4>
            <div className="flex items-center space-x-2 mb-3">
              <input 
                type="number" 
                value={scaleInputValue}
                onChange={(e) => setScaleInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && scaleInputValue) {
                    let distanceMm = Number(scaleInputValue);
                    if (scaleUnit === 'cm') distanceMm *= 10;
                    if (scaleUnit === 'm') distanceMm *= 1000;
                    
                    setScaleSetting({ distanceMm });
                    applyScale();
                    setShowScalePopover(false);
                  }
                }}
                className="w-24 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1.5 border"
                autoFocus
              />
              <select 
                value={scaleUnit}
                onChange={(e) => setScaleUnit(e.target.value as 'mm' | 'cm' | 'm')}
                className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-2 py-1.5 border"
              >
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="m">m</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button 
                className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50"
                disabled={!scaleInputValue}
                onClick={() => {
                  let distanceMm = Number(scaleInputValue);
                  if (scaleUnit === 'cm') distanceMm *= 10;
                  if (scaleUnit === 'm') distanceMm *= 1000;
                  
                  setScaleSetting({ distanceMm });
                  applyScale();
                  setShowScalePopover(false);
                }}
              >
                適用
              </button>
              <button 
                className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
                onClick={() => {
                  setShowScalePopover(false);
                  setScaleSetting({ p1: null, p2: null });
                }}
              >
                キャンセル
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
