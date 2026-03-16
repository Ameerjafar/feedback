"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Stage, Layer, Image as KonvaImage, Circle, Text, Group } from "react-konva";
import type Konva from "konva";
import type { Pin } from "@/types";
import { generateId } from "@/lib/utils";

interface Props {
  imageUrl: string;
  pins: Pin[];
  selectedPinId: string | null;
  onPinAdd: (pin: Pin) => void;
  onPinSelect: (id: string) => void;
  readOnly?: boolean;
  /** Reviewer colors map: author name → hex color */
  reviewerColors?: Record<string, string>;
  /** Ghost pins from a previous version shown semi-transparent for comparison */
  ghostPins?: Pin[];
}

const DEFAULT_PIN_COLOR = "#4f46e5"; // indigo-600
const RESOLVED_COLOR = "#10b981";   // emerald-500

export default function FeedbackCanvas({
  imageUrl,
  pins,
  selectedPinId,
  onPinAdd,
  onPinSelect,
  readOnly = false,
  reviewerColors = {},
  ghostPins,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imgDimensions, setImgDimensions] = useState({ w: 1, h: 1 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ width: el.offsetWidth, height: el.offsetHeight });
    });
    ro.observe(el);
    setSize({ width: el.offsetWidth, height: el.offsetHeight });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setImage(null);
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
      setImage(img);
      setImgDimensions({ w: img.naturalWidth, h: img.naturalHeight });
    };
  }, [imageUrl]);

  const scale = Math.min(size.width / imgDimensions.w, size.height / imgDimensions.h);
  const imgW = imgDimensions.w * scale;
  const imgH = imgDimensions.h * scale;
  const offsetX = (size.width - imgW) / 2;
  const offsetY = (size.height - imgH) / 2;

  const handleStageClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (readOnly) return;
      if (e.target !== e.target.getStage() && e.target.name() !== "image-bg") return;
      const stage = e.target.getStage();
      if (!stage) return;
      const pos = stage.getPointerPosition();
      if (!pos) return;
      const relX = ((pos.x - offsetX) / imgW) * 100;
      const relY = ((pos.y - offsetY) / imgH) * 100;
      if (relX < 0 || relX > 100 || relY < 0 || relY > 100) return;
      onPinAdd({
        id: generateId(),
        x: relX,
        y: relY,
        number: pins.length + 1,
        comments: [],
        resolved: false,
      });
    },
    [readOnly, offsetX, offsetY, imgW, imgH, pins.length, onPinAdd]
  );

  function getPinColor(pin: Pin): string {
    if (pin.resolved) return RESOLVED_COLOR;
    const author = pin.comments[0]?.author;
    if (author && reviewerColors[author]) return reviewerColors[author];
    return DEFAULT_PIN_COLOR;
  }

  return (
    <div ref={containerRef} className="flex-1 bg-slate-100 overflow-hidden relative">
      {!readOnly && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-slate-900/70 text-white text-xs px-3 py-1.5 rounded-full pointer-events-none backdrop-blur-sm">
          Click anywhere on the design to drop a pin
        </div>
      )}
      {readOnly && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-amber-500/90 text-white text-xs px-3 py-1.5 rounded-full pointer-events-none backdrop-blur-sm font-medium">
          Viewing older version — read only
        </div>
      )}
      {ghostPins && ghostPins.length > 0 && (
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-full px-3 py-1.5 shadow-sm pointer-events-none">
          <div className="w-4 h-4 rounded-full border-2 border-dashed border-slate-400 opacity-60" />
          <span className="text-xs text-slate-500 font-medium">
            {ghostPins.length} pin{ghostPins.length !== 1 ? "s" : ""} from previous version
          </span>
        </div>
      )}
      <Stage width={size.width} height={size.height} onClick={handleStageClick} style={{ cursor: readOnly ? "default" : "crosshair" }}>
        <Layer>
          {image && (
            <KonvaImage name="image-bg" image={image} x={offsetX} y={offsetY} width={imgW} height={imgH} />
          )}

          {/* Ghost pins (prev version comparison) */}
          {ghostPins?.map((pin) => {
            const px = offsetX + (pin.x / 100) * imgW;
            const py = offsetY + (pin.y / 100) * imgH;
            return (
              <Group key={`ghost-${pin.id}`} x={px} y={py} opacity={0.4}>
                <Circle radius={13} fill="#94a3b8" stroke="white" strokeWidth={2} dash={[4, 3]} />
                <Text text={String(pin.number)} fill="white" fontSize={pin.number > 9 ? 9 : 11} fontStyle="bold" align="center" verticalAlign="middle" offsetX={pin.number > 9 ? 6 : 4} offsetY={6} />
              </Group>
            );
          })}

          {/* Active pins */}
          {pins.map((pin) => {
            const px = offsetX + (pin.x / 100) * imgW;
            const py = offsetY + (pin.y / 100) * imgH;
            const isSelected = pin.id === selectedPinId;
            const color = getPinColor(pin);
            return (
              <Group
                key={pin.id}
                x={px}
                y={py}
                onClick={(e) => { e.cancelBubble = true; onPinSelect(pin.id); }}
                onMouseEnter={(e) => { const s = e.target.getStage(); if (s) s.container().style.cursor = "pointer"; }}
                onMouseLeave={(e) => { const s = e.target.getStage(); if (s) s.container().style.cursor = readOnly ? "default" : "crosshair"; }}
              >
                {isSelected && <Circle radius={20} fill={color} opacity={0.2} />}
                <Circle radius={14} fill="rgba(0,0,0,0.2)" offsetY={-2} />
                <Circle radius={13} fill={color} stroke="white" strokeWidth={2.5} />
                <Text text={String(pin.number)} fill="white" fontSize={pin.number > 9 ? 9 : 11} fontStyle="bold" align="center" verticalAlign="middle" offsetX={pin.number > 9 ? 6 : 4} offsetY={6} />
              </Group>
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
}
