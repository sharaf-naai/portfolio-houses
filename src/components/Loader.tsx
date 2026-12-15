"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/useLenis";
import { LOADER_KEY, markLoaderDone } from "@/lib/loaderState";
import { preloadImages, site } from "@/data/site";
import Logo from "@/components/ui/Logo";

const GRID = 6;
const TILES = GRID * GRID;

/** Loads the given image URLs (and webfonts) and reports how many are done. */
function trackAssets(urls: string[]) {
  const state = { done: 0, total: urls.length + 1 };
  const bump = () => (state.done += 1);
  urls.forEach((src) => {
    const img = new Image();
    img.onload = img.onerror = bump;
    img.src = src;
  });
  document.fonts.ready.then(bump, bump);
  return state;
}

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const html = document.documentElement;

      // Already seen this session: the boot script hid us before paint.
      if (html.hasAttribute("data-loader-seen")) {
        markLoaderDone();
        setGone(true);
        return;
      }

      html.setAttribute("data-loading", "");
      window.scrollTo(0, 0);
      const reduce = prefersReducedMotion();
      const { minDuration, maxDuration } = site.loader;
      const fills = gsap.utils.toArray<HTMLElement>("[data-fill]");
      const order = gsap.utils.shuffle([...Array(TILES).keys()]);
      const assets = trackAssets(preloadImages);
      const start = performance.now();
      let lit = 0;

      const light = (el: HTMLElement) =>
        reduce
          ? gsap.to(el, { opacity: 1, duration: 0.2 })
          : gsap.fromTo(el, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.45 });

      const release = () => {
        html.removeAttribute("data-loading");
        getLenis()?.start();
        try {
          sessionStorage.setItem(LOADER_KEY, "1");
        } catch {
          /* private mode: the loader simply plays again next time */
        }
        markLoaderDone();
      };

      const finish = () => {
        const tl = gsap.timeline({ delay: 0.35, onComplete: () => setGone(true) });
        if (reduce) {
          tl.add(release).to(root.current, { opacity: 0, duration: 0.5, ease: "none" });
          return;
        }
        tl.to("[data-grid]", { scale: 0.82, opacity: 0, duration: 0.8, ease: "power3.inOut" })
          .to("[data-brand]", { opacity: 0, y: 10, duration: 0.6, ease: "power3.inOut" }, "<0.05")
          // Hand over to the page (hero clip-path opens) while the backdrop fades.
          .add(release, "-=0.25")
          .to(root.current, { opacity: 0, duration: 0.7, ease: "power2.out" }, "<");
      };

      // Tiles follow whichever is slower: real asset loading or the minimum duration.
      const tick = () => {
        const t = (performance.now() - start) / 1000;
        const timeProgress = Math.min(t / minDuration, 1);
        const loadProgress = t > maxDuration ? 1 : assets.done / assets.total;
        const target = Math.floor(Math.min(timeProgress, loadProgress) * TILES);
        while (lit < target) light(fills[order[lit++]]);
        if (lit >= TILES) {
          gsap.ticker.remove(tick);
          finish();
        }
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        html.removeAttribute("data-loading");
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      className="loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{site.loader.label}</span>

      <div
        data-grid
        aria-hidden="true"
        className="grid gap-2 will-change-transform"
        style={{ gridTemplateColumns: `repeat(${GRID}, 14px)` }}
      >
        {Array.from({ length: TILES }, (_, i) => (
          <span key={i} className="relative size-3.5 overflow-hidden rounded-[4px] bg-line">
            <span data-fill className="absolute inset-0 rounded-[4px] bg-accent opacity-0" />
          </span>
        ))}
      </div>

      <div data-brand className="mt-10">
        <Logo size={22} className="[&>span:last-child]:text-[13px]" />
      </div>
    </div>
  );
}
