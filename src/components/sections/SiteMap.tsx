"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { revealLines } from "@/lib/reveal";
import { homes } from "@/data/homes";
import { lots, lotPrice, siteMap, type Lot } from "@/data/lots";
import { formatPrice, site } from "@/data/site";
import Accent from "@/components/ui/Accent";
import SiteMapDrawing from "@/components/ui/SiteMapDrawing";
import StatBlock from "@/components/ui/StatBlock";

const copy = site.siteMap;
const modelName = (lot: Lot) => homes.find((h) => h.id === lot.model)?.name ?? lot.model;

const describe = (lot: Lot) =>
  `${copy.lotLabel(lot.id)}, ${modelName(lot)}, ${lot.plotSize} m², ${copy.status[lot.status]}, ${formatPrice(lotPrice(lot))}`;

const SWATCH: Record<Lot["status"], string> = {
  available: "bg-accent",
  reserved: "bg-line",
  sold: "bg-ink/15",
};

function Swatch({ status }: { status: Lot["status"] }) {
  return (
    <span aria-hidden="true" className={`relative grid size-3.5 place-items-center rounded-[4px] ${SWATCH[status]}`}>
      {status === "reserved" && <span className="size-1 rounded-full bg-ink-soft" />}
    </span>
  );
}

/** White card above (or below, near the top edge) the lot, kept inside the map horizontally. */
function LotTooltip({ lot }: { lot: Lot }) {
  const { width, height } = siteMap.viewBox;
  const left = (lot.x / width) * 100;
  const top = (lot.y / height) * 100;
  const below = top < 35;
  const shiftX = left < 12 ? "-12%" : left > 88 ? "-88%" : "-50%";
  const shiftY = below ? "28px" : "calc(-100% - 28px)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 w-56 animate-[fade-in_0.25s_ease-out] rounded-[18px] bg-surface p-4 shadow-float"
      style={{ left: `${left}%`, top: `${top}%`, transform: `translate(${shiftX}, ${shiftY})` }}
    >
      <div className="flex items-center justify-between">
        <span className="text-small text-ink-soft">{copy.lotLabel(lot.id)}</span>
        <span className="inline-flex items-center gap-1.5 text-small font-medium">
          <Swatch status={lot.status} />
          {copy.status[lot.status]}
        </span>
      </div>
      <p className="mt-2 text-[17px] font-medium tracking-[-0.01em]">{modelName(lot)}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-sm">
        <div>
          <dt className="text-small text-ink-soft">{copy.plotLabel}</dt>
          <dd>{lot.plotSize} m²</dd>
        </div>
        <div>
          <dt className="text-small text-ink-soft">{copy.priceLabel}</dt>
          <dd>{formatPrice(lotPrice(lot))}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function SiteMap() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const activeLot = lots.find((l) => l.id === active);

  // Escape closes the tooltip.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealLines(q("[data-headline]")[0], root.current!, "top 75%");
        gsap.from(q("[data-legend]"), {
          opacity: 0,
          y: 16,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });

        // The lane draws itself, trees pop in, then the lots appear.
        const lanes = q("[data-lane]") as unknown as SVGPathElement[];
        lanes.forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        });
        gsap
          .timeline({ scrollTrigger: { trigger: q("[data-map]")[0], start: "top 75%", once: true } })
          .to(lanes, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 0)
          .from(q("[data-lake]"), { opacity: 0, duration: 1 }, 0.3)
          .from(
            q("[data-tree]"),
            { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: { each: 0.006, from: "random" } },
            0.4,
          )
          .from(
            q("[data-lot]"),
            { scale: 0.4, opacity: 0, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.035 },
            1.4,
          );

        // Stats count up from zero. We write into React's text node so it keeps ownership.
        q("[data-count-to]").forEach((el, i) => {
          const node = el.firstChild;
          const target = Number(el.dataset.countTo);
          if (!node) return;
          const state = { v: 0 };
          gsap.to(state, {
            v: target,
            duration: 1.6,
            delay: i * 0.1,
            ease: "power2.out",
            onUpdate: () => void (node.nodeValue = String(Math.round(state.v))),
            scrollTrigger: { trigger: q("[data-stats]")[0], start: "top 95%", once: true },
          });
          node.nodeValue = "0"; // start at zero until the stats scroll into view
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(q("[data-headline], [data-legend], [data-map], [data-stats]"), {
          opacity: 0,
          duration: 0.6,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="site-map" aria-labelledby="site-map-title" className="py-(--section-y)">
      <div className="container-site">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="site-map-title" data-headline className="text-h2">
            <Accent text={copy.headline} />
          </h2>
          <ul data-legend className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
            {(Object.keys(copy.status) as Lot["status"][]).map((status) => (
              <li key={status} className="inline-flex items-center gap-2">
                <Swatch status={status} />
                {copy.status[status]}
              </li>
            ))}
          </ul>
        </div>

        {/* On small screens the map keeps its size and scrolls sideways. */}
        <div
          data-map
          className="no-scrollbar -mx-(--gutter) mt-10 overflow-x-auto px-(--gutter) lg:mx-0 lg:mt-14 lg:overflow-visible lg:px-0"
          // Tapping the map background (not a lot) closes the tooltip.
          onClick={(e) => {
            if (!(e.target as Element).closest(".lot-hit")) setActive(null);
          }}
        >
          <div className="relative min-w-[880px] lg:min-w-0">
            <SiteMapDrawing label={copy.mapLabel} active={active} onActivate={setActive} describe={describe} />
            {activeLot && <LotTooltip key={activeLot.id} lot={activeLot} />}
          </div>
        </div>

        <dl
          data-stats
          aria-label={copy.statsLabel}
          className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 lg:mt-20 lg:grid-cols-4 lg:gap-x-10"
        >
          {site.stats.map((stat) => (
            <StatBlock key={stat.label} value={stat.value} unit={stat.unit} label={stat.label} />
          ))}
        </dl>
        <a
          className="mt-6 inline-flex min-h-11 items-center text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
          href="https://www.sharafnaai.dev/projects/thornfield-woods"
        >
          {copy.caseStudy}
        </a>
      </div>
    </section>
  );
}
