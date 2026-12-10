"use client";
// Variant 1 — Studio. Axis: structural fidelity to the reference. Three flush panes, icon tree, Inter chrome.

import {
  ArrowRight, ArrowUpRight, ArrowsInLineVertical, ArrowsOutLineVertical, GithubLogo,
  MagnifyingGlass, Moon, Plus, SidebarSimple, Sun,
} from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { AnaphorMark } from "../../../components/anaphor-mark";
import { blurb, changelog, flatNav, getDoc } from "./data";
import { Halftone, NavIcon, useAsk, useModKey, useShell, useThemeSwitch, type Shell } from "./shared";

const iconButton = "relative grid size-7 place-items-center rounded-[4px] text-(--pws-muted) transition-[color,background-color] duration-150 ease-out hover:bg-(--pws-hover) hover:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink) before:absolute before:-inset-1.5 [&>svg]:size-4";

export function Studio() {
  const shell = useShell();
  const [navOpen, setNavOpen] = useState(() => window.matchMedia("(min-width: 48rem)").matches);
  return <div className="pws fixed inset-0 flex min-h-0 text-[13px] leading-normal antialiased">
    {navOpen && <Sidebar shell={shell} onCollapse={() => setNavOpen(false)} />}
    <Main shell={shell} navOpen={navOpen} onExpand={() => setNavOpen(true)} />
    <Rail title={getDoc(shell.active).title} />
  </div>;
}

