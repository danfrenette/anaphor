"use client";
// Variant 2 — Label. Axis: typography as the design. Typewriter mono chrome, Bell Gothic caps, one paper ground, no icons.

import { useRef, useState } from "react";
import { blurb, changelog, flatNav, getDoc } from "./data";
import { useAsk, useModKey, useShell, useThemeSwitch, type Shell } from "./shared";

const tag = "relative inline-flex h-7 items-center gap-1 border border-(--pws-ink) px-2 font-mono text-[12px] text-(--pws-ink) transition-[background-color,color,transform] duration-150 ease-out hover:bg-(--pws-ink) hover:text-(--pws-main) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--pws-ink)";
const quiet = "relative font-mono text-[12px] text-(--pws-muted) underline decoration-dotted decoration-1 underline-offset-[0.25em] transition-[color] duration-150 ease-out hover:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink) before:absolute before:-inset-2";

export function Label() {
  const shell = useShell();
  const [navOpen, setNavOpen] = useState(() => window.matchMedia("(min-width: 48rem)").matches);
  return <div className="pws fixed inset-0 flex min-h-0 bg-(--pws-main) antialiased">
    {navOpen && <Sidebar shell={shell} onCollapse={() => setNavOpen(false)} />}
    <Main shell={shell} navOpen={navOpen} onExpand={() => setNavOpen(true)} />
    <Rail title={getDoc(shell.active).title} />
  </div>;
}

