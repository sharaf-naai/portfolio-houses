import type { ComponentPropsWithoutRef } from "react";

type Variant = "accent" | "ghost" | "outline";
type Size = "md" | "nav" | "sm";

const base =
  "group relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-ink";

const variants: Record<Variant, string> = {
  accent: "bg-accent",
  ghost: "bg-transparent",
  outline: "border border-line bg-transparent",
};

// Sizes are a prop (not className overrides) so classes never compete.
const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-[15px] font-medium",
  nav: "h-10 px-4 text-[15px] font-normal",
  sm: "h-10 px-5 text-sm font-medium",
};

/** Hover tint: an overlay that fades in, so nothing but opacity animates. */
const Tint = ({ variant }: { variant: Variant }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
      variant === "accent" ? "bg-ink/8" : "bg-ink/4"
    }`}
  />
);

type Shared = { variant?: Variant; size?: Size };

const classes = ({ variant = "accent", size = "md" }: Shared, className = "") =>
  `${base} ${variants[variant]} ${sizes[size]} ${className}`;

export function Button({ variant, size, className, children, ...rest }: ComponentPropsWithoutRef<"button"> & Shared) {
  return (
    <button className={classes({ variant, size }, className)} {...rest}>
      <Tint variant={variant ?? "accent"} />
      <span className="relative">{children}</span>
    </button>
  );
}

export function LinkButton({ variant, size, className, children, ...rest }: ComponentPropsWithoutRef<"a"> & Shared) {
  return (
    <a className={classes({ variant, size }, className)} {...rest}>
      <Tint variant={variant ?? "accent"} />
      <span className="relative">{children}</span>
    </a>
  );
}