function Sidebar({ shell, onCollapse }: { shell: Shell; onCollapse: () => void }) {
  const [searching, setSearching] = useState(false);
  const theme = useThemeSwitch();
  const search = useRef<HTMLInputElement>(null);
  return <aside aria-label="Navigation" className="flex w-[248px] shrink-0 flex-col border-r border-(--pws-rule) bg-(--pws-side) max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-30 max-md:shadow-card">
    <div className="flex items-center justify-between px-4 pt-4">
      <AnaphorMark className="size-5 text-(--pws-ink)" />
      <button type="button" className={iconButton} aria-label="Collapse navigation" onClick={onCollapse}><SidebarSimple /></button>
    </div>
    <p className="mt-3 px-4 text-[13px] leading-[1.45] text-(--pws-muted) text-pretty"><b className="font-medium text-(--pws-ink)">Anaphor</b>{blurb.slice("Anaphor".length)}</p>
    <div className="px-4 pt-3">
      <a href="#registry" className="inline-flex h-7 items-center gap-1.5 rounded-[4px] border border-(--pws-rule) px-2 text-[12px] text-(--pws-ink) transition-[background-color] duration-150 ease-out hover:bg-(--pws-hover) active:scale-[0.97] [&>svg]:size-3">Install from registry <ArrowRight /></a>
    </div>
    <div className="mt-6 flex items-center gap-0.5 px-3">
      <button type="button" className={iconButton} aria-label="Expand all groups" onClick={() => shell.setAll(true)}><ArrowsOutLineVertical /></button>
      <button type="button" className={iconButton} aria-label="Collapse all groups" onClick={() => shell.setAll(false)}><ArrowsInLineVertical /></button>
      <button type="button" className={iconButton} aria-label="Filter pages" aria-expanded={searching} onClick={() => { setSearching(value => !value); if (searching) shell.setQuery(""); else requestAnimationFrame(() => search.current?.focus()); }}><MagnifyingGlass /></button>
    </div>
    {searching && <div className="relative mx-3 mt-2">
      <input ref={search} value={shell.query} onChange={event => shell.setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") { shell.setQuery(""); setSearching(false); } }}
        aria-label="Filter pages" placeholder="Filter pages" className="h-8 w-full rounded-[4px] border border-(--pws-rule) bg-(--pws-main) px-2 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) focus-visible:border-(--pws-ink) pointer-fine:text-[13px]" />
    </div>}
    <nav aria-label="Pages" className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
      <ul>{shell.groups.map(group => {
        const open = shell.isOpen(group.id);
        return <li key={group.id}>
          <button type="button" aria-expanded={open} onClick={() => shell.toggleGroup(group.id)} className="flex h-7 w-full items-center gap-2 rounded-[4px] px-1.5 text-start text-(--pws-muted) transition-[color,background-color] duration-150 ease-out hover:bg-(--pws-hover) hover:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink)">
            <NavIcon name={group.icon} className="size-3.5 shrink-0" aria-hidden="true" />{group.label}
          </button>
          {open && <ul className="ms-[13px] border-s border-(--pws-rule) ps-1.5">{group.items.map(item => {
            const current = shell.active === item.id;
            return <li key={item.id}>
              <button type="button" aria-current={current ? "page" : undefined} onClick={() => shell.setActive(item.id)} title={item.label}
                className="flex min-h-7 w-full items-center gap-2 rounded-[4px] px-1.5 text-start text-(--pws-text) transition-[background-color] duration-150 ease-out hover:bg-(--pws-hover) aria-[current=page]:bg-(--pws-hover) aria-[current=page]:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink)">
                <NavIcon name={item.icon} className="size-3.5 shrink-0 text-(--pws-muted)" aria-hidden="true" /><span className="truncate">{item.label}</span>
              </button>
            </li>;
          })}</ul>}
        </li>;
      })}</ul>
      {shell.groups.length === 0 && <p className="px-1.5 py-2 text-(--pws-muted)">No pages match “{shell.query}”.</p>}
    </nav>
    <div className="flex items-center justify-between border-t border-transparent px-3 pb-3">
      <a href="https://github.com" className={iconButton} aria-label="Source on GitHub"><GithubLogo /></a>
      <button type="button" className={iconButton} disabled={!theme.mounted} aria-label={`Switch to ${theme.dark ? "light" : "dark"} theme`} onClick={event => theme.toggle(event.currentTarget, event.detail !== 0)}>{theme.dark ? <Sun /> : <Moon />}</button>
    </div>
  </aside>;
}

function Main({ shell, navOpen, onExpand }: { shell: Shell; navOpen: boolean; onExpand: () => void }) {
  const doc = getDoc(shell.active);
  const entry = flatNav.find(item => item.id === shell.active);
  return <main className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain bg-(--pws-main)">
    {!navOpen && <button type="button" className={`${iconButton} absolute start-3 top-3 z-10`} aria-label="Expand navigation" onClick={onExpand}><SidebarSimple /></button>}
    <div className="relative h-[280px] overflow-hidden bg-(--pws-paper)">
      <Halftone className="absolute inset-x-0 top-6 mx-auto h-auto max-h-[240px] w-full max-w-[624px] px-6 text-(--pws-dots)" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-(--pws-main)" />
    </div>
    <article className="mx-auto max-w-[760px] px-6 pb-24 sm:px-10">
      <p className="flex items-center gap-1.5 text-[12px] text-(--pws-muted)"><NavIcon name={entry?.icon} className="size-3.5" aria-hidden="true" />{entry?.group.label}</p>
      <h1 className="mt-2 font-sans normal-case text-[28px] leading-[1.2] font-normal tracking-[-0.015em] text-(--pws-ink) text-balance">{doc.title}</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-(--pws-accent) ps-3 pe-2.5 text-(--pws-accent-fg) transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-accent-hover) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--pws-ink) [&>svg]:size-3.5">{doc.primary} <ArrowUpRight /></button>
        <a href="https://github.com" className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-(--pws-rule) px-3 text-(--pws-ink) transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-hover) active:scale-[0.97] [&>svg]:size-3.5"><GithubLogo /> Source</a>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-y-4 border-t border-(--pws-rule) pt-4 sm:grid-cols-4">
        {doc.meta.map(([label, value], index) => <div key={label} className={`min-w-0 px-0 sm:px-4 ${index === 0 ? "sm:ps-0" : "sm:border-s sm:border-(--pws-rule)"}`}>
          <dt className="text-[11px] text-(--pws-muted)">{label}</dt>
          <dd className="mt-0.5 truncate text-(--pws-ink) tabular-nums" title={value}>{value}</dd>
        </div>)}
      </dl>
      <p className="mt-8 max-w-[65ch] text-[15px] leading-[1.55] text-(--pws-ink) text-pretty">{doc.lede}</p>
      <div className="mt-6 gap-10 text-[13px] leading-[1.6] lg:columns-2">
        {doc.body.map(paragraph => <p key={paragraph} className="mb-4 break-inside-avoid text-pretty">{paragraph}</p>)}
      </div>
    </article>
  </main>;
}

