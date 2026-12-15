"use client";

import { gsap, SplitText } from "./gsap";

/**
 * Headline reveal used across sections: lines slide up 100% from a mask, 0.08s apart,
 * when `trigger` enters. autoSplit re-splits (and rebuilds the tween) on resize / font load.
 */
export function revealLines(target: Element, trigger: Element = target, start = "top 80%") {
  return SplitText.create(target, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 100,
        stagger: 0.08,
        scrollTrigger: { trigger, start, once: true },
      }),
  });
}
