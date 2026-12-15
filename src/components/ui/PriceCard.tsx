import Image from "next/image";
import type { Home } from "@/data/homes";
import { formatPrice } from "@/data/site";

type PriceCardProps = { prefix: string; home: Home };

/** Small floating card: model thumbnail + "From €…". */
export default function PriceCard({ prefix, home }: PriceCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-[20px] bg-surface p-2 pr-5 shadow-float">
      <Image
        src={home.image.src}
        alt={home.image.alt}
        width={56}
        height={56}
        sizes="56px"
        className="size-12 rounded-[14px] object-cover sm:size-14"
      />
      <p className="leading-tight">
        <span className="block text-small text-ink-soft">{prefix}</span>
        <span className="text-[17px] font-medium tracking-[-0.01em]">{formatPrice(home.price)}</span>
      </p>
    </div>
  );
}
