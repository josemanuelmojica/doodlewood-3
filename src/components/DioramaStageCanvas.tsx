import React, { useMemo, useRef, useState } from 'react';
import {
  DIORAMA_LIGHTING,
  DIORAMA_SKIES,
  dioramaPropToDataUri,
  renderTerrainLayerSvg,
} from '../core/dioramaEngine';
import type {
  DioramaDebris,
  DioramaGlueId,
  DioramaProp,
  DioramaSceneData,
  DioramaTerrainLayer,
  DioramaToolId,
} from '../types';

interface DioramaStageCanvasProps {
  scene: DioramaSceneData;
  debris: DioramaDebris[];
  activeTool: DioramaToolId;
  activeGlue: DioramaGlueId | null;
  selectedPropId: string | null;
  wavePhase: number;
  calm: boolean;
  showCurtains?: boolean;
  onSelectProp: (id: string | null) => void;
  onMoveProp: (id: string, x: number, y: number) => void;
  onPropInteract: (prop: DioramaProp) => void;
  onStageClick?: (x: number, y: number) => void;
  children?: React.ReactNode;
}

/**
 * Memoized terrain SVG layer so feTurbulence filters rasterize once per visual edit,
 * while water layers glide via GPU-composited transform instead of replacing DOM innerHTML.
 */
