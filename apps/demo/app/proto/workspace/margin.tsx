"use client";
// Variant 3 — Margin. Axis: interaction model. Rails are not columns: a 56px index strip and two overlay panels
// summoned on demand ([ and ], hover intent on the strip, or click). The page is one column on one surface.

import { ClockCounterClockwise, Moon, Plus, Sun, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { AnaphorMark } from "../../../components/anaphor-mark";
import { blurb, changelog, flatNav, getDoc } from "./data";
import { Halftone, NavIcon, useAsk, useModKey, useShell, useThemeSwitch, type Shell } from "./shared";

const stripButton = "relative grid size-9 place-items-center rounded-md text-(--pws-muted) transition-[color,background-color] duration-150 ease-out hover:bg-(--pws-hover) hover:text-(--pws-ink) aria-expanded:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink) before:absolute before:-inset-1 [&>svg]:size-[18px]";
const panel = "pws-flyout fixed top-3 bottom-3 z-30 flex w-[min(300px,calc(100vw-5rem))] flex-col overflow-hidden rounded-lg bg-(--pws-side) shadow-card";

const focused = () => document.activeElement instanceof HTMLElement ? document.activeElement : null;

export function Margin() {
  const shell = useShell();
  const [nav, setNav] = useState<"closed" | "peek" | "pinned">("closed");
  const [context, setContext] = useState(false);
  const hover = useRef<number | undefined>(undefined);
  const navRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const openNav = (group?: string, from?: HTMLElement | null) => {
    opener.current = from ?? focused();
    setNav("pinned");
    requestAnimationFrame(() => {
      const target = group ? navRef.current?.querySelector<HTMLElement>(`[data-group="${group}"]`) : navRef.current?.querySelector<HTMLElement>("[aria-current=page]");
      target?.scrollIntoView({ block: "nearest" });
      (target?.querySelector<HTMLElement>("button") ?? target)?.focus({ preventScroll: true });
    });
  };
  const close = () => {
    setNav("closed");
    setContext(false);
    opener.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.key === "Escape") { if (nav !== "closed" || context) close(); return; }
      if ((target instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "[") { event.preventDefault(); if (nav === "closed") openNav(); else close(); }
      if (event.key === "]") {
        event.preventDefault();
        opener.current = focused();
        setContext(value => !value);
        requestAnimationFrame(() => contextRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }));
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || navRef.current?.contains(target) || contextRef.current?.contains(target) || target.closest("[data-margin-trigger]")) return;
      setNav("closed");
      setContext(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); };
  });

  // Hover intent: a short delay to open so passing the strip on the way to the page does nothing,
  // a longer grace period to close so the pointer can cross the gap into the panel.
  const enter = () => { window.clearTimeout(hover.current); if (nav === "closed") hover.current = window.setTimeout(() => setNav("peek"), 140); };
  const leave = () => { window.clearTimeout(hover.current); if (nav === "peek") hover.current = window.setTimeout(() => setNav("closed"), 280); };

  return <div className="pws fixed inset-0 min-h-0 antialiased">
    <Strip shell={shell} navOpen={nav !== "closed"} onEnter={enter} onLeave={leave}
      onOpen={(group, from) => nav === "pinned" && !group ? close() : openNav(group, from)} />
    <div ref={navRef} data-side="left" data-open={nav !== "closed" ? "" : undefined} inert={nav === "closed"} onPointerEnter={enter} onPointerLeave={leave}
      className={`${panel} start-[64px]`} role="dialog" aria-modal="false" aria-label="Navigation">
      <NavPanel shell={shell} onPick={id => { shell.setActive(id); setNav("closed"); }} onClose={close} />
    </div>
    <Main shell={shell} />
    <div className="fixed end-3 top-3 z-20">
      <button type="button" data-margin-trigger aria-expanded={context} aria-label="Changelog and ask"
        onClick={event => { opener.current = event.currentTarget; setContext(value => !value); }}
        className={stripButton}><ClockCounterClockwise /></button>
    </div>
    <div ref={contextRef} data-side="right" data-open={context ? "" : undefined} inert={!context} className={`${panel} end-3`} role="dialog" aria-modal="false" aria-label="Changelog and ask">
      <ContextPanel title={getDoc(shell.active).title} onClose={close} />
    </div>
  </div>;
}