function Rail({ title }: { title: string }) {
  const ask = useAsk();
  const input = useRef<HTMLInputElement>(null);
  const mod = useModKey();
  return <aside aria-label="Context" className="hidden w-[272px] shrink-0 flex-col border-s border-(--pws-rule) bg-(--pws-rail) lg:flex">
    <section aria-labelledby="studio-changelog" className="border-b border-(--pws-rule) px-4 pt-4 pb-5">
      <h2 id="studio-changelog" className="font-sans text-[13px] font-medium tracking-normal normal-case text-(--pws-ink)">Changelog</h2>
      <ol className="mt-3 space-y-3.5">{changelog.slice(0, 3).map((entry, index) => <li key={entry.version} className="relative ps-4">
        <span aria-hidden="true" className={`absolute start-0 top-[5px] size-[7px] rounded-full border border-(--pws-muted) ${index === 0 ? "bg-(--pws-ink) border-(--pws-ink)" : ""}`} />
        {index < 2 && <span aria-hidden="true" className="absolute start-[3px] top-4 -bottom-3 w-px bg-(--pws-rule)" />}
        <div className="flex items-baseline justify-between gap-2">
          <span className="rounded-[3px] bg-(--pws-hover) px-1 font-mono text-[11px] text-(--pws-ink)">{entry.version}</span>
          <time className="text-[11px] text-(--pws-muted) tabular-nums">{entry.date}</time>
        </div>
        <p className="mt-1 text-[12px] leading-[1.45] text-(--pws-muted) text-pretty">{entry.note}</p>
      </li>)}</ol>
    </section>
    <div className="grid flex-1 place-items-center"><AnaphorMark className="size-12 text-(--pws-rule)" /></div>
    <section aria-label="Ask" className="px-3 pb-2">
      <div aria-live="polite" className="mb-2 max-h-40 space-y-2 overflow-y-auto rounded-[4px] bg-(--pws-hover) px-2.5 py-2 text-[12px] leading-[1.45] text-(--pws-muted)">
        {ask.messages.length === 0 ? <p>Ask about this page, a component contract, or a past decision.</p>
          : ask.messages.map(message => <div key={message.id}><p className="text-(--pws-ink)">{message.question}</p><p>No assistant is connected in this prototype.</p></div>)}
      </div>
      <form className="flex items-center gap-1.5" onSubmit={event => { event.preventDefault(); ask.submit(); }}>
        <button type="button" className={`${iconButton} border border-(--pws-rule)`} aria-label="Ask about this page" onClick={() => { ask.setDraft(`About “${title}”: `); input.current?.focus(); }}><Plus /></button>
        <div className="flex h-7 min-w-0 flex-1 items-center rounded-[4px] border border-(--pws-rule) bg-(--pws-main) pe-2 focus-within:border-(--pws-ink)">
          <input ref={input} value={ask.draft} onChange={event => ask.setDraft(event.target.value)} onKeyDown={ask.onKeyDown} aria-label="Ask a question" placeholder="Ask" className="h-full min-w-0 flex-1 bg-transparent px-2 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) pointer-fine:text-[12px]" />
          <kbd className="shrink-0 font-sans text-[11px] text-(--pws-muted)">{mod}+Enter</kbd>
        </div>
      </form>
      <div className="mt-2 flex justify-end gap-3 text-[11px] text-(--pws-muted)">
        <a href="#help" className="hover:text-(--pws-ink)">Help</a><a href="#privacy" className="hover:text-(--pws-ink)">Privacy</a>
      </div>
    </section>
  </aside>;
}

