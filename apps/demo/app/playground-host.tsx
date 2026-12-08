"use client";

import { useContext, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ControlsContext, type Playground } from "./playground-context";
export { PagePlaygroundHost as PlaygroundHost } from "./page-playground-host";

export function PlaygroundControls({ sectionId, title, onReset, children }: Playground & { onReset: () => void; children: ReactNode }) {
  const host = useContext(ControlsContext);
  if (!host) throw new Error("PlaygroundControls must be inside PlaygroundHost");
  const { register, activeId, target } = host;
  useEffect(() => register({ sectionId, title }), [register, sectionId, title]);

  if (activeId !== sectionId || !target) return null;
  return createPortal(<>
    {children}
    <button className="mt-4 min-h-11 rounded-md px-2 text-label uppercase" type="button" onClick={onReset}>Reset controls</button>
  </>, target);
}
