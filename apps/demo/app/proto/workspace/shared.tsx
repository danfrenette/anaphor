"use client";
// Throwaway prototype helpers — deleted with /proto/workspace.

import {
  Bell, Command, Cube, Cursor, Flag, Hand, Layout, MapTrifold, Palette, Path, Ruler,
  Shapes, Square, SquaresFour, Table, TextAa, type Icon, type IconProps,
} from "@phosphor-icons/react";
import { useTheme } from "@anaphor/system";
import { createElement, useMemo, useState, type KeyboardEvent } from "react";
import { nav } from "./data";

const iconMap: Record<string, Icon> = {
  squares: SquaresFour, palette: Palette, text: TextAa, ruler: Ruler, square: Square, cube: Cube,
  cursor: Cursor, bell: Bell, layout: Layout, command: Command, table: Table, path: Path, hand: Hand,
  shapes: Shapes, map: MapTrifold, flag: Flag,
};

export function NavIcon({ name, ...props }: IconProps & { name: string | undefined }) {
  return createElement(iconMap[name ?? ""] ?? Flag, { "aria-hidden": true, ...props });
}

export function useShell(initial = "workspace-shell") {
  const [active, setActive] = useState(initial);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(nav.map(group => group.id)));
  const [query, setQuery] = useState("");
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return nav;
    return nav.map(group => ({ ...group, items: group.items.filter(item => item.label.toLowerCase().includes(q)) })).filter(group => group.items.length);
  }, [query]);
  const isOpen = (id: string) => query.trim() !== "" || expanded.has(id);
  const toggleGroup = (id: string) => setExpanded(previous => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const setAll = (open: boolean) => setExpanded(open ? new Set(nav.map(group => group.id)) : new Set());
  return { active, setActive, groups, isOpen, toggleGroup, setAll, query, setQuery };
}

export type Shell = ReturnType<typeof useShell>;

type Message = { id: number; question: string };

export function useAsk() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const submit = () => {
    const question = draft.trim();
    if (!question) return;
    setMessages(previous => [...previous, { id: Date.now(), question }]);
    setDraft("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey || !event.shiftKey)) {
      event.preventDefault();
      submit();
    }
  };
  return { draft, setDraft, messages, submit, onKeyDown };
}

export function useThemeSwitch() {
  const { resolvedTheme, mounted, toggleTheme } = useTheme();
  const dark = mounted && resolvedTheme === "dark";
  return { dark, mounted, toggle: (element: HTMLElement, animate: boolean) => void toggleTheme(element, { animate }) };
}

/** A dithered drawing of a three-pane workspace, built from dots. Decorative. */
export function Halftone({ className }: { className?: string }) {
  const dots = useMemo(() => {
    const cols = 104, rows = 40, cell = 6;
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const inside = (u: number, v: number, x0: number, x1: number, y0: number, y1: number) => u >= x0 && u <= x1 && v >= y0 && v <= y1;
    const out: { x: number; y: number; r: number }[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const u = x / cols, v = y / rows;
        const su = u;
        let d = 0;
        if (inside(su, v, 0.2, 0.33, 0.1, 0.9)) d = 0.32;
        if (inside(su, v, 0.35, 0.7, 0.06, 0.94)) d = 0.12;
        if (inside(su, v, 0.72, 0.84, 0.1, 0.9)) d = 0.26;
        if (inside(su, v, 0.39, 0.6, 0.16, 0.22)) d = 0.92;
        for (const line of [0.32, 0.4, 0.48, 0.56, 0.64, 0.72]) if (inside(su, v, 0.39, line === 0.72 ? 0.55 : 0.66, line, line + 0.03)) d = 0.6;
        for (const line of [0.18, 0.26, 0.34, 0.42, 0.5]) if (inside(su, v, 0.22, 0.3, line, line + 0.025)) d = 0.7;
        const edge = [0.2, 0.33, 0.35, 0.7, 0.72, 0.84].some(e => Math.abs(su - e) < 0.006) && v > 0.08 && v < 0.92;
        if (edge) d = Math.max(d, 0.75);
        const shadow = inside(su, v, 0.36, 0.72, 0.94, 0.99) ? 0.35 : 0;
        d = Math.max(d, shadow);
        const vignette = 1 - Math.min(1, Math.hypot(u - 0.52, (v - 0.5) * 1.4) * 0.9);
        d *= 0.55 + vignette * 0.6;
        const threshold = ((bayer[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
        if (d < 0.05 || threshold > d * 1.5) continue;
        out.push({ x: x * cell + cell / 2, y: y * cell + cell / 2, r: 0.7 + d * 2.1 });
      }
    }
    return { dots: out, width: cols * cell, height: rows * cell };
  }, []);
  return <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${dots.width} ${dots.height}`} className={className} fill="currentColor">
    {dots.dots.map(dot => <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dot.r} />)}
  </svg>;
}

export function useModKey() {
  const [mod] = useState(() => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.userAgent) ? "⌘" : "Ctrl");
  return mod;
}
