// Throwaway prototype data — deleted with /proto/workspace.

export type NavItem = { id: string; label: string; icon: string };
export type NavGroup = { id: string; label: string; icon: string; items: NavItem[] };

export const nav: NavGroup[] = [
  { id: "foundations", label: "Foundations", icon: "squares", items: [
    { id: "color", label: "Color", icon: "palette" },
    { id: "typography", label: "Typography", icon: "text" },
    { id: "spacing", label: "Spacing", icon: "ruler" },
    { id: "radius", label: "Radius & elevation", icon: "square" },
  ] },
  { id: "components", label: "Components", icon: "cube", items: [
    { id: "button", label: "Button", icon: "cursor" },
    { id: "toast", label: "Toast notifications", icon: "bell" },
    { id: "workspace-shell", label: "Workspace shell", icon: "layout" },
    { id: "command-palette", label: "Command palette", icon: "command" },
    { id: "data-table", label: "Data table with sticky headers and column virtualisation", icon: "table" },
  ] },
  { id: "patterns", label: "Patterns", icon: "path", items: [
    { id: "fluid-hover", label: "Fluid hover", icon: "hand" },
    { id: "morph", label: "Morphing control surface", icon: "shapes" },
  ] },
  { id: "tours", label: "Tours", icon: "map", items: [
    { id: "tour-142", label: "Base UI toast notifications with six placements, keyboard dismissal and swipe gestures", icon: "flag" },
    { id: "tour-139", label: "Composable breadcrumb navigation", icon: "flag" },
  ] },
];

export const flatNav = nav.flatMap(group => group.items.map(item => ({ ...item, group })));

export type Doc = {
  title: string;
  lede: string;
  meta: [string, string][];
  body: string[];
  primary: string;
};

const docs: Record<string, Doc> = {
  "workspace-shell": {
    title: "One continuous canvas around the main work.",
    lede: "The card is the only required region. Navigation, context, and utilities sit on the surrounding canvas and leave no empty track when omitted.",
    meta: [["Updated", "10 Nov 2026"], ["Type", "Layout primitive"], ["Version", "0.36.0"], ["Consumers", "Manual, tours, registry"]],
    body: [
      "The workspace shell is the outermost frame of an application. It owns the grid, the scroll containers and the surfaces; it owns nothing about what goes inside them. A tour, a settings page and a data browser all mount into the same tracks.",
      "Regions are opt-in. Leaving out the context rail removes its track entirely rather than collapsing it to zero, so the main card never inherits a phantom gutter. The same rule applies to the top bar and the bottom utilities.",
      "Rails collapse independently. The keyboard shortcut toggles the nearest rail, and the collapsed state persists in a cookie so the first paint matches what the reader left behind.",
      "The shell never animates content that is already present. Opening a rail moves the card; it does not fade the card's contents in again.",
    ],
    primary: "Open playground",
  },
  "toast": {
    title: "Feedback that arrives, waits, and leaves.",
    lede: "Toasts confirm an action the reader just took. They never carry the only copy of an error and never steal focus.",
    meta: [["Updated", "04 Nov 2026"], ["Type", "Feedback"], ["Version", "0.35.2"], ["Placements", "Six"]],
    body: [
      "A toast stack lives in one of six placements and grows away from its edge. Hovering, focusing or hiding the tab pauses every timer in the stack, and each resumes with the time it had left.",
      "Swipe dismissal follows the placement: a bottom-right stack dismisses to the right, a top-centre stack upward. Velocity decides a short flick; distance decides a slow drag.",
      "Keyboard users reach the stack with F6 and dismiss the focused toast with Escape. Focus returns to the element that was active before the stack was entered.",
    ],
    primary: "Show a toast",
  },
  "tour-142": {
    title: "Base UI toast notifications with six placements, keyboard dismissal and swipe gestures",
    lede: "Readers of long-running jobs learn when work finishes without watching the page. Three business cases, eleven slices, nine pieces of evidence.",
    meta: [["Opened", "03 Nov 2026"], ["Type", "PR tour"], ["Revision", "08acb4e"], ["Status", "Ready for review"]],
    body: [
      "The first case covers confirmation after a destructive action. The undo affordance sits inside the toast and its timer pauses while the pointer rests on it.",
      "The second case covers background completion. A long export reports when it finishes, even if the reader switched tabs, and the toast waits until the tab is visible again.",
      "The final decision boundary lists the rollout: the package export is additive, the registry entry is new, and no existing consumer changes behaviour.",
    ],
    primary: "Open tour",
  },
};

export function getDoc(id: string): Doc {
  const known = docs[id];
  if (known) return known;
  const item = flatNav.find(entry => entry.id === id);
  return {
    title: item?.label ?? "Untitled",
    lede: `${item?.label ?? "This page"} is documented in the reference manual. This prototype only carries full copy for three pages; the shell is the subject here.`,
    meta: [["Updated", "28 Oct 2026"], ["Type", item?.group.label.replace(/s$/, "") ?? "Page"], ["Version", "0.34.1"], ["Status", "Stable"]],
    body: [
      "The shell treats every page the same way: an eyebrow naming the section, a heading, a row of actions, a metadata strip, then reading copy capped at the reading measure.",
    ],
    primary: "Open in manual",
  };
}

export const changelog = [
  { version: "v0.36.1", date: "10 Nov 2026", note: "Renames the design-system skill so agents find it by its package name." },
  { version: "v0.36.0", date: "04 Nov 2026", note: "Simplifies the public guides and the instructions agents read first." },
  { version: "v0.35.2", date: "04 Nov 2026", note: "Closes keyboard and gesture gaps in toast dismissal." },
  { version: "v0.35.0", date: "03 Nov 2026", note: "Adds toast notifications with six placements." },
  { version: "v0.34.0", date: "01 Nov 2026", note: "Adds composable breadcrumb navigation." },
];

export const blurb = "Anaphor is an executable reference manual and a source-owned component system for personal software and technical writing.";
