"use client";

import type { KeyboardEvent } from "react";
import type { Room } from "@/data/floorplan";

// Walls of The Hawthorn (2px). Gaps in the lines are door openings.
const WALLS = [
  // Outer walls, with the front door gap at the bottom of the hall.
  "M525 650 H950 V50 H50 V650 H475",
  // Kitchen | living: a half wall, the rest is open plan.
  "M50 290 H250",
  // Left rooms | hall (doors to kitchen and living room).
  "M440 50 V225 M440 275 V450 M440 500 V650",
  // Bathroom | hall.
  "M440 200 H490 M540 200 H590",
  // Bathroom | bedroom 2, and bedroom 2 | bedroom 3.
  "M590 50 V300 M770 50 V300",
  // Bedrooms | corridor.
  "M590 300 H620 M670 300 H800 M850 300 H950",
  // Corridor | main bathroom and main bedroom.
  "M590 390 H880 M930 390 H950",
  // Hall | main bathroom, and the en-suite wall.
  "M590 390 V650 M740 390 V560 M740 610 V650",
];

// Door leaves and swings (1px): a straight leaf plus a quarter arc.
const DOORS = [
  "M475 650 V600 A50 50 0 0 1 525 650", // front door
  "M440 225 H390 A50 50 0 0 0 440 275", // kitchen
  "M440 450 H390 A50 50 0 0 0 440 500", // living room
  "M540 200 V150 A50 50 0 0 0 490 200", // bathroom
  "M620 300 V250 A50 50 0 0 1 670 300", // bedroom 2
  "M800 300 V250 A50 50 0 0 1 850 300", // bedroom 3
  "M930 390 V440 A50 50 0 0 1 880 390", // main bedroom
  "M740 560 H690 A50 50 0 0 0 740 610", // en-suite
];

// Windows (1px): a thin line just inside the outer wall.
const WINDOWS = [
  "M110 57 H380",
  "M57 340 V600",
  "M620 57 H740 M800 57 H920",
  "M943 440 V610",
  "M110 643 H380",
];

type FloorPlanDrawingProps = {
  rooms: Room[];
  active: string;
  onSelect: (id: string) => void;
  label: string;
  viewBox: string;
};

export default function FloorPlanDrawing({ rooms, active, onSelect, label, viewBox }: FloorPlanDrawingProps) {
  const onKeyDown = (id: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <svg viewBox={viewBox} role="group" aria-label={label} className="block h-auto w-full">
      {/* Fern fills (fade with CSS opacity) */}
      {rooms.map((room) => (
        <path
          key={room.id}
          d={room.shape}
          aria-hidden="true"
          className={`fill-accent transition-opacity duration-500 ${room.id === active ? "opacity-85" : "opacity-0"}`}
        />
      ))}

      {/* Walls, doors, windows */}
      <g fill="none" stroke="var(--bg)" strokeLinecap="square" aria-hidden="true" className="pointer-events-none">
        <path d={WALLS.join(" ")} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path d={DOORS.join(" ")} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeOpacity={0.7} />
        <path d={WINDOWS.join(" ")} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeOpacity={0.5} />
      </g>

      {/* Room names (hidden on small screens, where the pills do the job) */}
      <g aria-hidden="true" className="pointer-events-none max-lg:hidden" textAnchor="middle">
        {rooms.map((room) => {
          const on = room.id === active;
          return (
            <text key={room.id} x={room.label.x} y={room.label.y} className={on ? "fill-ink" : "fill-bg/70"}>
              <tspan fontSize={17} fontWeight={500}>
                {room.name}
              </tspan>
              <tspan x={room.label.x} dy={22} fontSize={14} className={on ? "fill-ink/70" : "fill-bg/45"}>
                {room.area} m²
              </tspan>
            </text>
          );
        })}
      </g>

      {/* Interactive room shapes, on top: hover, click, or keyboard. */}
      {rooms.map((room) => (
        <path
          key={room.id}
          id={`room-${room.id}`}
          d={room.shape}
          role="button"
          tabIndex={0}
          aria-pressed={room.id === active}
          aria-label={`${room.name}, ${room.area} m²`}
          onClick={() => onSelect(room.id)}
          onMouseEnter={() => onSelect(room.id)}
          onKeyDown={onKeyDown(room.id)}
          className="room-hit cursor-pointer fill-transparent"
        />
      ))}
    </svg>
  );
}
