"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { revealLines } from "@/lib/reveal";
import { floorplan } from "@/data/floorplan";
import { site } from "@/data/site";
import Accent from "@/components/ui/Accent";
import FloorPlanDrawing from "@/components/ui/FloorPlanDrawing";

const { rooms } = floorplan;
const copy = site.floorPlan;

export default function FloorPlan() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(floorplan.defaultRoom);
  const room = rooms.find((r) => r.id === active) ?? rooms[0];
  const shown = useRef(active);
  const topZ = useRef(1);

  // ---------- Entrance ----------
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      const enter = { trigger: root.current, start: "top 55%", once: true };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The dark container opens out to its full size as it scrolls in.
        gsap.fromTo(
          q("[data-shell]"),
          { clipPath: "inset(5% 3% 5% 3% round 48px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: true },
          },
        );
        revealLines(q("[data-headline]")[0], root.current!, "top 55%");
        gsap.from(q("[data-plan]"), { opacity: 0, y: 40, duration: 1.2, delay: 0.2, scrollTrigger: enter });
        gsap.from(q("[data-pill]"), { opacity: 0, y: 16, stagger: 0.04, delay: 0.4, scrollTrigger: enter });
        gsap
          .timeline({ delay: 0.3, scrollTrigger: enter })
          .fromTo(
            q("[data-photo-frame]"),
            { clipPath: "inset(100% 0% 0% 0% round 24px)" },
            { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.3, ease: "power3.inOut" },
          )
          .from(q("[data-photo-zoom]"), { scale: 1.08, duration: 1.6 }, 0);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(q("[data-headline], [data-plan], [data-pill], [data-photo-frame]"), {
          opacity: 0,
          duration: 0.6,
          ease: "none",
          scrollTrigger: enter,
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // ---------- Switching rooms ----------
  useGSAP(
    () => {
      if (shown.current === active) return;
      shown.current = active;

      const q = gsap.utils.selector(root);
      const photos = q("[data-room-photo]");
      const incoming = photos.find((p) => p.dataset.roomPhoto === active);
      if (!incoming) return;
      const reduce = prefersReducedMotion();

      // The new photo fades in on top; once it's fully in, the photos below it are hidden.
      // (Comparing z-index keeps fast hovering safe: an older fade never hides a newer photo.)
      const z = ++topZ.current;
      gsap.set(incoming, { zIndex: z });
      gsap.fromTo(
        incoming,
        { opacity: 0 },
        {
          opacity: 1,
          duration: reduce ? 0.3 : 0.6,
          ease: "power2.out",
          overwrite: true,
          onComplete: () => {
            gsap.set(
              photos.filter((p) => p !== incoming && Number(p.style.zIndex || 0) < z),
              { opacity: 0 },
            );
          },
        },
      );
      if (!reduce) {
        gsap.fromTo(incoming.querySelector("img"), { scale: 1.06 }, { scale: 1, duration: 1.2, overwrite: true });
      }
      gsap.fromTo(q("[data-room-label]"), { opacity: 0, y: reduce ? 0 : 8 }, { opacity: 1, y: 0, duration: 0.5, overwrite: true });
    },
    { scope: root, dependencies: [active] },
  );

  return (
    <section ref={root} id="floor-plan" aria-labelledby="floor-plan-title" className="px-(--frame)">
      <div data-shell className="rounded-card bg-pine py-(--section-y) text-bg">
        <div className="container-site">
          <h2 id="floor-plan-title" data-headline className="text-h2">
            <Accent text={copy.headline} />
          </h2>

          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            {/* Plan + room pills */}
            {/* min-w-0: lets the pill row scroll instead of widening the grid on mobile. */}
            <div className="min-w-0 lg:col-span-7">
              <div data-plan>
                <FloorPlanDrawing
                  rooms={rooms}
                  active={active}
                  onSelect={setActive}
                  label={copy.planLabel}
                  viewBox={floorplan.viewBox}
                />
              </div>

              <div
                role="group"
                aria-label={copy.roomsLabel}
                className="no-scrollbar -mx-(--gutter) mt-8 flex scroll-px-(--gutter) gap-2 overflow-x-auto px-(--gutter) lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
              >
                {rooms.map((r) => {
                  const on = r.id === active;
                  return (
                    <button
                      key={r.id}
                      data-pill
                      type="button"
                      aria-pressed={on}
                      onClick={(e) => {
                        setActive(r.id);
                        // Mobile: the row scrolls, so bring a half-hidden pill into view.
                        e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                      }}
                      onMouseEnter={() => setActive(r.id)}
                      className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap ${
                        on ? "bg-fern text-ink" : "border border-bg/15 text-bg/80 hover:border-bg/35"
                      }`}
                    >
                      {r.name}
                      <span className={`ml-1.5 font-normal ${on ? "text-ink/60" : "text-bg/45"}`}>{r.area} m²</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photo of the selected room */}
            <div
              data-photo-frame
              className="relative aspect-[4/3] overflow-hidden rounded-card bg-pine-deep lg:col-span-5 lg:aspect-auto lg:min-h-[520px]"
            >
              {/* isolate: the photos' growing z-index stays inside this box, under the label. */}
              <div data-photo-zoom className="absolute inset-0 isolate">
                {rooms.map((r) => (
                  <div
                    key={r.id}
                    data-room-photo={r.id}
                    aria-hidden={r.id !== active}
                    className="absolute inset-0"
                    // Initial state only: GSAP owns opacity after the first switch.
                    style={{ opacity: r.id === floorplan.defaultRoom ? 1 : 0 }}
                  >
                    <Image src={r.image.src} alt={r.image.alt} fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
                  </div>
                ))}
              </div>
              <p
                data-room-label
                aria-live="polite"
                className="absolute bottom-4 left-4 z-10 rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink"
              >
                {room.name}
                <span className="ml-2 font-normal text-ink-soft">{room.area} m²</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
