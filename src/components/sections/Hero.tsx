"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onLoaderDone } from "@/lib/loaderState";
import { site } from "@/data/site";
import Accent from "@/components/ui/Accent";
import SearchRow from "@/components/ui/SearchRow";
import PriceCard from "@/components/ui/PriceCard";

const { hero } = site;

/** How small the photo gets at the end of the pinned scroll (desktop). */
const PHOTO_END_SCALE = 0.74;
const RADIUS = 24;

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const html = document.documentElement;
      const reduce = prefersReducedMotion();

      // ---------- Intro (after the loader) ----------
      // [data-intro-hide] elements are hidden by CSS until this point (no flash before hydration).
      const hidden = q("[data-intro-hide]");
      gsap.set(hidden, { opacity: 0 });
      html.removeAttribute("data-intro");

      const playIntro = () => {
        if (reduce) {
          gsap.to(hidden, { opacity: 1, duration: 0.6, ease: "none", stagger: 0.05 });
          return;
        }
        // Headline and photo become visible at once: their own masks/clips hide them.
        gsap.set(q("[data-headline], [data-reveal]"), { opacity: 1 });
        const split = SplitText.create(q("[data-headline]"), { type: "lines", mask: "lines" });
        const rise = (y: number) => [{ opacity: 0, y }, { opacity: 1, y: 0 }] as const;
        gsap
          .timeline({ onComplete: () => split.revert() })
          // Photo opens from the centre while easing back from a slight zoom.
          .fromTo(
            q("[data-reveal]"),
            { clipPath: `inset(42% 38% 42% 38% round ${RADIUS}px)` },
            { clipPath: `inset(0% 0% 0% 0% round ${RADIUS}px)`, duration: 1.4, ease: "power3.inOut" },
            0,
          )
          .fromTo(q("[data-reveal-img]"), { scale: 1.08 }, { scale: 1, duration: 1.8 }, 0)
          .fromTo(q("[data-panel-bg]"), ...rise(40), 0.7)
          .fromTo(split.lines, { yPercent: 100 }, { yPercent: 0, stagger: 0.08 }, 0.85)
          .fromTo(q("[data-card-fade]"), rise(24)[0], { ...rise(24)[1], stagger: 0.08 }, 1.0)
          .fromTo(q("[data-price-inner]"), ...rise(24), 1.15);
      };
      const stopWaiting = onLoaderDone(playIntro);

      // ---------- Scroll ----------
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
          desktopStill: "(min-width: 1024px) and (prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const still = Boolean(ctx.conditions?.desktopStill);
          if (ctx.conditions?.mobile) {
            // Stacked layout: just a light parallax on the photo.
            gsap.fromTo(
              q("[data-parallax]"),
              { yPercent: -5 },
              {
                yPercent: 5,
                ease: "none",
                scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
              },
            );
            return;
          }

          // Desktop: pin for one screen. The photo shrinks to the right while the white
          // card's background grows (clip-path) to fill the left column.
          // With reduced motion the same timeline is simply shown at its end state.
          const [stage] = q("[data-stage]");
          const [panel] = q("[data-panel-bg]");
          const [content] = q("[data-content]");

          const geo = () => {
            const W = stage.clientWidth;
            const H = stage.clientHeight;
            const panelW = panel.offsetWidth;
            const inset = content.offsetLeft;
            return { W, H, panelW, inset, cw: content.offsetWidth, ch: content.offsetHeight };
          };

          // The photo is scaled uniformly, then cropped on the left so its visible
          // width matches the panel. Radius is divided by the scale so it stays 24px on screen.
          const photoEndClip = () => {
            const { W, panelW } = geo();
            const left = (1 - panelW / (W * PHOTO_END_SCALE)) * 100;
            return `inset(0% 0% 0% ${left}% round ${RADIUS / PHOTO_END_SCALE}px)`;
          };

          // The panel starts clipped to the card's rectangle in the bottom-left corner.
          const panelStartClip = () => {
            const { H, panelW, inset, cw, ch } = geo();
            return `inset(${H - inset - ch}px ${panelW - inset - cw}px ${inset}px ${inset}px round ${RADIUS}px)`;
          };

          const tl = gsap
            .timeline({
              defaults: { ease: "power2.inOut", duration: 1 },
              paused: still,
              scrollTrigger: still
                ? undefined
                : {
                    trigger: root.current,
                    start: "top top",
                    end: "+=100%",
                    pin: true,
                    scrub: 1,
                    invalidateOnRefresh: true,
                  },
            })
            .fromTo(
              q("[data-frame]"),
              { scale: 1, clipPath: `inset(0% 0% 0% 0% round ${RADIUS}px)` },
              { scale: PHOTO_END_SCALE, clipPath: photoEndClip },
              0,
            )
            .fromTo(
              panel,
              { clipPath: panelStartClip },
              { clipPath: `inset(0px 0px 0px 0px round ${RADIUS}px)` },
              0,
            )
            // Content moves to the vertical centre of the left column.
            .to(
              content,
              {
                x: () => Math.max(0, geo().W * 0.035 - geo().inset),
                y: () => {
                  const { H, inset, ch } = geo();
                  return -(H / 2 - inset - ch / 2);
                },
              },
              0,
            )
            .to(q("[data-price]"), { opacity: 0, y: -24, duration: 0.35, ease: "power1.in" }, 0);

          if (still) {
            const settle = () => tl.invalidate().progress(1);
            settle();
            window.addEventListener("resize", settle);
            return () => window.removeEventListener("resize", settle);
          }
        },
      );

      return () => {
        stopWaiting();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="relative p-(--frame) lg:h-svh"
    >
      <div data-stage className="relative flex flex-col lg:block lg:h-full">
        {/* Photo */}
        <div className="relative h-[64svh] lg:absolute lg:inset-0 lg:h-auto">
          <div data-frame className="absolute inset-0 origin-right overflow-hidden rounded-card">
            <div data-reveal data-intro-hide className="absolute inset-0 overflow-hidden rounded-card">
              <div data-parallax className="absolute inset-x-0 -top-[6%] h-[112%] lg:top-0 lg:h-full">
                <Image
                  data-reveal-img
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div data-price className="absolute right-3 top-[calc(var(--nav-h)+20px)] sm:right-5 lg:right-8 lg:top-[calc(var(--nav-h)+36px)]">
            <div data-price-inner data-intro-hide>
              <PriceCard prefix={hero.priceCard.prefix} home={hero.priceCard.home} />
            </div>
          </div>
        </div>

        {/* White card → left column */}
        <div className="relative z-10 -mt-14 mx-2 sm:mx-4 lg:absolute lg:inset-y-0 lg:left-0 lg:m-0 lg:w-[calc(50%-var(--frame)/2)]">
          <div data-panel-bg data-intro-hide className="absolute inset-0 rounded-card bg-surface" />
          <div
            data-content
            className="relative p-5 sm:p-8 lg:absolute lg:bottom-(--card-inset) lg:left-(--card-inset) lg:w-[min(600px,calc(100%-2*var(--card-inset)))] lg:p-10"
          >
            <h1
              id="hero-title"
              data-headline
              data-intro-hide
              className="text-display text-balance"
            >
              <Accent text={hero.headline} />
            </h1>
            <p data-card-fade data-intro-hide className="mt-5 max-w-[34ch] text-ink-soft">
              {hero.sub}
            </p>
            <div data-card-fade data-intro-hide className="mt-7">
              <SearchRow fields={hero.search.fields} button={hero.search.button} target={hero.search.target} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
