"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onPanelRequest, type PanelRequest } from "@/lib/panel";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import { site } from "@/data/site";
import VisitForm from "@/components/ui/VisitForm";
import ContactDetails from "@/components/ui/ContactDetails";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Slide-in panel for "Book a visit" and "Contact", opened from anywhere via openPanel(). */
export default function Panel() {
  const root = useRef<HTMLDivElement>(null);
  const [request, setRequest] = useState<PanelRequest | null>(null);
  const [open, setOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      onPanelRequest((r) => {
        if (!root.current) returnFocus.current = document.activeElement as HTMLElement;
        setRequest(r);
        setOpen(true);
      }),
    [],
  );

  // Scroll lock while open.
  useEffect(() => {
    if (!open) return;
    lockScroll();
    return () => unlockScroll();
  }, [open]);

  // Slide in when opened (GSAP sets the start position before the first paint).
  useGSAP(
    () => {
      if (!open) return;
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedMotion();
      gsap.fromTo(q("[data-overlay]"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none" });
      if (reduce) gsap.fromTo(q("[data-drawer]"), { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" });
      else gsap.fromTo(q("[data-drawer]"), { xPercent: 105 }, { xPercent: 0, duration: 0.9 });
    },
    { scope: root, dependencies: [open] },
  );

  // Stagger the content in on open and whenever the mode changes, then focus the first field.
  useGSAP(
    () => {
      if (!open || !request) return;
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedMotion();
      gsap.fromTo(
        q("[data-drawer-item]"),
        { opacity: 0, y: reduce ? 0 : 16 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: reduce ? 0 : 0.2 },
      );
      gsap.delayedCall(0.05, () => {
        const body = q("[data-drawer-body]")[0];
        // The form's first field, otherwise the close button (never a button lower down,
        // which would scroll the panel past its intro).
        (body?.querySelector<HTMLElement>("input, select") ?? q("[data-close]")[0])?.focus({ preventScroll: true });
      });
    },
    { scope: root, dependencies: [open, request?.mode] },
  );

  // Only ever called from event handlers.
  const close = () => {
    if (!open) return;
    setOpen(false);
    const q = gsap.utils.selector(root);
    const reduce = prefersReducedMotion();
    gsap.to(q("[data-overlay]"), { opacity: 0, duration: 0.4, ease: "none" });
    gsap.to(q("[data-drawer]"), {
      ...(reduce ? { opacity: 0 } : { xPercent: 105 }),
      duration: reduce ? 0.3 : 0.6,
      ease: "power3.in",
      onComplete: () => {
        setRequest(null);
        returnFocus.current?.focus();
      },
    });
  };

  // Escape closes; Tab stays inside the panel.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const items = Array.from(root.current?.querySelectorAll<HTMLElement>(`[data-drawer] :is(${FOCUSABLE})`) ?? []);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!request) return null;
  const copy = request.mode === "visit" ? site.panel.visit : site.panel.contact;

  return (
    <div ref={root} className="fixed inset-0 z-[60]" onKeyDown={onKeyDown}>
      <div data-overlay aria-hidden="true" onClick={close} className="absolute inset-0 bg-ink/35" />
      <div
        data-drawer
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        data-lenis-prevent
        className="absolute inset-y-(--frame) right-(--frame) flex w-[min(540px,calc(100vw-2*var(--frame)))] flex-col overflow-y-auto overscroll-contain rounded-card bg-surface shadow-float"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-surface px-6 pb-4 pt-6 sm:px-10 sm:pt-8">
          <h2 id="panel-title" data-drawer-item className="text-h3">
            {copy.title}
          </h2>
          <button
            type="button"
            data-close
            onClick={close}
            aria-label={site.panel.close}
            className="grid size-11 place-items-center rounded-full border border-line hover:bg-bg"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div data-drawer-body className="flex flex-1 flex-col px-6 pb-8 sm:px-10 sm:pb-10">
          {request.mode === "visit" ? (
            <VisitForm key="visit" model={request.model} onClose={close} />
          ) : (
            <ContactDetails onBook={() => setRequest({ mode: "visit" })} />
          )}
        </div>
      </div>
    </div>
  );
}
