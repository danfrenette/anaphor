import type { Route } from "next";
import { CheckSquare, RadioButton, CursorClick, House, Keyboard, ListDashes, MagnifyingGlass, Palette, Rectangle, ShareNetwork, SlidersHorizontal, Tag, TextAa, Textbox, UploadSimple, type Icon } from "@phosphor-icons/react";

type NavItem = { id: string; label: string; href: Route; icon: Icon };

export const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "",
    items: [
      { id: "purpose", label: "Overview", href: "/#purpose", icon: House },
    ],
  },
  {
    label: "Foundations",
    items: [
      { id: "color", label: "Color", href: "/color", icon: Palette },
      { id: "motion", label: "Motion", href: "/motion", icon: CursorClick },
      { id: "radius", label: "Radius", href: "/radius", icon: Rectangle },
      { id: "shadows", label: "Shadows", href: "/shadows", icon: Rectangle },
      { id: "spacing", label: "Spacing", href: "/spacing", icon: SlidersHorizontal },
      { id: "foundations", label: "Token reference", href: "/foundations", icon: Palette },
      { id: "typography", label: "Typography", href: "/typography", icon: TextAa },
    ],
  },
  {
    label: "Controls",
    items: [
      { id: "button", label: "Button", href: "/button", icon: Rectangle },
      { id: "checkbox", label: "Checkbox", href: "/checkbox", icon: CheckSquare },
      { id: "file-upload", label: "File upload", href: "/file-upload", icon: UploadSimple },
      { id: "input", label: "Input", href: "/input", icon: Textbox },
      { id: "markdown-editor", label: "Markdown editor", href: "/markdown-editor", icon: Textbox },
      { id: "radio-group", label: "Radio group", href: "/radio-group", icon: RadioButton },
      { id: "slider", label: "Slider", href: "/slider", icon: SlidersHorizontal },
      { id: "tag-button", label: "Tag button", href: "/tag-button", icon: Tag },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "badge", label: "Badge", href: "/badge", icon: Tag },
      { id: "card", label: "Card", href: "/card", icon: SlidersHorizontal },
      { id: "data-table", label: "Data table", href: "/data-table", icon: ListDashes },
      { id: "diff", label: "Diff", href: "/diff", icon: ListDashes },
      { id: "kbd", label: "Kbd", href: "/kbd", icon: Keyboard },
      { id: "media-viewer", label: "Media viewer", href: "/media-viewer", icon: Rectangle },
      { id: "node-edge-graphs", label: "Node-edge graphs", href: "/node-edge-graphs", icon: ShareNetwork },
      { id: "skeleton", label: "Skeleton", href: "/skeleton", icon: Rectangle },
      { id: "step-transition", label: "Step transition", href: "/step-transition", icon: Rectangle },
      { id: "toast", label: "Toast", href: "/toast", icon: Rectangle },
    ],
  },
  {
    label: "Navigation",
    items: [
      { id: "bottom-bar", label: "Bottom bar", href: "/bottom-bar", icon: Rectangle },
      { id: "breadcrumb", label: "Breadcrumb", href: "/breadcrumb", icon: ListDashes },
      { id: "carousels", label: "Carousels", href: "/carousels", icon: Rectangle },
      { id: "collapsible", label: "Collapsible", href: "/collapsible", icon: ListDashes },
      { id: "command-palette", label: "Command palette", href: "/command-palette", icon: MagnifyingGlass },
      { id: "dropdown-menu", label: "Dropdown menu", href: "/dropdown-menu", icon: ListDashes },
      { id: "morph-surface", label: "Morph surface", href: "/morph-surface", icon: Rectangle },
      { id: "popover", label: "Popover", href: "/popover", icon: Rectangle },
      { id: "sidebar", label: "Sidebar", href: "/sidebar", icon: ListDashes },
      { id: "tabs", label: "Tabs", href: "/tabs", icon: Rectangle },
      { id: "tooltip", label: "Tooltip", href: "/tooltip", icon: Rectangle },
      { id: "workspace-shell", label: "Workspace shell", href: "/workspace-shell", icon: Rectangle },
    ],
  },
];