const TerrainLayerVisual = React.memo(function TerrainLayerVisual({
  layer,
  zClass,
  waveOffsetPx,
}: {
  layer: DioramaTerrainLayer;
  zClass: string;
  waveOffsetPx: number;
}) {
  const svgUri = useMemo(() => {
    const markup = renderTerrainLayerSvg(layer, 0);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  }, [
    layer.id,
    layer.kind,
    layer.color,
    layer.accentColor,
    layer.material,
    layer.tornEdge,
    layer.creased,
    layer.fuzzLevel,
  ]);

  const isWater = layer.kind === 'water_river' || layer.kind === 'ocean_waves';
  const translateX = isWater ? waveOffsetPx : 0;
  const translateY = isWater ? Math.sin(waveOffsetPx * 0.45) * 2.2 : 0;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-[-14px] ${zClass}`}
      style={{
        top: `${layer.yOffset}%`,
        height: `${layer.heightPct}%`,
        transform: isWater
          ? `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0)`
          : undefined,
      }}
    >
      <img
        src={svgUri}
        alt=""
        draggable={false}
        className="block h-full w-full"
      />
    </div>
  );
});

/**
 * Memoized prop image so moving/rocking/floating physics never re-encodes the SVG data URI.
 */
const PropSpriteImage = React.memo(function PropSpriteImage({
  prop,
}: {
  prop: DioramaProp;
}) {
  const uri = useMemo(
    () => (prop.customImageUrl ? prop.customImageUrl : dioramaPropToDataUri(prop)),
    [
      prop.customImageUrl,
      prop.kind,
      prop.color,
      prop.accentColor,
      prop.material,
      prop.fuzzLevel,
      prop.tornEdge,
      prop.creased,
      prop.snipped,
      prop.glue,
      prop.glowing,
      prop.stuckCrumbs,
    ]
  );

  return (
    <img
      src={uri}
      alt={prop.label}
      draggable={false}
      className="h-full w-full object-contain pointer-events-none"
    />
  );
});

export function DioramaStageCanvas({
  scene,
  debris,
  activeTool,
  activeGlue,
  selectedPropId,
  wavePhase,
  calm,
  showCurtains = false,
  onSelectProp,
  onMoveProp,
  onPropInteract,
  onStageClick,
  children,
}: DioramaStageCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingPropId, setDraggingPropId] = useState<string | null>(null);

  const skySpec = useMemo(
    () => DIORAMA_SKIES.find(s => s.id === scene.skyId) ?? DIORAMA_SKIES[0],
    [scene.skyId]
  );
  const lightSpec = useMemo(
    () => DIORAMA_LIGHTING.find(l => l.id === scene.lighting) ?? DIORAMA_LIGHTING[0],
    [scene.lighting]
  );

  const waveOffsetPx = calm ? 0 : Math.sin(wavePhase * 1.4) * 7;

  function toStageCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 380, y: 215 };
    return {
      x: Math.max(20, Math.min(740, ((clientX - rect.left) / rect.width) * 760)),
      y: Math.max(20, Math.min(405, ((clientY - rect.top) / rect.height) * 430)),
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingPropId) return;
    const pt = toStageCoords(e.clientX, e.clientY);
    onMoveProp(draggingPropId, pt.x, pt.y);
  }

  function renderPlaneLayers(plane: 'far' | 'mid' | 'front', zClass: string) {
    return scene.layers
      .filter(l => l.plane === plane)
      .map(layer => (
        <TerrainLayerVisual
          key={layer.id}
          layer={layer}
          zClass={zClass}
          waveOffsetPx={waveOffsetPx}
        />
      ));
  }

  function renderPlaneProps(plane: 'far' | 'mid' | 'front', zClass: string) {
    return scene.props
      .filter(p => p.plane === plane)
      .map(prop => {
        const isSelected = selectedPropId === prop.id;
        const depthShadow =
          prop.glue === 'foam_spacer'
            ? 'drop-shadow(7px 11px 6px rgba(24,14,6,0.58))'
            : prop.creased
              ? 'drop-shadow(5px 6px 2px rgba(24,14,6,0.46))'
              : 'drop-shadow(2px 4px 2px rgba(24,14,6,0.34))';
        const cursor =
          activeGlue !== null
            ? 'cursor-copy'
            : activeTool === 'move'
              ? 'cursor-grab active:cursor-grabbing'
              : 'cursor-crosshair';

        return (
          <div
            key={prop.id}
            role="button"
            tabIndex={0}
            data-testid={`diorama-prop-${prop.kind}`}
            aria-label={`${prop.label}${prop.glue !== 'none' ? ` (${prop.glue.replace('_', ' ')})` : ''}`}
            onPointerDown={e => {
              e.stopPropagation();
              onSelectProp(prop.id);
              if (activeGlue === null && activeTool === 'move') {
                setDraggingPropId(prop.id);
              } else {
                onPropInteract(prop);
              }
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectProp(prop.id);
                onPropInteract(prop);
              }
            }}
            style={{
              left: `${(prop.x / 760) * 100}%`,
              top: `${(prop.y / 430) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${prop.rotation.toFixed(1)}deg) scale(${prop.scale}) scaleX(${prop.flip ? -1 : 1})`,
              filter: depthShadow,
            }}
            className={`absolute h-20 w-20 sm:h-24 sm:w-24 select-none ${zClass} ${cursor} ${
              isSelected ? 'ring-2 ring-[#f4b63f] ring-offset-2 ring-offset-transparent rounded-xl' : ''
            }`}
          >
            <PropSpriteImage prop={prop} />
          </div>
        );
      });
  }

  return (
    <div
      ref={stageRef}
      data-testid="diorama-stage-canvas"
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDraggingPropId(null)}
      onPointerLeave={() => setDraggingPropId(null)}
      onClick={e => {
        if (draggingPropId) return;
        const pt = toStageCoords(e.clientX, e.clientY);
        onStageClick?.(pt.x, pt.y);
      }}
      className={`relative aspect-[16/9] w-full overflow-hidden rounded-2xl border-4 border-[#8e633a] bg-[#2a2420] shadow-[inset_0_0_24px_rgba(24,14,6,0.45)] select-none touch-none ${
        activeTool === 'pin_punch' ? 'cursor-crosshair' : ''
      }`}
    >
      {/* Layer 0: Base Sky (Photographed Shadowbox OR Blank Hand-Painted Paper) */}
      {skySpec.kind === 'photo' && skySpec.imageUrl ? (
        <img
          src={skySpec.imageUrl}
          alt={skySpec.label}
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover scale-[1.26]"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: skySpec.gradient ?? '#cfe3f8',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-35 mix-blend-multiply"
            style={{
              backgroundImage:
                'radial-gradient(rgba(95,62,28,0.18) 1px, transparent 1px), radial-gradient(rgba(255,250,240,0.4) 1px, transparent 1px)',
              backgroundSize: '18px 18px, 11px 11px',
              backgroundPosition: '0 0, 5px 5px',
            }}
          />
        </div>
      )}

      {/* Backlit Lumino City Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 34%, ${lightSpec.glowColor} 0%, transparent 64%)`,
          opacity: Math.max(0.08, (scene.backlightGlow / 100) * 0.36),
        }}
      />

      {/* Atmospheric Shadowbox Lighting Tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundColor: lightSpec.tint }}
      />

      {/* Poked Backlit Pinhole Stars */}
      {scene.pinholes.length > 0 && (
        <svg
          viewBox="0 0 760 430"
          className="pointer-events-none absolute inset-0 h-full w-full z-[4]"
          aria-hidden="true"
        >
          {scene.pinholes.map(ph => (
            <g key={ph.id}>
              <circle
                cx={ph.x}
                cy={ph.y}
                r={ph.r * 3.4}
                fill={ph.warm ? '#ffe182' : '#d8f1ff'}
                opacity={0.22 + (scene.backlightGlow / 100) * 0.25}
              />
              <circle
                cx={ph.x}
                cy={ph.y}
                r={ph.r * 1.9}
                fill={ph.warm ? '#fff0b3' : '#e8f7ff'}
                opacity={0.48 + (scene.backlightGlow / 100) * 0.32}
              />
              <circle cx={ph.x} cy={ph.y} r={ph.r} fill="#fffaf0" />
            </g>
          ))}
        </svg>
      )}

      {/* Twisted Yarn Hanger Strings from Top Theatre Bar */}
      <svg
        viewBox="0 0 760 430"
        className="pointer-events-none absolute inset-0 h-full w-full z-[14]"
        aria-hidden="true"
      >
        {scene.props
          .filter(p => p.glue === 'yarn_hanger')
          .map(p => (
            <g key={`yarn-${p.id}`}>
              <line
                x1={p.anchorX ?? p.x}
                y1={0}
                x2={p.x}
                y2={p.y - 26}
                stroke="#d95348"
                strokeWidth="2.8"
                strokeDasharray="6 3"
              />
              <circle cx={p.anchorX ?? p.x} cy={6} r="4.5" fill="#f4b63f" stroke="#5b3b1e" strokeWidth="1.5" />
            </g>
          ))}
      </svg>

      {/* Far Plane Terrain & Props */}
      {renderPlaneLayers('far', 'z-[6]')}
      {renderPlaneProps('far', 'z-[8]')}

      {/* Mid Plane Terrain & Props */}
      {renderPlaneLayers('mid', 'z-[10]')}
      {renderPlaneProps('mid', 'z-[12]')}

      {/* Optional Cast Puppets Slot (Story Stage) */}
      {children}

      {/* Front Plane Terrain & Props */}
      {renderPlaneLayers('front', 'z-[16]')}
      {renderPlaneProps('front', 'z-[18]')}

      {/* Live Cut-Paper Weather Overlay (Snowflakes, Tissue Rain, Autumn Leaves, Fireflies) */}
      {scene.weather && scene.weather !== 'clear' && (
        <svg
          viewBox="0 0 760 430"
          data-testid={`diorama-weather-layer-${scene.weather}`}
          className="pointer-events-none absolute inset-0 h-full w-full z-[21]"
          aria-hidden="true"
        >
          {Array.from({ length: 18 }, (_, idx) => {
            const t = calm ? 1.8 : wavePhase;
            const breezeDrift = (scene.breeze / 100) * 90;
            const seedX = (idx * 109 + 31) % 740;
            const seedY = (idx * 67 + 19) % 410;
            const speed = 18 + (idx % 5) * 9;

            if (scene.weather === 'snowflakes') {
              const y = (seedY + t * speed * 1.4) % 430;
              const x = (seedX + Math.sin(t * 1.3 + idx) * 18 + t * breezeDrift * 0.45 + 760) % 760;
              const r = 4 + (idx % 3) * 1.6;
              return (
                <g key={`wx-${idx}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t * 24 + idx * 35) % 360).toFixed(0)})`}>
                  <path
                    d={`M0 ${-r} V${r} M${-r} 0 H${r} M${(-r * 0.7).toFixed(1)} ${(-r * 0.7).toFixed(1)} L${(r * 0.7).toFixed(1)} ${(r * 0.7).toFixed(1)} M${(-r * 0.7).toFixed(1)} ${(r * 0.7).toFixed(1)} L${(r * 0.7).toFixed(1)} ${(-r * 0.7).toFixed(1)}`}
                    stroke="#fffaf0"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    opacity="0.92"
                  />
                </g>
              );
            }

            if (scene.weather === 'raindrops') {
              const y = (seedY + t * speed * 4.2) % 430;
              const slant = 6 + (scene.breeze / 100) * 14;
              const x = (seedX + t * slant * 2.2) % 760;
              return (
                <path
                  key={`wx-${idx}`}
                  d={`M ${x.toFixed(1)} ${y.toFixed(1)} Q ${(x + slant * 0.25).toFixed(1)} ${(y + 7).toFixed(1)} ${(x + slant * 0.5).toFixed(1)} ${(y + 14).toFixed(1)}`}
                  stroke={idx % 2 === 0 ? '#7ec4f2' : '#d8f1ff'}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  opacity="0.82"
                />
              );
            }

            if (scene.weather === 'autumn_leaves') {
              const y = (seedY + t * speed * 1.55) % 430;
              const x = (seedX + Math.sin(t * 1.6 + idx * 0.9) * 26 + t * breezeDrift * 0.6 + 760) % 760;
              const rot = (Math.sin(t * 2 + idx) * 40 + idx * 28) % 360;
              const leafColors = ['#e2574c', '#f07c38', '#f4b63f', '#b8422b'];
              const fill = leafColors[idx % leafColors.length];
              return (
                <g key={`wx-${idx}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`}>
                  <path
                    d="M-7 0 Q0 -6 8 0 Q0 6 -7 0 Z"
                    fill={fill}
                    stroke="#2b2a33"
                    strokeWidth="1.1"
                    opacity="0.92"
                  />
                </g>
              );
            }

            // fireflies
            const x = (seedX + Math.sin(t * 0.9 + idx * 1.1) * 28 + 760) % 760;
            const y = (seedY + Math.cos(t * 1.1 + idx * 0.7) * 22 + 430) % 430;
            const pulse = 0.45 + 0.5 * Math.abs(Math.sin(t * 2.1 + idx));
            return (
              <g key={`wx-${idx}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <circle r="8.5" fill="#ffe17d" opacity={(pulse * 0.32).toFixed(2)} />
                <circle r="3.2" fill="#fff7cc" opacity={pulse.toFixed(2)} />
              </g>
            );
          })}
        </svg>
      )}

      {/* Live Falling Craft Debris (Felt Fuzz, Cardboard Flutes, Paper Scraps, Glitter) */}
      {debris.length > 0 && (
        <svg
          viewBox="0 0 760 430"
          className="pointer-events-none absolute inset-0 h-full w-full z-[22]"
          aria-hidden="true"
        >
          {debris
            .filter(d => !d.stuckToPropId)
            .map(d => (
              <g key={d.id} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) rotate(${d.rotation.toFixed(0)})`}>
                {d.kind === 'felt_fuzz' ? (
                  <circle r={d.size * 0.65} fill={d.color} opacity="0.88" />
                ) : d.kind === 'glitter' ? (
                  <polygon points="0,-5 2,-1 5,0 2,1 0,5 -2,1 -5,0 -2,-1" fill="#ffe17d" />
                ) : (
                  <rect
                    x={-d.size / 2}
                    y={-d.size / 3}
                    width={d.size}
                    height={d.size * 0.66}
                    rx="1.5"
                    fill={d.color}
                    stroke="#2b2a33"
                    strokeWidth="0.8"
                  />
                )}
              </g>
            ))}
        </svg>
      )}

      {/* Inner Shadowbox Wooden Rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[24] rounded-xl shadow-[inset_0_0_26px_rgba(30,18,8,0.42)]"
      />

      {/* Optional Pleated Berry-Red Theatre Curtains & Brass Brads */}
      {showCurtains && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[26] w-5 sm:w-7 border-r-2 border-[#9d2921] shadow-[3px_0_8px_rgba(43,42,51,0.3)]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #cf463c 0px, #e2574c 6px, #b8372e 10px)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-[26] w-5 sm:w-7 border-l-2 border-[#9d2921] shadow-[-3px_0_8px_rgba(43,42,51,0.3)]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #b8372e 0px, #e2574c 4px, #cf463c 10px)',
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[28]">
            <div className="h-3.5 bg-[#c83f35] border-b border-[#9d2921] flex items-center justify-around px-8">
              <span className="dw-brad" />
              <span className="dw-brad" />
              <span className="dw-brad" />
              <span className="dw-brad" />
            </div>
            <div className="dw-curtain-valance" />
          </div>
        </>
      )}
    </div>
  );
}
