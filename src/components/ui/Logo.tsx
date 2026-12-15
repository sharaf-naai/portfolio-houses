import { site } from "@/data/site";

type LogoProps = {
  /** Show the "Thornfield Woods" wordmark next to the mark. */
  wordmark?: boolean;
  size?: number;
  className?: string;
  /** Extra classes for the wordmark, e.g. to hide it on very small screens. */
  wordmarkClassName?: string;
};

/** Round pine mark + wordmark. */
export default function Logo({ wordmark = true, size = 32, className = "", wordmarkClassName = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <circle cx="16" cy="16" r="16" fill="var(--dark)" />
        <path
          d="M16 6.5 20.6 12.5H18.2L22 17.5H19.3L23 22.5H9L12.7 17.5H10L13.8 12.5H11.4Z"
          fill="var(--bg)"
        />
        <rect x="15.1" y="22.5" width="1.8" height="3.2" rx="0.6" fill="var(--bg)" />
      </svg>
      {wordmark ? (
        <span className={`text-[15px] font-medium tracking-[-0.01em] text-ink ${wordmarkClassName}`}>{site.name}</span>
      ) : (
        <span className="sr-only">{site.name}</span>
      )}
    </span>
  );
}
