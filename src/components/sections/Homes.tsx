"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { revealLines } from "@/lib/reveal";
import { scrollToId } from "@/lib/useLenis";
import { openPanel } from "@/lib/panel";
import { homes, type Home } from "@/data/homes";
import { availableByModel } from "@/data/lots";
import { formatPrice, site } from "@/data/site";
import Accent from "@/components/ui/Accent";
import ModelTabs from "@/components/ui/ModelTabs";
import Tag from "@/components/ui/Tag";
import { LinkButton } from "@/components/ui/Button";

const copy = site.homes;
const PANEL_ID = "homes-panel";

type SpecKey = "beds" | "baths" | "livingArea" | "plot";
type Countable = SpecKey | "price";

const display = (key: Countable, value: number) => (key === "price" ? formatPrice(value) : String(Math.round(value)));

/** In-page links scroll smoothly. */
const smooth = (href: string) => (e: MouseEvent) => {
  if (!href.startsWith("#")) return;
  e.preventDefault();
  scrollToId(href.slice(1));
};

export default function Homes() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const shown = useRef(0); // the model currently on screen (before the switch animation)
  const switchTl = useRef<gsap.core.Timeline | null>(null);
  const home: Home = homes[active];

  // ---------- Entrance ----------
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealLines(q("[data-headline]")[0], root.current!, "top 75%");
        gsap.from(q("[data-tabs]"), {
          opacity: 0,
          y: 20,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });

        // The panel rises in…
        gsap.from(q("[data-rise]"), {
          y: 120,
          opacity: 0,
          duration: 1.2,
          scrollTrigger: { trigger: q("[data-rise]")[0], start: "top 90%", once: true },
        });

        // …while the Story photos above lift away (scrubbed with the scroll).
        const storyPhotos = document.querySelector("#story [data-collage]");
        if (storyPhotos) {
          gsap.to(storyPhotos, {
            y: -140,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 30%", scrub: true },
          });
        }
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(q("[data-headline], [data-tabs], [data-rise]"), {
          opacity: 0,
          duration: 0.6,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // ---------- Switching models ----------
  useGSAP(
    () => {
      const from = shown.current;
      const to = active;
      if (from === to) return;
      shown.current = to;

      // Finish any switch still running so we always start from a clean state.
      switchTl.current?.progress(1).kill();

      const q = gsap.utils.selector(root);
      const photos = q("[data-model-photo]");
      const incoming = photos[to];
      const outgoing = photos[from];
      const reduce = prefersReducedMotion();
      const tl = gsap.timeline();
      switchTl.current = tl;

      gsap.set(photos, { zIndex: 0 });
      gsap.set(outgoing, { zIndex: 1 });
      gsap.set(incoming, { zIndex: 2, opacity: 1 });

      if (reduce) {
        tl.fromTo(incoming, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none" })
          .set(outgoing, { opacity: 0 })
          .fromTo(q("[data-swap]"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "none" }, 0);
        return;
      }

      // Photo: wipe in from the side we're moving towards, settle from a slight zoom,
      // and let the old photo fade out underneath.
      const forward = to > from;
      tl.fromTo(
        incoming,
        { clipPath: forward ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut" },
        0,
      )
        .fromTo(incoming.querySelector("img"), { scale: 1.08 }, { scale: 1, duration: 1.4 }, 0)
        .to(outgoing, { opacity: 0, duration: 0.5 }, 0.6)
        // Text swaps in.
        .fromTo(q("[data-swap]"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05 }, 0.1);

      // Numbers count from the old model's values to the new one's. We write into the
      // existing text node so React keeps ownership of it.
      q("[data-count]").forEach((el) => {
        const key = el.dataset.count as Countable;
        const state = { v: homes[from][key] };
        const node = el.firstChild;
        if (!node) return;
        // React already rendered the new value: start from the old one so it counts.
        node.nodeValue = display(key, homes[from][key]);
        tl.to(
          state,
          {
            v: homes[to][key],
            duration: 0.9,
            ease: "power2.out",
            onUpdate: () => {
              node.nodeValue = display(key, key === "price" ? Math.round(state.v / 1000) * 1000 : state.v);
            },
            onComplete: () => {
              node.nodeValue = display(key, homes[to][key]);
            },
          },
          0,
        );
      });
    },
    { scope: root, dependencies: [active] },
  );

  return (
    <section ref={root} id="homes" aria-labelledby="homes-title" className="py-(--section-y)">
      <div className="container-site">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="homes-title" data-headline className="text-h2">
            <Accent text={copy.headline} />
          </h2>
          <div data-tabs className="-mx-(--gutter) lg:mx-0">
            <ModelTabs
              label={copy.tabsLabel}
              items={homes}
              active={active}
              onChange={setActive}
              panelId={PANEL_ID}
              className="scroll-px-(--gutter) px-(--gutter) lg:px-0"
            />
          </div>
        </div>

        <div
          data-rise
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={`tab-${home.id}`}
          className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-12 lg:gap-6"
        >
          {/* Photos, stacked: the active one is wiped in on top. */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:col-span-7 lg:aspect-auto lg:min-h-[560px]">
            {homes.map((h, i) => (
              <div
                key={h.id}
                data-model-photo
                aria-hidden={i !== active}
                className="absolute inset-0"
                // Initial state only: GSAP owns opacity after the first switch.
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <Image
                  src={h.image.src}
                  alt={h.image.alt}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>

          {/* Spec panel */}
          <div className="flex flex-col rounded-card bg-surface p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div data-swap>
              <Tag>{copy.available(availableByModel[home.id])}</Tag>
            </div>
            <h3 data-swap className="mt-5 text-h3">
              {home.name}
            </h3>
            <p data-swap className="mt-3 max-w-[40ch] text-pretty text-ink-soft">
              {home.description}
            </p>

            <dl className="mt-8 grid grid-cols-2 border-t border-line">
              {copy.specs.map((spec, i) => (
                <div
                  key={spec.key}
                  className={`border-b border-line py-5 ${i % 2 === 0 ? "border-r pr-4" : "pl-5"}`}
                >
                  <dt className="text-small text-ink-soft">{spec.label}</dt>
                  <dd className="mt-1 font-display text-h3 font-light tracking-[-0.02em]">
                    <span data-count={spec.key}>{display(spec.key as SpecKey, home[spec.key as SpecKey])}</span>
                    {spec.unit && <span className="ml-1 text-[0.6em] text-ink-soft">{spec.unit}</span>}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-auto pt-8">
              <p className="text-small text-ink-soft">{copy.priceLabel}</p>
              <p className="mt-1 font-display text-h2 font-light tracking-[-0.02em]">
                <span data-count="price">{display("price", home.price)}</span>
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <LinkButton
                  href={copy.cta.href}
                  onClick={(e) => {
                    e.preventDefault();
                    openPanel("visit", { model: home.id });
                  }}
                >
                  {copy.cta.label}
                </LinkButton>
                <a
                  href={copy.floorPlan.href}
                  onClick={smooth(copy.floorPlan.href)}
                  className="group inline-flex items-center gap-1.5 text-[15px] font-medium"
                >
                  {copy.floorPlan.label}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
