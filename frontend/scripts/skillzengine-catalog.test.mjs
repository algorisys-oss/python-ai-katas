// Run with `npm test`. The build itself fails on real data with a repeated id or an
// unknown track; these tests cover the shape with a small index.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildKataCatalog, buildLearningPathMetadata, HOSTED_URL, TRACKS } from "./skillzengine-catalog.mjs";
import { TRACKS as APP_TRACKS } from "../src/lib/constants.ts";

const kata = (id, phase, sequence) => ({ id, title: id.toUpperCase(), phase, sequence });
const index = {
  "foundational-ai": {
    phases: { 0: "Foundations", 1: "Empty", 2: "Optimization", 10: "Last" },
    katas: [kata("late", 10, 1), kata("second", 0, 2), kata("first", 0, 1), kata("third", 2, 1)],
  },
  "traditional-ai-ml": { phases: { 0: "What is AI?" }, katas: [kata("what-is-ai", 0, 1)] },
};

test("lists every kata once, by track, phase and sequence", () => {
  assert.deepEqual(buildKataCatalog(index).katas.map((k) => k.id), ["first", "second", "third", "late", "what-is-ai"]);
});

test("entries have the fields SkillzEngine reads", () => {
  const catalog = buildKataCatalog(index);
  assert.equal(catalog.version, 1);
  assert.equal(catalog.capabilities.needs_token, false);
  assert.deepEqual(catalog.katas[2], {
    id: "third",
    title: "THIRD",
    track: "foundational-ai",
    track_name: "Foundational AI",
    section: "Phase 2: Optimization",
    path: "/python/foundational-ai/2/third",
    description: "",
  });
});

test("refuses repeated ids and unknown tracks", () => {
  const repeated = structuredClone(index);
  repeated["traditional-ai-ml"].katas[0].id = "first";
  assert.throws(() => buildKataCatalog(repeated), /used twice: first/);
  assert.throws(() => buildKataCatalog({ "new-track": index["traditional-ai-ml"] }), /new-track/);
});

test("track names match the app", () => {
  for (const { id, name } of Object.values(APP_TRACKS)) assert.equal(TRACKS[id]?.name, name);
});

test("a learning path covers its track in order and skips empty phases", () => {
  const path = buildLearningPathMetadata("foundational-ai", index["foundational-ai"]);
  assert.deepEqual(path.phases.map((p) => [p.name, p.order, p.kata_ids]), [
    ["Phase 0: Foundations", 1, ["first", "second"]],
    ["Phase 2: Optimization", 2, ["third"]],
    ["Phase 10: Last", 3, ["late"]],
  ]);
  assert.equal(path.kata_app_url, HOSTED_URL);
  assert.equal(buildLearningPathMetadata("foundational-ai", index["foundational-ai"], "http://x/").kata_app_url, "http://x/");
});
