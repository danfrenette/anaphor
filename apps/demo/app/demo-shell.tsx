"use client";

import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbCurrent, BreadcrumbSeparator,
  CommandPalette,
  Kbd,
  KbdGroup,
  Text,
  useShortcut,
  ContentSections,
  useContentSections,
  BottomBar,
  BottomBarAction,
  BottomBarGroup,
  BottomBarStatus,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  WorkspaceShell,
  WorkspaceTopBar,
  WorkspaceCard,
  WorkspaceCardHeader,
  WorkspaceCardBody,
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarInsetContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  ThemeToggle,
  useSidebar,
} from "@anaphor/system";
import { MagnifyingGlass, Question } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { groups } from "./manual-navigation";
import { ManualPageTools, ManualPageToolsTrigger } from "./page-playground-host";
import { AnaphorMark } from "../components/anaphor-mark";

type SidebarPlacement = "left" | "right";
const SidebarPlacementContext = createContext<{ placement: SidebarPlacement; setPlacement: (placement: SidebarPlacement) => void } | null>(null);
export function useSidebarPlacement() {
  const context = useContext(SidebarPlacementContext);
  if (!context) throw new Error("Sidebar placement controls require DemoShell");
  return context;
}


function DemoSidebar({ onSearch }: { onSearch: () => void }) {
  const pathname = usePathname();
  const { activeId } = useContentSections();
  const { setMobileOpen } = useSidebar();
  const closeMobile = () => setMobileOpen(false, true);

  return (
    <Sidebar aria-label="Component manual navigation">
      <SidebarHeader className="border-0 px-3 pb-5 pt-3">
        <div className="flex min-h-11 items-center gap-2">
          <Link href="/" onNavigate={closeMobile} aria-label="Anaphor home" className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-2 text-foreground no-underline motion-safe:transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring">
            <AnaphorMark className="size-9 shrink-0" />
            <Text as="span" variant="ui" className="min-w-0 font-heading font-black uppercase tracking-tight">Anaphor</Text>
          </Link>
          <button type="button" aria-label="Search manual" onClick={() => { closeMobile(); onSearch(); }} className="grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-ring md:hidden"><MagnifyingGlass aria-hidden="true" className="size-4" /></button>
          <SidebarClose className="shrink-0" />
        </div>
      </SidebarHeader>

      <SidebarContent className="pt-0">
        <nav aria-label="Manual index">
          {groups.map((group) => (
            <SidebarGroup key={group.label} className="mt-6">
              {group.label && <SidebarGroupLabel className="mb-1 text-ui text-muted-foreground">{group.label}</SidebarGroupLabel>}
              <SidebarMenu>
                {group.items.map(({ id, label, href }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton className="min-h-8 text-reading data-active:font-medium" isActive={pathname === "/" ? id === (activeId === "principles" ? "purpose" : activeId) : pathname === href} render={<Link href={href} onNavigate={closeMobile} />}>
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}

function ManualPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { setMobileOpen } = useSidebar();
  const router = useRouter();
  return <CommandPalette open={open} onOpenChange={onOpenChange} title="Search the manual" placeholder="Find a component or foundation…"
      items={groups.flatMap(group => group.items.map(item => ({ ...item, group: group.label || "Manual", icon: undefined })))}
      onSelect={item => { setMobileOpen(false, true); router.push(item.href); }} />;
}

function ManualBreadcrumb() {
  const pathname = usePathname();
  const { activeId } = useContentSections();
  const current = pathname === "/"
    ? groups.flatMap(group => group.items.map(item => ({ group: group.label || "Manual", label: item.label, id: item.id, href: item.href }))).find(({ id }) => id === (activeId === "principles" ? "purpose" : activeId))
      ?? { group: "Manual", label: "Overview" }
    : groups.flatMap(group => group.items.map(item => ({ group: group.label || "Manual", label: item.label, href: item.href }))).find(({ href }) => href === pathname);
  const group = current?.group ?? "Manual";
  const label = current?.label ?? "Overview";

  return <Breadcrumb aria-label="Manual location"><BreadcrumbList>
    <BreadcrumbItem><span className="text-small text-muted-foreground">{group}</span></BreadcrumbItem>
    <BreadcrumbItem><BreadcrumbSeparator>/</BreadcrumbSeparator><BreadcrumbCurrent aria-current={pathname === "/" ? "location" : "page"} className="px-0 py-0">{label}</BreadcrumbCurrent></BreadcrumbItem>
  </BreadcrumbList></Breadcrumb>;
}

function ManualTopBar({ placement }: { placement: SidebarPlacement }) {
  const { desktopOpen } = useSidebar();
  const triggerInRail = desktopOpen && placement !== "right";
  return <WorkspaceTopBar className="relative">
    {triggerInRail && <div className="col-start-1 hidden items-center px-2 md:flex"><SidebarTrigger target="desktop" /></div>}
    <div className={`col-start-2 flex min-w-0 items-center gap-2 px-2 ${placement === "right" ? "md:pe-11" : ""}`}>
      <SidebarTrigger target="mobile" className="md:hidden" />
      {placement === "left" && !triggerInRail && <SidebarTrigger target="desktop" className="hidden md:grid" />}
      <SidebarInsetContent>
        <TabsList aria-label="Workspace views" className="min-w-0 bg-transparent p-0">
          <TabsTab value="manual" className="min-w-0 max-w-64 px-4">Reference manual</TabsTab>
        </TabsList>
      </SidebarInsetContent>
    </div>
    {placement === "right" && <div className="absolute inset-y-0 end-2 hidden items-center md:flex"><SidebarTrigger target="desktop" /></div>}
  </WorkspaceTopBar>;
}

export function DemoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarSide, setSidebarSide] = useState<SidebarPlacement>("left");
  const shellRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  useShortcut("Mod+K", () => setSearchOpen(true), { allowInInputs: true });
  useEffect(() => {
    if (pathname !== "/") {
      scrollContainerRef.current?.scrollTo(0, 0);
      return;
    }
    const redirect = () => { if (location.hash === "#button") location.replace("/button"); };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, [pathname]);
  useEffect(() => {
    shellRef.current?.setAttribute("data-hydrated", "true");
  }, []);

  return (
    <SidebarPlacementContext value={{ placement: sidebarSide, setPlacement: setSidebarSide }}>
      <ContentSections defaultScope enabled={pathname === "/"} scrollContainerRef={scrollContainerRef} className="contents [--anaphor-section-offset:calc(var(--spacing)*8)]">
        <Tabs defaultValue="manual" className="contents">
          <WorkspaceShell ref={shellRef} data-app-shell="">
            <SidebarProvider mode="uncontrolled" defaultOpen={true} shortcut="b" resizable={false} side={sidebarSide} layout="workspace">
              <a href="#content" className="fixed start-3 top-3 z-[var(--anaphor-z-a11y)] -translate-y-[200%] bg-foreground px-3 py-2 text-ui text-background focus-visible:translate-y-0">Skip to content</a>
              <ManualTopBar placement={sidebarSide} />
              <DemoSidebar onSearch={() => setSearchOpen(true)} />
              <SidebarInset>
                <WorkspaceCard>
                  <WorkspaceCardHeader><ManualBreadcrumb /><ManualPageToolsTrigger /></WorkspaceCardHeader>
                  <WorkspaceCardBody ref={scrollContainerRef}>
                    <TabsPanel value="manual" className="block">{children}</TabsPanel>
                  </WorkspaceCardBody>
                </WorkspaceCard>
              </SidebarInset>
              <ManualPageTools />
              <BottomBar appearance="integrated" aria-label="Manual utilities">
                <BottomBarGroup>
                  <BottomBarAction render={<a href="https://github.com/danfrenette/anaphor#readme" target="_blank" rel="noreferrer" />} aria-label="Help and documentation">
                    <Question aria-hidden="true" /><span className="hidden sm:inline">Help</span>
                  </BottomBarAction>
                  <BottomBarStatus className="hidden md:inline">Source registry · <span className="font-mono">v0.1</span></BottomBarStatus>
                </BottomBarGroup>
                <BottomBarGroup>
                  <BottomBarAction onClick={() => setSearchOpen(true)} aria-label="Search manual" aria-haspopup="dialog">
                    <MagnifyingGlass aria-hidden="true" /><span className="hidden sm:inline">Search</span>
                    <KbdGroup aria-hidden="true" className="ms-2 hidden lg:inline-flex"><Kbd>Mod</Kbd><Kbd>K</Kbd></KbdGroup>
                  </BottomBarAction>
                  <ThemeToggle className="min-h-10 min-w-10 rounded-sm px-2 text-small pointer-coarse:min-h-11 pointer-coarse:min-w-11" title="Switch theme"><span className="hidden sm:inline">Theme</span></ThemeToggle>
                </BottomBarGroup>
              </BottomBar>
              <ManualPalette open={searchOpen} onOpenChange={setSearchOpen} />
            </SidebarProvider>
          </WorkspaceShell>
        </Tabs>
      </ContentSections>
    </SidebarPlacementContext>
  );
}
