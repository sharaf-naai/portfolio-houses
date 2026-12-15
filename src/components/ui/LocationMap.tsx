import { location, type Place } from "@/data/location";
import { forest } from "@/lib/locationGeometry";

type LocationMapProps = { active: string };

/** Illustrated area map. Decorative for screen readers: the journey list carries the content. */
export default function LocationMap({ active }: LocationMapProps) {
  const { map, home, townLabel } = location;
  const pins = location.places.filter((p): p is Place & { pin: { x: number; y: number } } => !!p.pin);
  const airportOn = active === "airport";

  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label={location.mapLabel} className="block h-auto w-full">
      <rect width={map.width} height={map.height} className="fill-surface" />
      <rect width={map.width} height={map.height} className="fill-moss/10" />

      {/* Rail line and motorway (thin, quiet) */}
      <path data-loc-line d={map.rail} fill="none" className="stroke-ink-soft/35" strokeWidth={1.5} strokeDasharray="2 6" strokeLinecap="round" />
      <g fill="none" strokeLinecap="round">
        <path data-loc-road d={map.motorway} className="stroke-line" strokeWidth={14} />
        <path data-loc-road d={map.motorway} className={airportOn ? "stroke-accent" : "stroke-surface"} strokeWidth={10} style={{ transition: "stroke 0.4s" }} />
      </g>

      {/* Lake */}
      <path data-loc-lake d={map.lake} className="fill-lake stroke-ink-soft/40" strokeWidth={1.5} strokeDasharray="6 6" />

      {/* Forest */}
      <g>
        {forest.map((t, i) => (
          <circle key={i} data-loc-tree cx={t.x} cy={t.y} r={t.r} className="fill-moss" fillOpacity={t.opacity} />
        ))}
      </g>

      {/* Town */}
      <g>
        {map.blocks.map(([x, y, w, h], i) => (
          <rect key={i} data-loc-block x={x} y={y} width={w} height={h} rx={4} className="fill-ink/10" />
        ))}
      </g>
      <text x={townLabel.x} y={townLabel.y} textAnchor="middle" className="fill-ink-soft text-[13px] tracking-[0.12em] uppercase">
        {townLabel.name}
      </text>

      {/* Valley road */}
      <g fill="none" strokeLinecap="round">
        <path data-loc-road d={map.road} className="stroke-line" strokeWidth={14} />
        <path data-loc-road d={map.road} className="stroke-surface" strokeWidth={10} />
      </g>

      {/* Airport arrow at the right edge */}
      <g data-loc-pin transform={`translate(${map.width - 18} 196)`} className={airportOn ? "fill-ink" : "fill-ink-soft"}>
        <text x={-14} y={-14} textAnchor="end" className="text-[12px] tracking-[0.08em] uppercase">
          {location.airportLabel} →
        </text>
      </g>

      {/* Place pins */}
      {pins.map((p) => {
        const on = p.id === active;
        return (
          <g key={p.id} transform={`translate(${p.pin.x} ${p.pin.y})`}>
            <g data-loc-pin>
              <g className={`origin-center transition-transform duration-500 ease-(--ease-out) [transform-box:fill-box] ${on ? "scale-150" : ""}`}>
                <circle r={9} className={on ? "fill-accent stroke-ink" : "fill-surface stroke-ink/60"} strokeWidth={1.5} />
                <circle r={3} className={on ? "fill-ink" : "fill-ink/60"} />
              </g>
            </g>
          </g>
        );
      })}

      {/* Thornfield Woods */}
      <g transform={`translate(${home.x} ${home.y})`}>
        <g data-loc-home>
          <circle r={22} className="fill-accent/45" />
          <circle r={13} className="fill-dark stroke-surface" strokeWidth={3} />
          <path d="M0 -6 L5 3 H-5 Z" className="fill-accent" />
        </g>
      </g>
    </svg>
  );
}
