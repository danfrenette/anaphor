"use client";

import {
  AdaptiveSurfaceBackdrop, AdaptiveSurfaceClose, AdaptiveSurfacePopup,
  AdaptiveSurfacePortal, AdaptiveSurfaceProvider, AdaptiveSurfaceTrigger,
  Tabs, TabsList, TabsPanel, TabsTab, Text, useAdaptiveSurface,
} from "@anaphor/system";
import { SidebarSimple } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ComponentCode } from "./component-code";
import { ControlsContext, type Playground } from "./playground-context";
import { groups } from "./manual-navigation";

type PageTools = { title: string; sectionId: string; available: boolean; target: (element: HTMLDivElement | null) => void; triggerTarget: HTMLDivElement | null; setTriggerTarget: (element: HTMLDivElement | null) => void };
const PageToolsContext = createContext<PageTools | null>(null);
const toggleClassName = [
  "grid size-11 shrink-0 place-items-center rounded-md border-0 bg-transparent text-muted-foreground",
  "motion-safe:transition-[color,background-color,transform] duration-150 ease-[var(--anaphor-ease-out)]",
  "hover:bg-muted hover:text-foreground motion-safe:active:scale-[0.96]",
  "focus-visible:outline-2 focus-visible:outline-ring",
].join(" ");

export function PagePlaygroundHost({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const page = groups.flatMap(group => group.items).find(item => item.href === (pathname === "/" ? "/#purpose" : pathname));
  const [playgrounds, setPlaygrounds] = useState<Playground[]>([]);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const [triggerTarget, setTriggerTarget] = useState<HTMLDivElement | null>(null);
  const register = useCallback((playground: Playground) => {
    setPlaygrounds(current => [...current, playground]);
    return () => setPlaygrounds(current => current.filter(entry => entry !== playground));
  }, []);
  const activeId = page?.id;
  return <ControlsContext value={{ register, activeId, target }}>
    <PageToolsContext value={page ? { title: page?.label ?? "Manual", sectionId: activeId ?? "purpose", available: playgrounds.some(item => item.sectionId === activeId), target: setTarget, triggerTarget, setTriggerTarget } : null}>
      {children}
    </PageToolsContext>
  </ControlsContext>;
}

export function ManualPageToolsTrigger() {
  const tools = useContext(PageToolsContext);
  if (!tools) return null;
  const { setTriggerTarget } = tools;
  return <div ref={element => setTriggerTarget(element)} className="ms-auto" />;
}

function PageToolsPopup(props: ComponentProps<typeof AdaptiveSurfacePopup>) {
  const { mobile, desktopOpen } = useAdaptiveSurface();
  return <AdaptiveSurfacePopup {...props} data-page-tools-desktop={!mobile ? "" : undefined} data-page-tools-open={desktopOpen ? "" : undefined}
    render={<div role={mobile ? "dialog" : "complementary"} inert={!mobile && !desktopOpen} aria-hidden={!mobile && !desktopOpen || undefined} />} />;
}

function preparePageToolsMotion(element: HTMLButtonElement, opening: boolean, animate: boolean) {
  const shell = element.closest<HTMLElement>("[data-app-shell]");
  if (!shell) return;
  const styles = getComputedStyle(element);
  shell.style.setProperty("--manual-tools-duration", animate ? styles.getPropertyValue(opening ? "--anaphor-sidebar-duration" : "--anaphor-sidebar-exit-duration") : "0ms");
  shell.style.setProperty("--manual-tools-ease", styles.getPropertyValue(opening ? "--anaphor-ease-out" : "--anaphor-sidebar-exit-ease"));
}

function PageToolsToggle(props: ComponentProps<typeof AdaptiveSurfaceTrigger>) {
  const { mobile, mobileOpen, desktopOpen, setDesktopOpen } = useAdaptiveSurface();
  const open = mobile ? mobileOpen : desktopOpen;
  return <AdaptiveSurfaceTrigger {...props} aria-label={open ? "Close page tools" : "Open page tools"} aria-expanded={open}
    onClick={event => { if (!mobile) { preparePageToolsMotion(event.currentTarget, !desktopOpen, event.detail !== 0); setDesktopOpen(!desktopOpen); } }} />;
}

function PageToolsClose({ onDesktopClose, ...props }: ComponentProps<"button"> & { onDesktopClose: () => void }) {
  const { mobile, setDesktopOpen } = useAdaptiveSurface();
  return mobile ? <AdaptiveSurfaceClose {...props} /> : <button {...props} onClick={event => { preparePageToolsMotion(event.currentTarget, false, event.detail !== 0); setDesktopOpen(false); onDesktopClose(); }} />;
}

export function ManualPageTools() {
  const tools = useContext(PageToolsContext);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [view, setView] = useState("controls");
  const panelId = useId();
  if (!tools) return null;
  const { title, sectionId, available, target, triggerTarget } = tools;
  return <AdaptiveSurfaceProvider mobileQuery="(max-width: 63.999rem)" desktopOpen={desktopOpen} onDesktopOpenChange={setDesktopOpen} mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen}>
    {triggerTarget && createPortal(<PageToolsToggle ref={trigger} aria-controls={panelId} className={toggleClassName}><SidebarSimple aria-hidden="true" className="size-4 [transform:scaleX(-1)]" /></PageToolsToggle>, triggerTarget)}
    <AdaptiveSurfacePortal>
    <AdaptiveSurfaceBackdrop className="fixed inset-0 z-[var(--anaphor-z-backdrop)] bg-black/35" />
    <PageToolsPopup id={panelId} aria-label={`${title} tools`} initialFocus={close} finalFocus={trigger}
      className={[
        "col-start-3 row-start-2 flex min-h-0 w-80 flex-col",
        "bg-muted text-foreground",
        "max-lg:fixed max-lg:inset-y-0 max-lg:end-0 max-lg:z-[var(--anaphor-z-overlay)]",
        "max-lg:w-[min(24rem,calc(100vw-2rem))] lg:relative",
      ].join(" ")}>
      <div className="flex min-h-14 shrink-0 items-center justify-between gap-2 px-4">
        <Text as="h2" variant="ui">{title} tools</Text>
        <PageToolsClose ref={close} onDesktopClose={() => trigger.current?.focus()} aria-label="Close page tools" className={toggleClassName}><SidebarSimple aria-hidden="true" className="size-4 [transform:scaleX(-1)]" /></PageToolsClose>
      </div>
      <Tabs value={available ? view : "code"} onValueChange={value => { if (value) setView(value); }} className="flex min-h-0 flex-1 flex-col px-4 pb-4">
        <TabsList aria-label="Component tools" className="shrink-0">
          <TabsTab value="controls" disabled={!available}>Controls</TabsTab>
          <TabsTab value="code">Code</TabsTab>
        </TabsList>
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <TabsPanel value="controls" keepMounted className="data-[hidden]:hidden">
            {!available && <p className="text-small text-muted-foreground">No controls in this panel.</p>}
            <div ref={element => target(element)} />
          </TabsPanel>
          <TabsPanel value="code" keepMounted className="data-[hidden]:hidden"><ComponentCode sectionId={sectionId} /></TabsPanel>
        </div>
      </Tabs>
    </PageToolsPopup>
  </AdaptiveSurfacePortal></AdaptiveSurfaceProvider>;
}
