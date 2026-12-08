// Throwaway prototype route — compare minimal workspace shell directions. Delete after the decision.
import type { Viewport } from "next";
import "./proto.css";
import { Harness } from "./harness";

// Paint under the notch and home indicator (the shell pads itself with env() insets), resize the layout for the
// Android keyboard, and colour the browser chrome from the shell's canvas. The harness keeps theme-color in step
// with the in-app theme toggle, which switches by class rather than by OS preference.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8e5df" },
    { media: "(prefers-color-scheme: dark)", color: "#1e2724" },
  ],
};

export default function Page() {
  return <Harness />;
}
