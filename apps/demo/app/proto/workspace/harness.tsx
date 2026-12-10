"use client";
// Throwaway prototype harness — deleted with /proto/workspace.

import { useTheme } from "@anaphor/system";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Label } from "./label";
import { Margin } from "./margin";
import { Studio } from "./studio";
import { StudioPlus } from "./studio-plus";

const variants = [
  { name: "Studio", Component: Studio },
  { name: "Label", Component: Label },
  { name: "Margin", Component: Margin },
  { name: "Studio+", Component: StudioPlus },
];

const subscribe = () => () => {};

export function Harness() {
  // Client-only: the variant comes from ?v and the shortcut hint from the platform.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? <><ThemeColor /><Picker /></> : null;
}

/** The theme toggle switches by class, so the per-scheme theme-color tags must follow it, not the OS. */
function ThemeColor() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    const color = resolvedTheme === "dark" ? "#1e2724" : "#e8e5df";
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => { meta.content = color; });
  }, [resolvedTheme]);
  return null;
}

function Picker() {
  const [current, setCurrent] = useState(() => {
    const v = Number.parseInt(new URLSearchParams(location.search).get("v") ?? "1", 10);
    return v >= 1 && v <= variants.length ? v - 1 : 0;
  });
  const [ready, setReady] = useState(false);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const highlight = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const move = () => {
      const el = items.current[current];
      if (!el || !highlight.current) return;
      highlight.current.style.width = `${el.offsetWidth}px`;
      highlight.current.style.transform = `translateX(${el.offsetLeft}px)`;
    };
    move();
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  }, [current]);

  useEffect(() => {
    const url = new URL(location.href);
    url.searchParams.set("v", String(current + 1));
    history.replaceState(null, "", url);
  }, [current]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const num = Number.parseInt(event.key, 10);
      if (num >= 1 && num <= variants.length) setCurrent(num - 1);
      else if (event.key === "ArrowRight") setCurrent(value => (value + 1) % variants.length);
      else if (event.key === "ArrowLeft") setCurrent(value => (value - 1 + variants.length) % variants.length);
    };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("keydown", onKey); };
  }, []);

  const Component = (variants[current] ?? variants[0])?.Component ?? Studio;
  return <>
    <Component key={current} />
    <nav className="proto-picker" aria-label="Prototype variants" data-ready={ready ? "" : undefined}>
      <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
      {variants.map((variant, index) => <button key={variant.name} ref={el => { items.current[index] = el; }} type="button" className="proto-picker-item"
        data-active={index === current ? "" : undefined} aria-current={index === current ? "true" : undefined} onClick={() => setCurrent(index)}>{variant.name}</button>)}
    </nav>
  </>;
}
