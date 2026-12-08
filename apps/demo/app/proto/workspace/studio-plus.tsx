"use client";
// Variant 4 — Studio+. Studio base, mixed from Label: dotted-leader facts in mono, Bell Gothic caps title,
// ink-tape active page. Mono only for data (versions, dates, field values).
// Chrome: one top bar, after the reference's window chrome — navigation toggle, back/forward through visited pages,
// context toggle. Desktop rails open and close by animating their grid tracks with Anaphor's sidebar timing; each panel
// is pinned to its inner edge so it travels with that edge. Small screens: the same toggles open Base UI sheets
// through the package's AdaptiveSurface (scroll lock, focus trap, Escape, outside press, focus return).

import {
  AdaptiveSurfaceBackdrop, AdaptiveSurfacePopup, AdaptiveSurfacePortal, AdaptiveSurfaceProvider, useAdaptiveSurface,
} from "@anaphor/system";
import {
  ArrowRight, ArrowUpRight, ArrowsInLineVertical, ArrowsOutLineVertical, CaretLeft, CaretRight, GithubLogo,
  MagnifyingGlass, Moon, Plus, SidebarSimple, Sun, X,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { AnaphorMark } from "../../../components/anaphor-mark";
import { blurb, changelog, flatNav, getDoc } from "./data";
import { Halftone, NavIcon, useAsk, useShell, useThemeSwitch, type Shell } from "./shared";

const navQuery = "(max-width: 47.999rem)";
const railQuery = "(max-width: 63.999rem)";
const NAV_WIDTH = 248;
const RAIL_WIDTH = 272;
// 28px visual, 40px pointer target via a 6px bleed; neighbours sit 12px apart so bleeds meet without overlapping.
// Touch: the button itself grows to 44px and the bleed is dropped.
const iconButton = "relative grid size-7 shrink-0 place-items-center rounded-[4px] text-(--pws-muted) transition-[color,background-color] duration-150 ease-out hover:bg-(--pws-hover) hover:text-(--pws-ink) active:bg-(--pws-hover) aria-expanded:text-(--pws-ink) disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-(--pws-ink) before:absolute before:-inset-1.5 pointer-coarse:size-11 pointer-coarse:before:hidden [&>svg]:size-4 pointer-coarse:[&>svg]:size-5";
const ringButton = "inline-flex items-center gap-1.5 rounded-[4px] text-(--pws-ink) shadow-[0_0_0_1px_var(--pws-ring)] transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-hover) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--pws-ink)";
const sheet = "pws pws-plus pws-sheet fixed inset-y-0 z-[var(--anaphor-z-overlay)] flex w-[min(20rem,calc(100vw-3rem))] flex-col shadow-card outline-none";
const backdrop = "pws-backdrop fixed inset-0 z-[var(--anaphor-z-backdrop)] bg-black/30";

function useMatches(query: string) {
  const subscribe = useCallback((notify: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", notify);
    return () => list.removeEventListener("change", notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/** Back/forward through pages visited in this session, like the reference's window chrome. */
function useVisits(shell: Shell) {
  const [visits, setVisits] = useState({ stack: [shell.active], index: 0 });
  const go = (id: string) => {
    if (id === shell.active) return;
    setVisits(({ stack, index }) => ({ stack: [...stack.slice(0, index + 1), id], index: index + 1 }));
    shell.setActive(id);
  };
  const step = (delta: number) => {
    const index = visits.index + delta;
    const id = visits.stack[index];
    if (!id) return;
    setVisits({ ...visits, index });
    shell.setActive(id);
  };
  return { go, back: () => step(-1), forward: () => step(1), canBack: visits.index > 0, canForward: visits.index < visits.stack.length - 1 };
}

export function StudioPlus() {
  const shell = useShell();
  const visits = useVisits(shell);
  const navSheetMode = useMatches(navQuery);
  const railSheetMode = useMatches(railQuery);
  const [navOpen, setNavOpen] = useState(true);
  const [railOpen, setRailOpen] = useState(true);
  const [navSheet, setNavSheet] = useState(false);
  const [railSheet, setRailSheet] = useState(false);
  // Opening and closing use Anaphor's sidebar timing: 240ms ease-out in, 220ms with a quicker settle out.
  const [closing, setClosing] = useState(false);
  const navTrigger = useRef<HTMLButtonElement>(null);
  const railTrigger = useRef<HTMLButtonElement>(null);

  const navColumn = !navSheetMode && navOpen ? NAV_WIDTH : 0;
  const railColumn = !railSheetMode && railOpen ? RAIL_WIDTH : 0;
  const toggleNav = () => {
    if (navSheetMode) { setNavSheet(true); return; }
    setClosing(navOpen);
    setNavOpen(!navOpen);
  };
  const toggleRail = () => {
    if (railSheetMode) { setRailSheet(true); return; }
    setClosing(railOpen);
    setRailOpen(!railOpen);
  };

  return <div data-closing={closing ? "" : undefined} className="pws pws-plus pws-shell fixed inset-0 grid min-h-0 grid-rows-[auto_minmax(0,1fr)] text-ui antialiased"
    style={{ gridTemplateColumns: `${navColumn}px minmax(0, 1fr) ${railColumn}px` }}>
    <header className="col-span-3 flex min-h-10 items-center gap-3 border-b-[length:var(--anaphor-border-hairline)] border-(--pws-rule) bg-(--pws-side) ps-[max(0.625rem,env(safe-area-inset-left))] pe-[max(0.625rem,env(safe-area-inset-right))] pt-[env(safe-area-inset-top)] pointer-coarse:min-h-12 pointer-coarse:gap-1">
      <button ref={navTrigger} type="button" className={iconButton} onClick={toggleNav}
        aria-label={navSheetMode ? "Open navigation" : navOpen ? "Hide navigation" : "Show navigation"} aria-expanded={navSheetMode ? navSheet : navOpen}><SidebarSimple /></button>
      <button type="button" className={iconButton} aria-label="Back" disabled={!visits.canBack} onClick={visits.back}><CaretLeft /></button>
      <button type="button" className={iconButton} aria-label="Forward" disabled={!visits.canForward} onClick={visits.forward}><CaretRight /></button>
      <div className="flex-1" />
      <button ref={railTrigger} type="button" className={iconButton} onClick={toggleRail}
        aria-label={railSheetMode ? "Open changelog and ask" : railOpen ? "Hide changelog and ask" : "Show changelog and ask"} aria-expanded={railSheetMode ? railSheet : railOpen}><SidebarSimple className="-scale-x-100" /></button>
    </header>
    <AdaptiveSurfaceProvider mobileQuery={navQuery} desktopOpen={navOpen} onDesktopOpenChange={setNavOpen} mobileOpen={navSheet} onMobileOpenChange={setNavSheet}>
      <Sidebar shell={shell} open={navOpen} onPick={visits.go} triggerRef={navTrigger} />
    </AdaptiveSurfaceProvider>
    <Main shell={shell} />
    <AdaptiveSurfaceProvider mobileQuery={railQuery} desktopOpen={railOpen} onDesktopOpenChange={setRailOpen} mobileOpen={railSheet} onMobileOpenChange={setRailSheet}>
      <Rail title={getDoc(shell.active).title} open={railOpen} triggerRef={railTrigger} />
    </AdaptiveSurfaceProvider>
  </div>;
}

function Sidebar({ shell, open, onPick, triggerRef }: { shell: Shell; open: boolean; onPick: (id: string) => void; triggerRef: RefObject<HTMLButtonElement | null> }) {
  const { mobile, setMobileOpen } = useAdaptiveSurface();
  const [searching, setSearching] = useState(false);
  const theme = useThemeSwitch();
  const search = useRef<HTMLInputElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  return <AdaptiveSurfacePortal>
    <AdaptiveSurfaceBackdrop className={backdrop} />
    <AdaptiveSurfacePopup finalFocus={triggerRef} render={
      <aside aria-label="Navigation" data-side="left" inert={!mobile && !open} className={mobile
        ? `${sheet} start-0 bg-(--pws-side) ps-[env(safe-area-inset-left)]`
        : "col-start-1 row-start-2 flex min-h-0 justify-end overflow-hidden border-e-[length:var(--anaphor-border-hairline)] border-(--pws-rule) bg-(--pws-side)"} />
    }>
      {/* Fixed width, pinned to the panel's inner edge: as the track narrows, the panel leaves with that edge. */}
      <div className="flex min-h-0 w-full shrink-0 flex-col md:w-[248px]">
        <div className="flex min-h-11 items-center justify-between ps-4 pe-3 pt-[env(safe-area-inset-top)] md:pt-3">
          <AnaphorMark className="size-5 text-(--pws-ink)" />
          {mobile && <button type="button" className={iconButton} aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X /></button>}
        </div>
        <p className="mt-2 px-4 text-ui text-(--pws-muted) text-pretty"><b className="font-medium text-(--pws-ink)">Anaphor</b>{blurb.slice("Anaphor".length)}</p>
        <div className="px-4 pt-3">
          <a href="#registry" className={`${ringButton} h-8 px-2.5 text-small pointer-coarse:h-11 [&>svg]:size-3`}>Install from registry <ArrowRight /></a>
        </div>
        <div className="mt-6 flex items-center gap-3 px-3 pointer-coarse:gap-1">
          <button type="button" className={iconButton} aria-label="Expand all groups" onClick={() => shell.setAll(true)}><ArrowsOutLineVertical /></button>
          <button type="button" className={iconButton} aria-label="Collapse all groups" onClick={() => shell.setAll(false)}><ArrowsInLineVertical /></button>
          <button ref={searchToggle} type="button" className={iconButton} aria-label="Filter pages" aria-expanded={searching}
            onClick={() => { setSearching(value => !value); if (searching) shell.setQuery(""); else requestAnimationFrame(() => search.current?.focus()); }}><MagnifyingGlass /></button>
        </div>
        {searching && <div className="mx-3 mt-2">
          <input ref={search} value={shell.query} onChange={event => shell.setQuery(event.target.value)} enterKeyHint="search" autoCapitalize="none" autoCorrect="off"
            onKeyDown={event => { if (event.key === "Escape" && shell.query) { event.stopPropagation(); shell.setQuery(""); } else if (event.key === "Escape") { event.stopPropagation(); setSearching(false); requestAnimationFrame(() => searchToggle.current?.focus()); } }}
            aria-label="Filter pages" placeholder="Filter pages" className="h-9 w-full rounded-[4px] border border-(--pws-field) bg-(--pws-main) px-2.5 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pws-ink) pointer-fine:text-ui" />
        </div>}
        <nav aria-label="Pages" className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
          <ul>{shell.groups.map(group => {
            const groupOpen = shell.isOpen(group.id);
            return <li key={group.id}>
              <button type="button" aria-expanded={groupOpen} onClick={() => shell.toggleGroup(group.id)} className="flex min-h-8 w-full items-center gap-2 rounded-[4px] px-1.5 text-start text-(--pws-muted) transition-[color,background-color] duration-150 ease-out hover:bg-(--pws-hover) hover:text-(--pws-ink) active:bg-(--pws-hover) focus-visible:outline-2 focus-visible:outline-(--pws-ink) pointer-coarse:min-h-11">
                <NavIcon name={group.icon} className="size-4 shrink-0" />{group.label}
              </button>
              {groupOpen && <ul className="ms-[15px] border-s-[length:var(--anaphor-border-hairline)] border-(--pws-rule) ps-1.5">{group.items.map(item => {
                const current = shell.active === item.id;
                return <li key={item.id}>
                  <button type="button" aria-current={current ? "page" : undefined} title={item.label}
                    onClick={() => { onPick(item.id); if (mobile) setMobileOpen(false); }}
                    className="group/item flex min-h-8 w-full items-center gap-2 rounded-[2px] px-1.5 text-start text-(--pws-text) transition-[background-color] duration-150 ease-out hover:bg-(--pws-hover) active:bg-(--pws-hover) aria-[current=page]:bg-(--pws-ink) aria-[current=page]:text-(--pws-main) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pws-ink) pointer-coarse:min-h-11">
                    <NavIcon name={item.icon} className="size-4 shrink-0 text-(--pws-muted) group-aria-[current=page]/item:text-current" /><span className="truncate">{item.label}</span>
                  </button>
                </li>;
              })}</ul>}
            </li>;
          })}</ul>
          {shell.groups.length === 0 && <p className="px-1.5 py-2 text-(--pws-muted)">No pages match “{shell.query}”.</p>}
        </nav>
        <div className="flex items-center justify-between px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <a href="https://github.com" className={iconButton} aria-label="Source on GitHub"><GithubLogo /></a>
          <button type="button" className={iconButton} disabled={!theme.mounted} aria-label={`Switch to ${theme.dark ? "light" : "dark"} theme`} onClick={event => theme.toggle(event.currentTarget, event.detail !== 0)}>{theme.dark ? <Sun /> : <Moon />}</button>
        </div>
      </div>
    </AdaptiveSurfacePopup>
  </AdaptiveSurfacePortal>;
}

function Main({ shell }: { shell: Shell }) {
  const doc = getDoc(shell.active);
  const entry = flatNav.find(item => item.id === shell.active);
  const scroller = useRef<HTMLElement>(null);
  // A new page starts at its top, not wherever the previous one was scrolled to.
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [shell.active]);
  return <main ref={scroller} className="col-start-2 row-start-2 min-w-0 overflow-y-auto overscroll-contain bg-(--pws-main)">
    <div aria-hidden="true" className="pws-hero-fade bg-(--pws-paper) px-6 pt-6 pb-16">
      <Halftone className="mx-auto h-auto w-full max-w-[624px] text-(--pws-dots)" />
    </div>
    <article className="mx-auto -mt-6 max-w-[760px] px-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-10">
      <p className="flex items-center gap-1.5 text-small text-(--pws-muted)"><NavIcon name={entry?.icon} className="size-3.5" />{entry?.group.label}</p>
      <h1 className="mt-3 font-heading text-title-small leading-[1.1] uppercase text-(--pws-ink) text-balance [overflow-wrap:anywhere]">{doc.title}</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-(--pws-accent) ps-3 pe-2.5 text-(--pws-accent-fg) transition-[background-color,transform] duration-150 ease-out hover:bg-(--pws-accent-hover) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--pws-ink) pointer-coarse:h-11 [&>svg]:size-3.5">{doc.primary} <ArrowUpRight /></button>
        <a href="https://github.com" className={`${ringButton} h-9 px-3 pointer-coarse:h-11 [&>svg]:size-3.5`}><GithubLogo /> Source</a>
      </div>
      <dl className="mt-10 max-w-[520px] space-y-2 border-t-[length:var(--anaphor-border-hairline)] border-(--pws-rule) pt-4">
        {doc.meta.map(([label, value]) => <div key={label} className="flex items-baseline">
          <dt className="shrink-0 text-small text-(--pws-muted)">{label}</dt><span aria-hidden="true" className="pws-leader" />
          <dd className="max-w-[60%] truncate text-end font-mono text-small text-(--pws-ink) tabular-nums" title={value}>{value}</dd>
        </div>)}
      </dl>
      <div className="mt-8 max-w-reading space-y-4 text-body text-(--pws-text)">
        <p className="text-(--pws-ink) text-pretty">{doc.lede}</p>
        {doc.body.map(paragraph => <p key={paragraph} className="text-pretty">{paragraph}</p>)}
      </div>
    </article>
  </main>;
}

/** iOS never resizes the layout viewport for the keyboard; lift the sheet's ask field by what the keyboard covers. */
function useKeyboardInset(enabled: boolean) {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!enabled || !viewport) return;
    const sync = () => setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => { viewport.removeEventListener("resize", sync); viewport.removeEventListener("scroll", sync); };
  }, [enabled]);
  return inset;
}

