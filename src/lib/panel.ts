"use client";

import type { HomeId } from "@/data/homes";

// Tiny store for the slide-in panel, so any button on the page can open it.
export type PanelMode = "visit" | "contact";
export type PanelRequest = { mode: PanelMode; model?: HomeId };

type Listener = (request: PanelRequest) => void;
const listeners = new Set<Listener>();

export function openPanel(mode: PanelMode, options: { model?: HomeId } = {}) {
  listeners.forEach((fn) => fn({ mode, ...options }));
}

export function onPanelRequest(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Links whose href opens the panel instead of scrolling. */
const PANEL_HREFS: Record<string, PanelMode> = { "#visit": "visit", "#contact": "contact" };
export const panelForHref = (href: string): PanelMode | undefined => PANEL_HREFS[href];
