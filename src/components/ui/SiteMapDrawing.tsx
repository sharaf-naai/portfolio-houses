"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { lots, siteMap, type Lot } from "@/data/lots";
import { lanePath, trees } from "@/lib/siteMapGeometry";

type SiteMapDrawingProps = {
  label: string;
  active: number | null;
  onActivate: (id: number | null) => void;
  /** Accessible description of a lot (number, model, plot, status, price). */
  describe: (lot: Lot) => string;
};

const LOT_FILL: Record<Lot["status"], string> = {
  available: "fill-accent",
  reserved: "fill-line",
  sold: "fill-ink/15",
};

export default function SiteMapDrawing({ label, active, onActivate, describe }: SiteMapDrawingProps) {
  const { width, height } = siteMap.viewBox;
  const half = siteMap.lotSize / 2;

  const onKeyDown = (id: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActivate(id);
    }
  };
  const mouseOnly = (fn: () => void) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") fn();
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="group"
      aria-label={label}
      className="block h-auto w-full overflow-hidden rounded-card"
    >
      {/* Ground */}
      <rect width={width} height={height} className="fill-surface" />
      <rect width={width} height={height} className="fill-moss/10" />

      {/* Lake */}
      <path
        data-lake
        d={siteMap.lake}
        className="fill-lake stroke-ink-soft/40"
        strokeWidth={1.5}
        strokeDasharray="6 6"
        vectorEffect="non-scaling-stroke"
      />

      {/* Trees */}
      <g aria-hidden="true">
        {trees.map((t, i) => (
          <circle key={i} data-tree cx={t.x} cy={t.y} r={t.r} className="fill-moss" fillOpacity={t.opacity} />
        ))}
      </g>

      {/* Lane: a soft-white band with a subtle edge */}
      <g fill="none" strokeLinecap="round" aria-hidden="true">
        <path data-lane d={lanePath} className="stroke-line" strokeWidth={42} />
        <path data-lane d={lanePath} className="stroke-surface" strokeWidth={36} />
      </g>

      {/* Lots */}
      {lots.map((lot) => {
        const on = lot.id === active;
        return (
          <g key={lot.id} transform={`translate(${lot.x} ${lot.y})`}>
            <g data-lot>
              <g className={`transition-transform duration-300 ease-(--ease-out) [transform-box:fill-box] origin-center ${on ? "scale-125" : ""}`}>
                <rect
                  x={-half}
                  y={-half}
                  width={siteMap.lotSize}
                  height={siteMap.lotSize}
                  rx={8}
                  role="button"
                  tabIndex={0}
                  aria-label={describe(lot)}
                  aria-pressed={on}
                  onPointerEnter={mouseOnly(() => onActivate(lot.id))}
                  onPointerLeave={mouseOnly(() => onActivate(null))}
                  onFocus={() => onActivate(lot.id)}
                  onBlur={() => onActivate(null)}
                  onClick={() => onActivate(lot.id)}
                  onKeyDown={onKeyDown(lot.id)}
                  className={`lot-hit cursor-pointer ${LOT_FILL[lot.status]} ${on ? "stroke-ink" : ""}`}
                  strokeWidth={on ? 1.5 : 0}
                  vectorEffect="non-scaling-stroke"
                />
                {lot.status === "reserved" && (
                  <circle r={4} className="pointer-events-none fill-ink-soft" aria-hidden="true" />
                )}
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
