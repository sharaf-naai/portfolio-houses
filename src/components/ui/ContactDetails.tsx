import { site } from "@/data/site";
import { Button } from "./Button";

const copy = site.panel.contact;

export default function ContactDetails({ onBook }: { onBook: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <p data-drawer-item className="text-pretty text-ink-soft">
        {copy.intro}
      </p>

      <ul data-drawer-item className="mt-8 divide-y divide-line border-y border-line">
        {copy.channels.map((c) => (
          <li key={c.label}>
            <a href={c.href} className="group flex items-center justify-between py-5">
              <span>
                <span className="block text-small text-ink-soft">{c.label}</span>
                <span className="mt-0.5 block text-[19px] tracking-[-0.01em]">{c.value}</span>
              </span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <dl data-drawer-item className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-small text-ink-soft">{copy.address.label}</dt>
          {copy.address.lines.map((line) => (
            <dd key={line} className="mt-1">
              {line}
            </dd>
          ))}
        </div>
        <div>
          <dt className="text-small text-ink-soft">{copy.hours.label}</dt>
          <dd className="mt-1">{copy.hours.value}</dd>
        </div>
      </dl>

      <div data-drawer-item className="mt-auto pt-10">
        <Button onClick={onBook} className="w-full">
          {copy.cta}
        </Button>
      </div>
    </div>
  );
}
