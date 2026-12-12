import { createSignal, onCleanup } from "solid-js";
import { getCompleted, reportCompleted, subscribeCompleted } from "./bridge";
import "./complete-button.css";

/** Embedded mode only. One-way: SkillzEngine has no "un-complete". */
export default function CompleteButton(props: { kataId: string }) {
  const [completed, setCompleted] = createSignal(getCompleted());
  onCleanup(subscribeCompleted(() => setCompleted(getCompleted())));
  const done = () => completed().has(props.kataId);

  return (
    <button
      class="complete-button"
      classList={{ "complete-button--done": done() }}
      disabled={done()}
      onClick={() => reportCompleted(props.kataId)}
    >
      {done() ? "✓ Completed" : "Mark complete"}
    </button>
  );
}
