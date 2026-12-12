// SkillzEngine integration files, built from katas-index.json (the same list the app
// uses), so they can't drift from it. scripts/build-static.sh runs this after exporting
// the index. It writes, into frontend/public/:
//   kata-catalog.json                      every Python kata, for SkillzEngine's sidebar
//   <track>/learning-path-metadata.json    a ready-made path per track (Autofill in
//                                          SkillzEngine's Admin > Manage Paths)
// The contract is in docs/skillzengine-embedded-mode.md.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Where the site is hosted. KATA_APP_URL overrides it, e.g. for a local preview. */
export const HOSTED_URL = "https://algorisys-oss.github.io/python-ai-katas/";

// Names match TRACKS in src/lib/constants.ts (checked by the tests).
export const TRACKS = {
  "foundational-ai": {
    name: "Foundational AI",
    path: "Foundational AI with Python",
    description:
      "AI from first principles: data and error, optimization, neural networks, representations, convolution, sequences, attention, language models and reasoning, with Python code that runs in the browser.",
  },
  "traditional-ai-ml": {
    name: "Traditional AI/ML",
    path: "Traditional AI/ML with Python",
    description:
      "Classical AI and machine learning: data wrangling, regression, classification, evaluation, clustering, ensembles, pipelines, time series, reinforcement learning and productionizing, with Python code that runs in the browser.",
  },
};

function track(id) {
  const found = TRACKS[id];
  if (!found) throw new Error(`SkillzEngine catalog: add track "${id}" to TRACKS`);
  return found;
}

/** Phases that have katas, in order, each with its katas in order. */
function phases({ katas, phases: names }) {
  return Object.keys(names)
    .map(Number)
    .sort((a, b) => a - b)
    .map((number) => ({
      number,
      name: names[number],
      katas: katas.filter((k) => k.phase === number).sort((a, b) => a.sequence - b.sequence),
    }))
    .filter((p) => p.katas.length > 0);
}

export function buildKataCatalog(index) {
  const katas = Object.entries(index).flatMap(([id, data]) =>
    phases(data).flatMap((p) =>
      p.katas.map((k) => ({
        id: k.id,
        title: k.title,
        track: id,
        track_name: track(id).name,
        section: `Phase ${p.number}: ${p.name}`,
        path: `/python/${id}/${p.number}/${k.id}`,
        description: "",
      })),
    ),
  );
  // SkillzEngine stores progress by id, so two katas may not share one.
  const ids = katas.map((k) => k.id);
  const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (repeated.length) throw new Error(`SkillzEngine catalog: kata ids used twice: ${repeated.join(", ")}`);

  return {
    version: 1,
    app: "python-ai-katas",
    // A static site: progress goes through postMessage only, so SkillzEngine should not
    // put the learner's token in the iframe URL.
    capabilities: { needs_token: false },
    tracks: Object.keys(index).map((id) => ({ key: id, name: track(id).name, prefix: `/python/${id}` })),
    katas,
  };
}

/** One path per track, one SkillzEngine phase per course phase. */
export function buildLearningPathMetadata(id, data, kataAppUrl = HOSTED_URL) {
  return {
    name: track(id).path,
    description: track(id).description,
    role: "ai-engineer",
    tech_stack: ["Python", "Machine Learning", "AI"],
    kata_app_url: kataAppUrl,
    is_active: true,
    phases: phases(data).map((p, i) => ({
      id: `${id}-phase-${p.number}`,
      // Same numbers as the lessons themselves, which start at Phase 0.
      name: `Phase ${p.number}: ${p.name}`,
      description: `${p.katas.length} katas, from "${p.katas[0].title}" to "${p.katas.at(-1).title}".`,
      kata_ids: p.katas.map((k) => k.id),
      passing_score: 60,
      order: i + 1,
    })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const site = new URL("../public/", import.meta.url);
  const index = JSON.parse(readFileSync(new URL("katas-index.json", site), "utf8"));
  const write = (name, value) => {
    const file = new URL(name, site);
    mkdirSync(new URL(".", file), { recursive: true });
    writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
  };
  const catalog = buildKataCatalog(index);
  write("kata-catalog.json", catalog);
  for (const [id, data] of Object.entries(index)) {
    write(`${id}/learning-path-metadata.json`, buildLearningPathMetadata(id, data, process.env.KATA_APP_URL || undefined));
  }
  console.log(`SkillzEngine catalog: ${catalog.katas.length} katas, ${Object.keys(index).length} learning paths`);
}
