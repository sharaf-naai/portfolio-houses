"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { homes, type HomeId } from "@/data/homes";
import { site } from "@/data/site";
import Accent from "./Accent";
import { Button } from "./Button";

const copy = site.panel.visit;

/** The next `count` days the sales pavilion is open, starting tomorrow. */
function upcomingDays(count: number, closed: readonly number[]) {
  const days: { value: string; weekday: string; day: string; month: string }[] = [];
  const date = new Date();
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(site.currency.locale, options).format(date);
  while (days.length < count) {
    date.setDate(date.getDate() + 1);
    if (closed.includes(date.getDay())) continue;
    days.push({
      value: fmt({ weekday: "long", day: "numeric", month: "long" }),
      weekday: fmt({ weekday: "short" }),
      day: fmt({ day: "numeric" }),
      month: fmt({ month: "short" }),
    });
  }
  return days;
}

const inputClass =
  "mt-1.5 h-12 w-full rounded-[14px] border border-line bg-bg/60 px-4 text-[15px] text-ink placeholder:text-ink-soft/60";

function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-small text-ink-soft">{label}</span>
      <input className={inputClass} {...props} />
    </label>
  );
}

/** Pill-shaped radio option (the native radio stays for keyboard and screen readers). */
function PillRadio({ name, value, defaultChecked, children }: { name: string; value: string; defaultChecked?: boolean; children: ReactNode }) {
  return (
    <label className="relative cursor-pointer">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} required className="peer sr-only" />
      <span className="flex h-full flex-col items-center justify-center rounded-[14px] border border-line px-2 py-2.5 text-center text-sm leading-tight text-ink-soft peer-checked:border-accent peer-checked:bg-accent peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-text">
        {children}
      </span>
    </label>
  );
}

type VisitFormProps = { model?: HomeId; onClose: () => void };

/** Front-end only: on submit it shows a confirmation, nothing is sent anywhere. */
export default function VisitForm({ model, onClose }: VisitFormProps) {
  const days = useMemo(() => upcomingDays(copy.daysAhead, copy.closedDays), []);
  const [sent, setSent] = useState<{ name: string; day: string; time: string } | null>(null);
  const successTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) successTitle.current?.focus();
  }, [sent]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({
      name: String(data.get("name")).trim().split(/\s+/)[0],
      day: String(data.get("day")),
      time: String(data.get("time")),
    });
  };

  if (sent) {
    return (
      <div data-drawer-item aria-live="polite" className="flex flex-1 flex-col">
        <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-accent">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 ref={successTitle} tabIndex={-1} className="mt-8 text-h2 outline-none">
          <Accent text={copy.success.title} />
        </h3>
        <p className="mt-4 text-pretty text-ink-soft">{copy.success.body(sent.name, sent.day, sent.time)}</p>
        <div className="mt-auto pt-10">
          <Button onClick={onClose}>{copy.success.close}</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p data-drawer-item className="text-pretty text-ink-soft">
        {copy.intro}
      </p>

      <div data-drawer-item className="space-y-4">
        <Field label={copy.fields.name} name="name" autoComplete="name" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={copy.fields.email} name="email" type="email" autoComplete="email" required />
          <Field label={copy.fields.phone} name="phone" type="tel" autoComplete="tel" />
        </div>
        <label className="block">
          <span className="text-small text-ink-soft">{copy.fields.model}</span>
          <select name="model" defaultValue={model ?? ""} className={`${inputClass} appearance-none`}>
            <option value="">{copy.fields.modelAny}</option>
            {homes.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset data-drawer-item>
        <legend className="text-small text-ink-soft">{copy.fields.day}</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {days.map((d, i) => (
            <PillRadio key={d.value} name="day" value={d.value} defaultChecked={i === 0}>
              <span className="text-[11px] uppercase tracking-wide opacity-70">{d.weekday}</span>
              <span className="text-[17px] font-medium">{d.day}</span>
              <span className="text-[11px] opacity-70">{d.month}</span>
            </PillRadio>
          ))}
        </div>
      </fieldset>

      <fieldset data-drawer-item>
        <legend className="text-small text-ink-soft">{copy.fields.time}</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {copy.times.map((t, i) => (
            <PillRadio key={t} name="time" value={t} defaultChecked={i === 0}>
              <span className="py-1 text-[15px]">{t}</span>
            </PillRadio>
          ))}
        </div>
      </fieldset>

      <div data-drawer-item className="pt-3">
        <Button type="submit" className="w-full">
          {copy.submit}
        </Button>
      </div>
    </form>
  );
}
