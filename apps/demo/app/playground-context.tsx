"use client";

import { createContext } from "react";

export type Playground = { sectionId: string; title: string };
type ControlsHost = {
  register: (playground: Playground) => () => void;
  activeId: string | undefined;
  target: HTMLDivElement | null;
};
export const ControlsContext = createContext<ControlsHost | null>(null);