function Sidebar({ shell, onCollapse }: { shell: Shell; onCollapse: () => void }) {
  const theme = useThemeSwitch();
  return <aside aria-label="Navigation" className="flex w-[264px] shrink-0 flex-col border-e border-(--pws-rule) bg-(--pws-main) max-md:fixed max-md:inset-y-0 max-md:start-0 max-md:z-30 max-md:shadow-card">
    <header className="px-5 pt-5">
      <div className="flex items-start justify-between">
        <p className="font-heading text-[26px] leading-none tracking-[-0.01em] text-(--pws-ink) uppercase">Anaphor</p>
        <button type="button" className={quiet} onClick={onCollapse} aria-label="Hide navigation">hide</button>
      </div>
      <p className="mt-2 flex justify-between font-mono text-[11px] text-(--pws-muted) tabular-nums"><span>reference manual</span><span>n° 0.36.1</span></p>
      <p className="mt-4 border-t border-(--pws-rule) pt-3 font-mono text-[11.5px] leading-[1.6] text-(--pws-muted) text-pretty">{blurb}</p>
    </header>
    <div className="mx-5 mt-5 flex items-center border-b border-(--pws-ink) font-mono text-[12px] text-(--pws-ink) focus-within:border-b-2">
      <span aria-hidden="true">find&nbsp;›</span>
      <input value={shell.query} onChange={event => shell.setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") shell.setQuery(""); }}
        aria-label="Filter pages" className="h-8 min-w-0 flex-1 bg-transparent px-2 font-mono text-base text-(--pws-ink) outline-none pointer-fine:text-[12px]" />
    </div>
    <nav aria-label="Pages" className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
      {shell.groups.map(group => {
        const open = shell.isOpen(group.id);
        return <section key={group.id} className="mb-4">
          <button type="button" aria-expanded={open} onClick={() => shell.toggleGroup(group.id)}
            className="flex h-7 w-full items-center justify-between font-heading text-[11px] tracking-[0.08em] text-(--pws-muted) uppercase transition-[color] duration-150 ease-out hover:text-(--pws-ink) focus-visible:outline-2 focus-visible:outline-(--pws-ink)">
            <span>{group.label}</span><span className="font-mono text-[11px] tracking-normal normal-case tabular-nums">{open ? "–" : "+"} {String(group.items.length).padStart(2, "0")}</span>
          </button>
          {open && <ol className="mt-1">{group.items.map((item, index) => {
            const current = shell.active === item.id;
            return <li key={item.id}>
              <button type="button" aria-current={current ? "page" : undefined} onClick={() => shell.setActive(item.id)}
                className="grid min-h-7 w-full grid-cols-[2.25ch_1fr] gap-x-2 px-1.5 py-1 text-start font-mono text-[12px] leading-[1.45] text-(--pws-text) lowercase transition-[background-color,color] duration-150 ease-out hover:bg-(--pws-hover) aria-[current=page]:bg-(--pws-ink) aria-[current=page]:text-(--pws-main) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pws-ink)">
                <span className="tabular-nums opacity-60">{String(index + 1).padStart(2, "0")}</span><span className="text-pretty">{item.label}</span>
              </button>
            </li>;
          })}</ol>}
        </section>;
      })}
      {shell.groups.length === 0 && <p className="font-mono text-[12px] text-(--pws-muted)">nothing filed under “{shell.query}”.</p>}
    </nav>
    <footer className="flex items-center justify-between border-t border-(--pws-rule) px-5 py-3">
      <a href="https://github.com" className={quiet}>source ↗</a>
      <button type="button" className={quiet} disabled={!theme.mounted} onClick={event => theme.toggle(event.currentTarget, event.detail !== 0)} aria-label={`Switch to ${theme.dark ? "light" : "dark"} theme`}>
        {theme.dark ? "dark → light" : "light → dark"}
      </button>
    </footer>
  </aside>;
}

function Main({ shell, navOpen, onExpand }: { shell: Shell; navOpen: boolean; onExpand: () => void }) {
  const doc = getDoc(shell.active);
  const entry = flatNav.find(item => item.id === shell.active);
  const index = entry ? entry.group.items.findIndex(item => item.id === entry.id) + 1 : 0;
  return <main className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain">
    {!navOpen && <button type="button" className={`${quiet} absolute start-5 top-5 z-10`} onClick={onExpand} aria-label="Show navigation">index</button>}
    <article className="mx-auto max-w-[680px] px-6 pt-16 pb-28 sm:px-10">
      <section aria-label="Page label" className="border-[1.5px] border-(--pws-ink) px-6 pt-5 pb-6 text-(--pws-ink) sm:px-8">
        <p className="flex justify-between font-mono text-[11px] lowercase tabular-nums"><span>anaphor — {entry?.group.label}</span><span>n° {String(index).padStart(2, "0")}</span></p>
        <h1 className="mt-5 font-heading text-[34px] leading-[1.08] tracking-[-0.01em] uppercase text-balance [overflow-wrap:anywhere]">{doc.title}</h1>
        <dl className="mt-6 space-y-1.5 border-t border-(--pws-ink) pt-4 font-mono text-[12px]">
          {doc.meta.map(([label, value]) => <div key={label} className="flex items-baseline">
            <dt className="lowercase">{label}</dt><span aria-hidden="true" className="pws-leader" /><dd className="max-w-[60%] truncate text-end tabular-nums" title={value}>{value}</dd>
          </div>)}
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className={tag}>{doc.primary.toLowerCase()} ↗</button>
          <a href="https://github.com" className={tag}>source</a>
        </div>
      </section>
      <p className="mt-10 max-w-[62ch] text-[17px] leading-[1.5] text-(--pws-ink) text-pretty">{doc.lede}</p>
      <div className="mt-6 max-w-[62ch] space-y-4 text-[15px] leading-[1.65] text-(--pws-text)">
        {doc.body.map(paragraph => <p key={paragraph} className="text-pretty">{paragraph}</p>)}
      </div>
    </article>
  </main>;
}

function Rail({ title }: { title: string }) {
  const ask = useAsk();
  const mod = useModKey();
  const input = useRef<HTMLInputElement>(null);
  return <aside aria-label="Context" className="hidden w-[280px] shrink-0 flex-col border-s border-(--pws-rule) lg:flex">
    <section aria-labelledby="label-ledger" className="px-5 pt-5">
      <h2 id="label-ledger" className="font-heading text-[13px] tracking-[0.08em] text-(--pws-ink) uppercase">Ledger</h2>
      <ol className="mt-3 border-t border-(--pws-ink)">{changelog.map(entry => <li key={entry.version} className="border-b border-(--pws-rule) py-2.5 font-mono text-[11.5px]">
        <p className="flex justify-between text-(--pws-ink) tabular-nums"><span>{entry.version}</span><time>{entry.date.toLowerCase()}</time></p>
        <p className="mt-1 leading-[1.55] text-(--pws-muted) text-pretty">{entry.note}</p>
      </li>)}</ol>
    </section>
    <div className="flex-1" />
    <section aria-label="Ask" className="px-5 pb-4 font-mono text-[12px]">
      <div aria-live="polite" className="max-h-44 space-y-2 overflow-y-auto pb-3 leading-[1.55] text-(--pws-muted)">
        {ask.messages.map(message => <div key={message.id}><p className="text-(--pws-ink)">› {message.question}</p><p>no assistant is connected in this prototype.</p></div>)}
      </div>
      <form className="flex items-center border-b border-(--pws-ink) text-(--pws-ink) focus-within:border-b-2" onSubmit={event => { event.preventDefault(); ask.submit(); }}>
        <span aria-hidden="true">ask&nbsp;›</span>
        <input ref={input} value={ask.draft} onChange={event => ask.setDraft(event.target.value)} onKeyDown={ask.onKeyDown} aria-label="Ask a question" className="h-8 min-w-0 flex-1 bg-transparent px-2 font-mono text-base outline-none pointer-fine:text-[12px]" />
        <kbd className="shrink-0 font-mono text-[11px] text-(--pws-muted)">{mod}↵</kbd>
      </form>
      <div className="mt-3 flex justify-between">
        <button type="button" className={quiet} onClick={() => { ask.setDraft(`About “${title}”: `); input.current?.focus(); }}>ask about this page</button>
        <span className="flex gap-3"><a href="#help" className={quiet}>help</a><a href="#privacy" className={quiet}>privacy</a></span>
      </div>
    </section>
  </aside>;
}
