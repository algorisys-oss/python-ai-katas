import type { RouteSectionProps } from "@solidjs/router";
import { ThemeProvider } from "./context/theme-context";
import { isEmbedded } from "./skillzengine/bridge";
import EmbeddedShell from "./skillzengine/embedded-shell";

export default function App(props: RouteSectionProps) {
  return (
    <ThemeProvider>
      {isEmbedded ? <EmbeddedShell>{props.children}</EmbeddedShell> : props.children}
    </ThemeProvider>
  );
}
