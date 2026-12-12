import { createEffect, createMemo, onCleanup, onMount, Show, type ParentComponent } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { reportOpened, startBridge } from "./bridge";
import { kataAt, kataRoute } from "./katas";

/** Inside SkillzEngine: only katas are shown, and SkillzEngine's sidebar is the navigation. */
const EmbeddedShell: ParentComponent = (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const current = createMemo(() => kataAt(location.pathname));

  onMount(() => {
    const stop = startBridge((id) => {
      const route = kataRoute(id);
      if (route && id !== current()) navigate(route);
    });
    onCleanup(stop);
  });
  createEffect(() => reportOpened(current()));

  return (
    <Show
      when={current()}
      fallback={<p class="embedded-placeholder">Choose a kata from your learning path to begin.</p>}
    >
      {props.children}
    </Show>
  );
};

export default EmbeddedShell;
