"use client";

import type { FormEvent } from "react";
import { Button } from "./Button";
import { scrollToId } from "@/lib/useLenis";

type Field = { name: string; label: string; options: string[] };

type SearchRowProps = {
  fields: Field[];
  button: string;
  /** Section id the search scrolls to (the search itself is visual only). */
  target: string;
};

const Chevron = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className="pointer-events-none absolute right-2 top-1/2 size-3 sm:right-3 -translate-y-1/2 text-ink-soft"
  >
    <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export default function SearchRow({ fields, button, target }: SearchRowProps) {
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToId(target);
  };

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      className="grid grid-cols-[1fr_1.25fr_1fr] items-center rounded-[22px] border border-line p-1.5 sm:flex sm:rounded-full"
    >
      {fields.map((field, i) => (
        <div key={field.name} className="flex min-w-0 flex-1 items-center">
          {i > 0 && <span aria-hidden="true" className="h-5 w-px shrink-0 bg-line" />}
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{field.label}</span>
            <select
              name={field.name}
              defaultValue=""
              className="h-11 w-full cursor-pointer appearance-none truncate rounded-full bg-transparent pl-2.5 pr-5 text-[13.5px] text-ink sm:pl-4 sm:pr-8 sm:text-[15px]"
            >
              <option value="">{field.label}</option>
              {field.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <Chevron />
          </label>
        </div>
      ))}
      <Button type="submit" className="col-span-3 mt-1.5 sm:mt-0 sm:ml-1.5">
        {button}
      </Button>
    </form>
  );
}
