import { Show, type ParentComponent } from "solid-js";
import Sidebar from "./sidebar";
import ThemeToggle from "./theme-toggle";
import RepoLink from "./repo-link";
import Footer from "./footer";
import { isEmbedded } from "../../skillzengine/bridge";
import "./main-layout.css";

// Inside SkillzEngine only the page itself is shown; SkillzEngine provides the rest.
const MainLayout: ParentComponent<{ trackId: string }> = (props) => {
  return (
    <div class="main-layout">
      <Show when={!isEmbedded}>
        <Sidebar trackId={props.trackId} />
      </Show>
      <div class="main-layout__content">
        <Show when={!isEmbedded}>
          <header class="main-layout__top-bar">
            <RepoLink />
            <ThemeToggle />
          </header>
        </Show>
        <main class="main-layout__main">{props.children}</main>
        <Show when={!isEmbedded}>
          <Footer />
        </Show>
      </div>
    </div>
  );
};

export default MainLayout;