function Strip({ shell, navOpen, onEnter, onLeave, onOpen }: { shell: Shell; navOpen: boolean; onEnter: () => void; onLeave: () => void; onOpen: (group: string | undefined, from: HTMLElement) => void }) {
  const theme = useThemeSwitch();
  const activeGroup = flatNav.find(item => item.id === shell.active)?.group.id;
  return <nav aria-label="Index" onPointerEnter={onEnter} onPointerLeave={onLeave} className="fixed inset-y-0 start-0 z-20 flex w-14 flex-col items-center gap-1 py-3">
    <button type="button" data-margin-trigger className={stripButton} aria-label="Open navigation" aria-expanded={navOpen} onClick={event => onOpen(undefined, event.currentTarget)}><AnaphorMark className="size-5 text-(--pws-ink)" /></button>
    <div className="mt-4 flex flex-col gap-1">
      {shell.groups.map(group => {
        return <button key={group.id} type="button" data-margin-trigger className={`${stripButton} ${group.id === activeGroup ? "text-(--pws-ink)" : ""}`} aria-label={group.label} onClick={event => onOpen(group.id, event.currentTarget)}>
          <NavIcon name={group.icon} />
          {group.id === activeGroup && <span aria-hidden="true" className="absolute -start-1.5 top-1/2 h-3 w-0.5 -translate-y-1/2 rounded-full bg-(--pws-ink)" />}
        </button>;
      })}
    </div>
    <div className="flex-1" />
    <button type="button" className={stripButton} disabled={!theme.mounted} aria-label={`Switch to ${theme.dark ? "light" : "dark"} theme`} onClick={event => theme.toggle(event.currentTarget, event.detail !== 0)}>{theme.dark ? <Sun /> : <Moon />}</button>
  </nav>;
}

function NavPanel({ shell, onPick, onClose }: { shell: Shell; onPick: (id: string) => void; onClose: () => void }) {
  return <>
    <header className="flex items-start justify-between gap-3 px-4 pt-4">
      <p className="text-[12.5px] leading-[1.45] text-(--pws-muted) text-pretty"><b className="font-medium text-(--pws-ink)">Anaphor</b>{blurb.slice("Anaphor".length)}</p>
      <button type="button" className={`${stripButton} -me-1.5 -mt-1.5 size-7 shrink-0`} aria-label="Close navigation" onClick={onClose}><X className="!size-4" /></button>
    </header>
    <div className="mx-4 mt-3">
      <input value={shell.query} onChange={event => shell.setQuery(event.target.value)} aria-label="Filter pages" placeholder="Filter pages"
        className="h-8 w-full rounded-md border border-(--pws-rule) bg-(--pws-main) px-2.5 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) focus-visible:border-(--pws-ink) pointer-fine:text-[13px]" />
    </div>
    <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
      {shell.groups.map(group => <section key={group.id} data-group={group.id} className="mt-3">
        <h3 className="px-2 pb-1 font-mono text-[11px] font-normal normal-case text-(--pws-muted)">{group.label}</h3>
        <ul>{group.items.map(item => <li key={item.id}>
          <button type="button" aria-current={shell.active === item.id ? "page" : undefined} onClick={() => onPick(item.id)} title={item.label}
            className="flex min-h-8 w-full items-center rounded-md px-2 text-start text-[13px] text-(--pws-text) transition-[background-color] duration-150 ease-out hover:bg-(--pws-hover) aria-[current=page]:bg-(--pws-hover) aria-[current=page]:text-(--pws-ink) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--pws-ink)">
            <span className="truncate">{item.label}</span>
          </button>
        </li>)}</ul>
      </section>)}
      {shell.groups.length === 0 && <p className="px-2 py-3 text-[13px] text-(--pws-muted)">No pages match “{shell.query}”.</p>}
    </div>
    <footer className="border-t border-(--pws-rule) px-4 py-2.5 font-mono text-[11px] text-(--pws-muted)"><kbd>[</kbd> toggles · <kbd>esc</kbd> closes</footer>
  </>;
}

function ContextPanel({ title, onClose }: { title: string; onClose: () => void }) {
  const ask = useAsk();
  const mod = useModKey();
  const input = useRef<HTMLInputElement>(null);
  return <>
    <header className="flex items-center justify-between px-4 pt-3">
      <h2 className="font-sans text-[13px] font-medium tracking-normal normal-case text-(--pws-ink)">Changelog</h2>
      <button type="button" className={`${stripButton} -me-1.5 size-7`} aria-label="Close changelog and ask" onClick={onClose}><X className="!size-4" /></button>
    </header>
    <ol className="mt-2 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-4">{changelog.map(entry => <li key={entry.version}>
      <p className="flex justify-between font-mono text-[11px] text-(--pws-ink) tabular-nums"><span>{entry.version}</span><time className="text-(--pws-muted)">{entry.date}</time></p>
      <p className="mt-0.5 text-[12px] leading-[1.45] text-(--pws-muted) text-pretty">{entry.note}</p>
    </li>)}</ol>
    <section aria-label="Ask" className="border-t border-(--pws-rule) p-3">
      <div aria-live="polite" className="max-h-32 space-y-2 overflow-y-auto pb-2 text-[12px] leading-[1.45] text-(--pws-muted)">
        {ask.messages.map(message => <div key={message.id}><p className="text-(--pws-ink)">{message.question}</p><p>No assistant is connected in this prototype.</p></div>)}
      </div>
      <form className="flex items-center gap-1.5" onSubmit={event => { event.preventDefault(); ask.submit(); }}>
        <button type="button" className={`${stripButton} size-8 border border-(--pws-rule)`} aria-label="Ask about this page" onClick={() => { ask.setDraft(`About “${title}”: `); input.current?.focus(); }}><Plus className="!size-4" /></button>
        <div className="flex h-8 min-w-0 flex-1 items-center rounded-md border border-(--pws-rule) bg-(--pws-main) pe-2 focus-within:border-(--pws-ink)">
          <input ref={input} value={ask.draft} onChange={event => ask.setDraft(event.target.value)} onKeyDown={ask.onKeyDown} aria-label="Ask a question" placeholder="Ask" className="h-full min-w-0 flex-1 bg-transparent px-2 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) pointer-fine:text-[13px]" />
          <kbd className="shrink-0 font-sans text-[11px] text-(--pws-muted)">{mod}+Enter</kbd>
        </div>
      </form>
      <p className="mt-2 font-mono text-[11px] text-(--pws-muted)"><kbd>]</kbd> toggles</p>
    </section>
  </>;
}

