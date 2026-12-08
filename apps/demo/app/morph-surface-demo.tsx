"use client";

import { MorphSurface, Tabs, TabsList, TabsTab, TabsPanel } from "@anaphor/system";
import { Code, SlidersHorizontal } from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check } from "./playground-fields";
import { ComponentCode } from "./component-code";

const subscribeToMount = () => () => {};

export function MorphSurfaceDemo() {
  const [view, setView] = useState<"controls" | "code" | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  const [description, setDescription] = useState(true);
  const mounted = useSyncExternalStore(subscribeToMount, () => true, () => false);
  const example = <Tabs value={view} onValueChange={value => { if (value === "controls" || value === "code") setView(value); }}
    onKeyDownCapture={() => setKeyboard(true)} onPointerDownCapture={() => setKeyboard(false)}>
    <MorphSurface open={view !== null} onOpenChange={open => { if (!open) setView(null); }}
      title={view === "code" ? "Surface code" : "Surface controls"} viewKey={view ?? "closed"}
      wide={view === "code"} focusOnOpen={false} animate={!keyboard}
      bar={() => <div role="group" aria-label="Surface actions" className="flex items-center">
        <TabsList aria-label="Surface views" className={[
          "rounded-[18px] bg-transparent p-0",
          "[--radius-control:22px] [--tabs-item-size:44px] [&>[data-slot=tabs-indicator]]:p-0",
        ].join(" ")}>
          <TabsTab value="controls" aria-label="Example controls" aria-expanded={view === "controls"} onClick={() => { if (view === "controls") setView(null); }}>
            <SlidersHorizontal aria-hidden="true" /><span className="sr-only">Controls</span>
          </TabsTab>
          <TabsTab value="code" aria-label="Example code" aria-expanded={view === "code"} onClick={() => { if (view === "code") setView(null); }}>
            <Code aria-hidden="true" /><span className="sr-only">Code</span>
          </TabsTab>
        </TabsList>
      </div>}>
      <TabsPanel value="controls" keepMounted className="data-[hidden]:hidden">
        <Check label="Description" checked={description} onChange={setDescription} />
        {description && <p className="text-small">Persistent actions anchor the expanding content. Escape or an outside press dismisses it.</p>}
      </TabsPanel>
      <TabsPanel value="code" keepMounted className="data-[hidden]:hidden"><ComponentCode sectionId="morph-surface" /></TabsPanel>
    </MorphSurface>
  </Tabs>;
  return mounted ? createPortal(example, document.body) : null;
}
