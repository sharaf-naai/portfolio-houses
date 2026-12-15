"use client";

import { useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { revealLines } from "@/lib/reveal";
import { location } from "@/data/location";
import Accent from "@/components/ui/Accent";
import LocationMap from "@/components/ui/LocationMap";

const { map, home } = location;
const pct = (x: number, y: number) => ({
  left: `${(x / map.width) * 100}%`,
  top: `${(y / map.height) * 100}%`,
});

/** Small white label above a point on the map. */
function MapLabel({
  x,
  y,
  children,
  strong,
}: {
  x: number;
  y: number;
  children: ReactNode;
  strong?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -translate-y-[calc(100%+18px)] ${
        // Keep labels near the right edge inside the map.
        x / map.width > 0.78 ? "-translate-x-[85%]" : "-translate-x-1/2"
      } rounded-full bg-surface px-3 py-1.5 text-[12px] whitespace-nowrap shadow-float sm:text-sm ${
        strong
          ? "font-medium text-ink"
          : "animate-[fade-in_0.3s_ease-out] text-ink"
      }`}
      style={pct(x, y)}
    >
      {children}
    </span>
  );
}

export default function Location() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(location.places[0].id);
  const activePlace = location.places.find((p) => p.id === active);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealLines(q("[data-headline]")[0], root.current!, "top 75%");
        gsap.from(q("[data-intro], [data-place]"), {
          opacity: 0,
          y: 20,
          stagger: 0.06,
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            once: true,
          },
        });

        // Map: photo-style clip reveal, then roads draw, the forest grows, pins drop in.
        const roads = q(
          "[data-loc-road], [data-loc-line]",
        ) as unknown as SVGPathElement[];
        roads.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, {
            strokeDasharray: path.hasAttribute("data-loc-line")
              ? "2 6"
              : length,
            strokeDashoffset: length,
          });
        });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: q("[data-map-card]")[0],
              start: "top 75%",
              once: true,
            },
          })
          .from(
            q("[data-map-card]"),
            { clipPath: "inset(8% 8% 8% 8% round 24px)", duration: 1.2 },
            0,
          )
          .from(
            q("[data-map-card] svg"),
            { scale: 1.08, duration: 1.4, transformOrigin: "50% 50%" },
            0,
          )
          .to(
            roads,
            { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" },
            0.3,
          )
          .from(
            q("[data-loc-lake], [data-loc-block]"),
            { opacity: 0, duration: 0.8, stagger: 0.03 },
            0.5,
          )
          .from(
            q("[data-loc-tree]"),
            {
              scale: 0,
              opacity: 0,
              transformOrigin: "50% 50%",
              duration: 0.6,
              stagger: { each: 0.008, from: "center" },
            },
            0.4,
          )
          .from(
            q("[data-loc-home]"),
            { scale: 0, transformOrigin: "50% 50%", duration: 0.8 },
            0.9,
          )
          .from(
            q("[data-loc-pin]"),
            { y: -12, opacity: 0, duration: 0.6, stagger: 0.08 },
            1.3,
          )
          .from(q("[data-map-label]"), { opacity: 0, duration: 0.5 }, 1.6);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(
          q("[data-headline], [data-intro], [data-places], [data-map-card]"),
          {
            opacity: 0,
            duration: 0.6,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: root.current,
              start: "top 75%",
              once: true,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="location"
      aria-labelledby="location-title"
      className="scroll-mt-4 pb-(--section-y)"
    >
      <div className="container-site grid gap-12 border-t border-line pt-(--section-y) lg:grid-cols-12 lg:gap-16">
        {/* Mobile: "contents" lets the map sit between the intro and the list (map first, so taps show on it). */}
        <div className="max-lg:contents lg:col-span-5">
          <div>
            <h2
              id="location-title"
              data-headline
              className="text-h2 text-balance"
            >
              <Accent text={location.headline} />
            </h2>
            <p data-intro className="mt-6 max-w-md text-pretty text-ink-soft">
              {location.intro}
            </p>
          </div>

          <ul
            data-places
            aria-label={location.listLabel}
            className="border-t border-line max-lg:order-3 lg:mt-10"
          >
            {location.places.map((p) => {
              const on = p.id === active;
              return (
                <li key={p.id} data-place className="border-b border-line">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(p.id)}
                    onMouseEnter={() => setActive(p.id)}
                    onFocus={() => setActive(p.id)}
                    className="group flex w-full items-center gap-4 py-4 text-left"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2.5 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-accent ring-4 ring-accent/30" : "bg-line group-hover:bg-ink/25"}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{p.name}</span>
                      <span className="mt-0.5 block text-small text-ink-soft">
                        {p.detail}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-[26px] leading-none font-light tracking-[-0.02em]">
                        {p.minutes}
                        <span className="ml-1 text-small text-ink-soft">
                          {location.minutesUnit}
                        </span>
                      </span>
                      <span className="mt-1 block text-small text-ink-soft">
                        {location.modes[p.mode]}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="max-lg:order-2 lg:col-span-7">
          {/* Sticky on desktop so the map stays beside the list. */}
          <div
            data-map-card
            className="relative overflow-hidden rounded-card lg:sticky lg:top-[calc(var(--nav-h)+40px)]"
          >
            <LocationMap active={active} />
            <div data-map-label>
              <MapLabel x={home.x} y={home.y} strong>
                {home.name}
              </MapLabel>
              {activePlace?.pin && (
                <MapLabel
                  key={activePlace.id}
                  x={activePlace.pin.x}
                  y={activePlace.pin.y}
                >
                  {activePlace.name}
                  <span className="ml-1.5 text-ink-soft">
                    {activePlace.minutes} {location.minutesUnit}
                  </span>
                </MapLabel>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