function Main({ shell }: { shell: Shell }) {
  const doc = getDoc(shell.active);
  const entry = flatNav.find(item => item.id === shell.active);
  return <main className="h-full overflow-y-auto overscroll-contain ps-14">
    <article className="mx-auto max-w-[680px] px-6 pt-14 pb-28 sm:px-10">
      <Halftone className="h-auto w-full max-w-[390px] text-(--pws-dots)" />
      <p className="mt-8 font-mono text-[11px] text-(--pws-muted)">{entry?.group.label} / {entry?.label}</p>
      <h1 className="mt-3 font-sans normal-case text-[30px] leading-[1.18] font-normal tracking-[-0.02em] text-(--pws-ink) text-balance">{doc.title}</h1>
      <p className="mt-4 text-[16px] leading-[1.55] text-(--pws-muted) text-pretty">{doc.lede}</p>
      <dl className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11.5px]">
        {doc.meta.map(([label, value]) => <div key={label} className="flex gap-1.5"><dt className="text-(--pws-muted)">{label}</dt><dd className="text-(--pws-ink) tabular-nums">{value}</dd></div>)}
      </dl>
      <div className="mt-8 space-y-4 border-t border-(--pws-rule) pt-8 text-[15px] leading-[1.65] text-(--pws-text)">
        {doc.body.map(paragraph => <p key={paragraph} className="text-pretty">{paragraph}</p>)}
      </div>
      <div className="mt-10 flex gap-2">
        <button type="button" className="inline-flex h-9 items-center rounded-md bg-(--pws-accent) px-3.5 text-[13px] text-(--pws-accent-fg) transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-accent-hover) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--pws-ink)">{doc.primary}</button>
        <a href="https://github.com" className="inline-flex h-9 items-center rounded-md px-3.5 text-[13px] text-(--pws-ink) transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-hover) active:scale-[0.97]">Source</a>
      </div>
    </article>
  </main>;
}
