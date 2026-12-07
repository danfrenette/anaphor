"use client";

import {
  AdaptiveSurfaceBackdrop, AdaptiveSurfaceClose, AdaptiveSurfacePopup,
  AdaptiveSurfacePortal, AdaptiveSurfaceProvider, AdaptiveSurfaceTrigger,
  Tabs, TabsList, TabsPanel, TabsTab, Text,
} from "@anaphor/system";
import { SlidersHorizontal, X } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ComponentCode } from "./component-code";
import { ControlsContext, type Playground } from "./playground-context";
import { groups } from "./manual-navigation";

type PageTools = { title: string; sectionId: string; available: boolean; target: (element: HTMLDivElement | null) => void; triggerTarget: HTMLDivElement | null; setTriggerTarget: (element: HTMLDivElement | null) => void };
const PageToolsContext = createContext<PageTools | null>(null);

export function PagePlaygroundHost({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const page = groups.flatMap(group => group.items).find(item => item.href === pathname);
  const [playgrounds, setPlaygrounds] = useState<Playground[]>([]);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const [triggerTarget, setTriggerTarget] = useState<HTMLDivElement | null>(null);
  const register = useCallback((playground: Playground) => {
    setPlaygrounds(current => [...current, playground]);
    return () => setPlaygrounds(current => current.filter(entry => entry !== playground));
  }, []);
  const activeId = page?.id;
  return <ControlsContext value={{ register, activeId, target }}>
    <PageToolsContext value={{ title: page?.label ?? "Manual", sectionId: activeId ?? "purpose", available: playgrounds.some(item => item.sectionId === activeId), target: setTarget, triggerTarget, setTriggerTarget }}>
      {children}
    </PageToolsContext>
  </ControlsContext>;
}

export function ManualPageToolsTrigger() {
  const tools = useContext(PageToolsContext);
  if (!tools) return null;
  const { setTriggerTarget } = tools;
  return <div ref={element => setTriggerTarget(element)} className="ms-auto lg:hidden" />;
}

export function ManualPageTools() {
  const tools = useContext(PageToolsContext);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  if (!tools) return null;
  const { title, sectionId, available, target, triggerTarget } = tools;
  return <AdaptiveSurfaceProvider mobileQuery="(max-width: 63.999rem)" desktopOpen={true} onDesktopOpenChange={() => {}} mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen}>
    {triggerTarget && createPortal(<AdaptiveSurfaceTrigger ref={trigger} aria-label="Open page tools" className="grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"><SlidersHorizontal aria-hidden="true" className="size-4" /></AdaptiveSurfaceTrigger>, triggerTarget)}
    <AdaptiveSurfacePortal>
    <AdaptiveSurfaceBackdrop className="fixed inset-0 z-[var(--anaphor-z-backdrop)] bg-black/35" />
    <AdaptiveSurfacePopup aria-label={`${title} tools`} initialFocus={close} finalFocus={trigger}
      render={<aside />}
      className={[
        "col-start-3 row-start-2 flex min-h-0 w-80 flex-col",
        "bg-muted text-foreground",
        "max-lg:fixed max-lg:inset-y-0 max-lg:end-0 max-lg:z-[var(--anaphor-z-overlay)]",
        "max-lg:w-[min(24rem,calc(100vw-2rem))] lg:relative",
      ].join(" ")}>
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 px-4">
        <Text as="h2" variant="ui">{title} tools</Text>
        <AdaptiveSurfaceClose ref={close} aria-label="Close page tools" className="grid size-11 place-items-center rounded-md hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"><X aria-hidden="true" className="size-4" /></AdaptiveSurfaceClose>
      </header>
      <Tabs defaultValue="controls" className="flex min-h-0 flex-1 flex-col px-4 pb-4">
        <TabsList aria-label="Component tools" className="shrink-0">
          <TabsTab value="controls">Controls</TabsTab>
          <TabsTab value="code">Code</TabsTab>
        </TabsList>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <TabsPanel value="controls" keepMounted className="data-[hidden]:hidden">
            {!available && <p className="text-small text-muted-foreground">No interactive controls on this page.</p>}
            <div ref={element => target(element)} />
          </TabsPanel>
          <TabsPanel value="code" keepMounted className="data-[hidden]:hidden"><ComponentCode sectionId={sectionId} /></TabsPanel>
        </div>
      </Tabs>
    </AdaptiveSurfacePopup>
  </AdaptiveSurfacePortal></AdaptiveSurfaceProvider>;
}
