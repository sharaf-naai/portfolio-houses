"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

let instance: Lenis | null = null;

/** The running Lenis instance (null with reduced motion or before mount). */
export const getLenis = () => instance;

/** Smooth-scroll to a section id, with a native fallback. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (instance) instance.scrollTo(el);
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Starts Lenis and drives it from GSAP's ticker so ScrollTrigger stays in sync. */
export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ lerp: 0.1 });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    // The loader locks scrolling until it's gone (it calls lenis.start()).
    if (document.documentElement.hasAttribute("data-loading")) lenis.stop();

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);
}
