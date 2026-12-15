"use client";

import { getLenis } from "./useLenis";

// Shared by the mobile menu and the visit / contact panel. A counter means one
// overlay closing never unlocks the page while another is still open.
let locks = 0;

/** Stops page scrolling and hides the page from keyboard / screen readers. */
export function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  getLenis()?.stop();
  document.documentElement.style.overflow = "hidden";
  const main = document.getElementById("main");
  if (main) main.inert = true;
}

export function unlockScroll() {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0) return;
  getLenis()?.start();
  document.documentElement.style.overflow = "";
  const main = document.getElementById("main");
  if (main) main.inert = false;
}
