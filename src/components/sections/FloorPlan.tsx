"use client";

import { useEffect, useRef, useState } from "react";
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
  const pillRow = useRef<HTMLDivElement>(null);

  // Autoplay: cycle through the rooms while the section is on screen, until the
  // visitor hovers, clicks or focuses anything in the plan or the pills.
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const playing = auto && inView;
  const choose = (id: string) => {
    setAuto(false);
    setActive(id);
  };

  useEffect(() => {
    if (!auto || prefersReducedMotion() || !root.current) return;
    // "In view" = the section crosses the middle band of the screen (works for any section height).
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "-35% 0px -35% 0px",
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, [auto]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setActive((current) => {
        const i = rooms.findIndex((r) => r.id === current);
        return rooms[(i + 1) % rooms.length].id;
      });
    }, floorplan.autoplaySeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, active]);

  // Mobile: keep the active pill visible in the scrolling row (sideways only, never the page).
  useEffect(() => {
    const row = pillRow.current;
    const pill = row?.querySelector<HTMLElement>(`[data-pill-id="${active}"]`);
    if (!row || !pill || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: pill.offsetLeft - row.clientWidth / 2 + pill.clientWidth / 2, behavior: "smooth" });
  }, [active]);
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
      <div data-shell className="on-dark rounded-card bg-dark py-(--section-y) text-bg">
        <div className="container-site">
          <h2 id="floor-plan-title" data-headline className="text-h2">
            <Accent text={copy.headline} />
          </h2>

          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
            {/* Plan + room pills */}
            {/* min-w-0: lets the pill row scroll instead of widening the grid on mobile. */}
            {/* Any keyboard focus in the plan or pills counts as choosing: autoplay stops. */}
            <div className="min-w-0 lg:col-span-7" onFocusCapture={() => setAuto(false)}>
              <div data-plan>
                <FloorPlanDrawing
                  rooms={rooms}
                  active={active}
                  onSelect={choose}
                  label={copy.planLabel}
                  viewBox={floorplan.viewBox}
                />
              </div>

              <div
                ref={pillRow}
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
                      data-pill-id={r.id}
                      type="button"
                      aria-pressed={on}
                      onClick={(e) => {
                        choose(r.id);
                        // Mobile: the row scrolls, so bring a half-hidden pill into view.
                        e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                      }}
                      onMouseEnter={() => choose(r.id)}
                      className={`relative h-10 shrink-0 overflow-hidden rounded-full px-4 text-sm font-medium whitespace-nowrap ${
                        on ? "bg-accent text-ink" : "border border-bg/15 text-bg/80 hover:border-bg/35"
                      }`}
                    >
                      {r.name}
                      <span className={`ml-1.5 font-normal ${on ? "text-ink/60" : "text-bg/45"}`}>{r.area} m²</span>
                      {/* Autoplay timer: a thin line that fills until the next room. */}
                      {on && playing && (
                        <span
                          key={active}
                          aria-hidden="true"
                          className="absolute inset-x-4 bottom-1.5 h-px origin-left animate-[grow-x_linear_forwards] bg-ink/40"
                          style={{ animationDuration: `${floorplan.autoplaySeconds}s` }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photo of the selected room */}
            <div
              data-photo-frame
              className="relative aspect-[4/3] overflow-hidden rounded-card bg-dark-deep lg:col-span-5 lg:aspect-auto lg:min-h-[520px]"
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
                // Quiet while autoplaying, so screen readers aren't interrupted every few seconds.
                aria-live={playing ? "off" : "polite"}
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