function Rail({ title, open, triggerRef }: { title: string; open: boolean; triggerRef: RefObject<HTMLButtonElement | null> }) {
  const { mobile, setMobileOpen } = useAdaptiveSurface();
  const ask = useAsk();
  const input = useRef<HTMLInputElement>(null);
  const keyboard = useKeyboardInset(mobile);
  return <AdaptiveSurfacePortal>
    <AdaptiveSurfaceBackdrop className={backdrop} />
    <AdaptiveSurfacePopup finalFocus={triggerRef} render={
      <aside aria-label="Changelog and ask" data-side="right" inert={!mobile && !open} className={mobile
        ? `${sheet} end-0 bg-(--pws-side) pe-[env(safe-area-inset-right)]`
        : "col-start-3 row-start-2 flex min-h-0 overflow-hidden border-s-[length:var(--anaphor-border-hairline)] border-(--pws-rule) bg-(--pws-side)"} />
    }>
      <div className="flex min-h-0 w-full shrink-0 flex-col lg:w-[272px]">
        <section aria-labelledby="studio-plus-changelog" className="border-b-[length:var(--anaphor-border-hairline)] border-(--pws-rule) px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-5 lg:pt-4">
          <div className="flex items-center justify-between">
            <h2 id="studio-plus-changelog" className="font-sans text-ui font-medium tracking-normal normal-case text-(--pws-ink)">Changelog</h2>
            {mobile && <button type="button" className={`${iconButton} -me-1`} aria-label="Close changelog and ask" onClick={() => setMobileOpen(false)}><X /></button>}
          </div>
          <ol className="mt-3 space-y-3.5">{changelog.slice(0, 3).map((entry, index) => <li key={entry.version} className="relative ps-4">
            <span aria-hidden="true" className={`absolute start-0 top-[6px] size-[7px] rounded-full border ${index === 0 ? "border-(--pws-ink) bg-(--pws-ink)" : "border-(--pws-muted)"}`} />
            {index < 2 && <span aria-hidden="true" className="absolute start-[3px] top-[18px] -bottom-3 w-px bg-(--pws-rule)" />}
            <div className="flex items-baseline justify-between gap-2">
              <span className="rounded-[3px] bg-(--pws-well) px-1 font-mono text-small text-(--pws-ink)">{entry.version}</span>
              <time className="font-mono text-small text-(--pws-muted) tabular-nums">{entry.date}</time>
            </div>
            <p className="mt-1 text-small text-(--pws-muted) text-pretty">{entry.note}</p>
          </li>)}</ol>
        </section>
        <div className="grid flex-1 place-items-center"><AnaphorMark className="size-12 text-(--pws-rule)" /></div>
        <section aria-label="Ask" className="px-3" style={{ paddingBottom: `max(0.5rem, env(safe-area-inset-bottom), ${keyboard}px)` }}>
          <div aria-live="polite" className="mb-2 max-h-40 space-y-2 overflow-y-auto overscroll-contain rounded-[4px] bg-(--pws-well) px-2.5 py-2 text-small text-(--pws-muted)">
            {ask.messages.length === 0 ? <p>Ask about this page, a component contract, or a past decision.</p>
              : ask.messages.map(message => <div key={message.id}><p className="text-(--pws-ink)">{message.question}</p><p>No assistant is connected in this prototype.</p></div>)}
          </div>
          <form className="flex items-center gap-2" onSubmit={event => { event.preventDefault(); ask.submit(); }}>
            <button type="button" className={`${iconButton} shadow-[0_0_0_1px_var(--pws-ring)]`} aria-label="Ask about this page" onClick={() => { ask.setDraft(`About “${title}”: `); input.current?.focus(); }}><Plus /></button>
            <div className="flex h-8 min-w-0 flex-1 items-center rounded-[4px] border border-(--pws-field) bg-(--pws-main) pe-2 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-(--pws-ink) pointer-coarse:h-11">
              <input ref={input} value={ask.draft} onChange={event => ask.setDraft(event.target.value)} onKeyDown={ask.onKeyDown} enterKeyHint="send" aria-label="Ask a question" placeholder="Ask"
                className="h-full min-w-0 flex-1 bg-transparent px-2 text-base text-(--pws-ink) outline-none placeholder:text-(--pws-muted) pointer-fine:text-small" />
              <kbd aria-hidden="true" className="shrink-0 font-mono text-small text-(--pws-muted)">↵</kbd>
            </div>
          </form>
          <div className="mt-1 flex justify-end">
            <a href="#help" className="inline-flex min-h-8 items-center px-2 text-small text-(--pws-muted) hover:text-(--pws-ink) pointer-coarse:min-h-11">Help</a>
            <a href="#privacy" className="inline-flex min-h-8 items-center px-2 text-small text-(--pws-muted) hover:text-(--pws-ink) pointer-coarse:min-h-11">Privacy</a>
          </div>
        </section>
      </div>
    </AdaptiveSurfacePopup>
  </AdaptiveSurfacePortal>;
}
