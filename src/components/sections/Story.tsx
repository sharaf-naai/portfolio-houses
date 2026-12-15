"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { revealLines } from "@/lib/reveal";
import { scrollToId } from "@/lib/useLenis";
import { site } from "@/data/site";
import Accent from "@/components/ui/Accent";
import { LinkButton } from "@/components/ui/Button";

const { story } = site;

/**
 * Placement of the three photos. Desktop: an overlapping collage (absolute, % of the box).
 * Mobile: a simple grid, landscape first. `speed` = parallax distance in px (desktop only).
 */
const layout = [
  {
    box: "aspect-[4/5] lg:absolute lg:left-0 lg:top-[6%] lg:w-[46%]",
    sizes: "(min-width: 1024px) 26vw, 50vw",
    speed: 40,
  },
  {
    box: "col-span-2 order-first aspect-[3/2] lg:order-none lg:absolute lg:right-0 lg:top-0 lg:w-[52%]",
    sizes: "(min-width: 1024px) 28vw, 100vw",
    speed: 80,
  },
  {
    box: "aspect-[4/5] lg:aspect-[4/3] lg:absolute lg:right-[6%] lg:top-[52%] lg:w-[40%]",
    sizes: "(min-width: 1024px) 20vw, 50vw",
    speed: 130,
  },
];

export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          if (!ctx.conditions?.motion) return;

          // Text: headline lines rise from a mask, then the paragraph and pill.
          revealLines(q("[data-headline]")[0], root.current!, "top 70%");
          gsap.from(q("[data-fade]"), {
            opacity: 0,
            y: 24,
            stagger: 0.1,
            delay: 0.3,
            scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
          });

          // Photos slide in from the right while their clip-path opens and the image settles.
          q("[data-photo]").forEach((photo, i) => {
            gsap
              .timeline({
                delay: i * 0.15,
                scrollTrigger: { trigger: q("[data-collage]")[0], start: "top 80%", once: true },
              })
              .from(photo.querySelector("[data-slide]"), { x: 120, duration: 1.2 }, 0)
              .fromTo(
                photo.querySelector("[data-slide]"),
                { clipPath: "inset(0% 0% 0% 100% round 24px)" },
                { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.2, ease: "power3.inOut" },
                0,
              )
              .from(photo.querySelector("img"), { scale: 1.08, duration: 1.6 }, 0);
          });

          // Parallax at different speeds (desktop collage only).
          if (ctx.conditions.desktop) {
            q("[data-photo]").forEach((photo, i) => {
              gsap.fromTo(
                photo,
                { y: layout[i].speed / 2 },
                {
                  y: -layout[i].speed / 2,
                  ease: "none",
                  scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
                },
              );
            });
          }
        },
      );

      // Reduced motion: everything in place, one simple fade.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(q("[data-headline], [data-fade], [data-photo]"), {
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

  return (
    <section ref={root} id="story" aria-labelledby="story-title" className="overflow-x-clip py-(--section-y)">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-5 lg:pr-8">
          <h2 id="story-title" data-headline className="text-h2 text-balance">
            <Accent text={story.headline} />
          </h2>
          <p data-fade className="mt-6 max-w-[46ch] text-pretty text-ink-soft">
            {story.body}
          </p>
          <div data-fade className="mt-8">
            <LinkButton
              variant="outline"
              size="sm"
              href={story.cta.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(story.cta.href.slice(1));
              }}
            >
              {story.cta.label}
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </LinkButton>
          </div>
        </div>

        <div
          data-collage
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:relative lg:col-span-7 lg:block lg:aspect-[4/3]"
        >
          {story.images.map((image, i) => (
            <div key={image.src} data-photo className={`relative ${layout[i].box}`}>
              <div data-slide className="absolute inset-0 overflow-hidden rounded-card">
                <Image src={image.src} alt={image.alt} fill sizes={layout[i].sizes} className="object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
