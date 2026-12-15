"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { getLenis, scrollToId } from "@/lib/useLenis";
import { onLoaderDone } from "@/lib/loaderState";
import { site } from "@/data/site";
import Logo from "@/components/ui/Logo";
import { LinkButton } from "@/components/ui/Button";

const { nav } = site;
const DESKTOP = "(min-width: 1024px)";

export default function Nav() {
  const root = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const barTween = useRef<gsap.core.Tween | null>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  const wasOpen = useRef(false);

  useGSAP(
    (_, contextSafe) => {
      const reduce = prefersReducedMotion();

      // Intro: the bar arrives just after the hero photo starts opening.
      gsap.set("[data-bar]", { opacity: 0 });
      const stopWaiting = onLoaderDone(
        contextSafe!(() => {
          if (reduce) gsap.to("[data-bar]", { opacity: 1, duration: 0.6, ease: "none" });
          else gsap.fromTo("[data-bar]", { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 1, delay: 0.9 });
        }),
      );

      // Hide on scroll down, show on scroll up (always shown near the top).
      barTween.current = reduce
        ? gsap.to("[data-bar-wrap]", { autoAlpha: 0, duration: 0.3, paused: true })
        : gsap.to("[data-bar-wrap]", { yPercent: -120, duration: 0.6, ease: "power3.inOut", paused: true });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (openRef.current) return;
          const hide = self.direction === 1 && self.scroll() > 120;
          if (hide) barTween.current?.play();
          else barTween.current?.reverse();
        },
      });

      // Full-screen menu (mobile / tablet): panel wipes down, links rise from a mask.
      menuTl.current = gsap.timeline({ paused: true }).set("[data-menu]", { visibility: "visible" });
      if (reduce) {
        menuTl.current.fromTo("[data-menu]", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" });
      } else {
        menuTl.current
          .fromTo(
            "[data-menu]",
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power3.inOut" },
          )
          .fromTo("[data-menu-item]", { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.8 }, 0.3)
          .fromTo("[data-menu-foot]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.55);
      }

      return () => stopWaiting();
    },
    { scope: root },
  );

  // Open / close side effects: animation, scroll lock, inert page, Escape, focus.
  useEffect(() => {
    openRef.current = open;
    const main = document.getElementById("main");
    const lenis = getLenis();

    if (open) {
      barTween.current?.reverse();
      menuTl.current?.timeScale(1).play();
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      if (main) main.inert = true;
      // Wait a frame: the menu only becomes visible (focusable) on the timeline's first tick.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[data-menu] a")?.focus()),
      );
    } else if (wasOpen.current) {
      // Only undo what opening did (never unlock scrolling while the loader runs).
      menuTl.current?.timeScale(1.6).reverse();
      lenis?.start();
      document.documentElement.style.overflow = "";
      if (main) main.inert = false;
      if (root.current?.querySelector("[data-menu]")?.contains(document.activeElement)) {
        menuButton.current?.focus();
      }
    }

    wasOpen.current = open;
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // The menu doesn't exist on desktop: close it if the window grows.
    const mq = window.matchMedia(DESKTOP);
    const onWide = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);

  /** In-page links scroll smoothly (and close the menu first). */
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute("href") ?? "";
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setOpen(false);
    getLenis()?.start();
    scrollToId(href.slice(1));
  };

  return (
    <header ref={root} className="pointer-events-none fixed inset-x-0 top-0 z-50">
      {/* Full-screen menu, below the bar so the logo and close button stay on top. */}
      <div
        id="site-menu"
        data-menu
        role="dialog"
        aria-modal="true"
        aria-label={nav.menu.open}
        inert={!open}
        className="pointer-events-auto invisible fixed inset-0 flex flex-col bg-bg px-[calc(var(--frame)+20px)] pb-10 pt-[calc(var(--nav-h)+var(--frame)+64px)] lg:hidden"
      >
        <nav aria-label={nav.menu.label} className="flex-1">
          <ul className="flex flex-col items-start gap-1">
            {nav.links.map((link) => (
              // Padding inside the mask leaves room for the focus ring.
              <li key={link.href} className="-m-1.5 overflow-hidden p-1.5">
                <a
                  data-menu-item
                  href={link.href}
                  onClick={go}
                  className="inline-block font-display text-h2 font-light leading-[1.15] tracking-[-0.02em]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div data-menu-foot className="border-t border-line pt-6">
          <a href={nav.contact.href} onClick={go} className="text-[17px] font-medium">
            {nav.contact.label}
          </a>
        </div>
      </div>

      <div
        data-bar-wrap
        className="relative px-[calc(var(--frame)+8px)] pt-[calc(var(--frame)+8px)] lg:px-[calc(var(--frame)+16px)] lg:pt-[calc(var(--frame)+16px)]"
      >
        <div
          data-bar
          data-intro-hide
          className="pointer-events-auto relative flex h-(--nav-h) items-center justify-between rounded-full bg-surface pl-4 pr-2 lg:pl-5"
        >
          <a href={nav.home.href} onClick={go} aria-label={nav.home.label} className="flex rounded-full">
            <Logo wordmarkClassName="max-[399px]:hidden" />
          </a>

          <nav aria-label={nav.menu.label} className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <ul className="flex items-center gap-1">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <LinkButton variant="ghost" size="nav" href={link.href} onClick={go}>
                    {link.label}
                  </LinkButton>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <LinkButton variant="ghost" href={nav.contact.href} onClick={go} size="nav" className="max-lg:hidden">
              {nav.contact.label}
            </LinkButton>
            <LinkButton href={nav.cta.href} onClick={go} className="max-lg:h-10 max-lg:px-4 max-lg:text-sm">
              {nav.cta.label}
            </LinkButton>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? nav.menu.close : nav.menu.open}
              onClick={() => setOpen((v) => !v)}
              className="relative grid size-10 place-items-center rounded-full lg:hidden"
            >
              <span aria-hidden="true" className="relative block h-3 w-[18px]">
                <span
                  className={`absolute left-0 top-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ease-(--ease-out) ${
                    open ? "translate-y-[5.25px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] w-full rounded bg-ink transition-transform duration-500 ease-(--ease-out) ${
                    open ? "-translate-y-[5.25px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
