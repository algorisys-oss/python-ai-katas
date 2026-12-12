# SkillzEngine embedded mode

SkillzEngine shows the Python katas in an iframe as learning paths. Opened directly, the site is
unchanged.

## What changes inside SkillzEngine

SkillzEngine loads `<site>?se_api=<its origin>&se_path=<path id>&se_kata=<kata id>`. Embedded mode
turns on when the page is in a frame and `se_api` and `se_path` are valid. Navigation drops the
query, so both are kept in `sessionStorage`.

- **Opens** the kata named in `se_kata` before the first render.
- **Hides** the sidebar, top bar and footer. SkillzEngine's sidebar is the navigation.
- **Adds a Mark complete button**, in the kata header and after the concept text. The site itself
  has no progress tracking, so the button appears only here. It's one-way: SkillzEngine has no
  "un-complete".

Code runs in the browser through Pyodide, as on the normal site. The two PyTorch katas
(`pytorch-tensors`, `autograd`) can't run there and say so.

## Messages

Sent only to the `se_api` origin, and accepted only from that origin and the parent window.

| Direction | Message |
|---|---|
| site to SkillzEngine | `GET_KATA_PROGRESS`, `KATA_OPENED { kataId or null }`, `KATA_COMPLETED { kataId }`, each with `pathId` |
| SkillzEngine to site | `KATA_PROGRESS_DATA { completed_katas }`, `NAVIGATE_TO_KATA { kataId }` |

## Generated files

`scripts/build-static.sh` writes these into `frontend/public/`, from `katas-index.json`:

- `kata-catalog.json`: every Python kata. The Rust katas are left out, because the static site
  can't run them.
- `foundational-ai/learning-path-metadata.json` and `traditional-ai-ml/learning-path-metadata.json`:
  a ready-made path per track, one phase per course phase. In SkillzEngine, paste the URL into
  Admin > Manage Paths > Autofill.

`KATA_APP_URL=http://localhost:4173/python-ai-katas/ scripts/build-static.sh` points the paths at a
local copy.

A kata's `id` is what SkillzEngine stores as progress. **Renaming an id loses learners' progress for
that kata**; moving a kata to another phase doesn't. Ids must be unique across both tracks, and the
build fails if they aren't. A new track needs an entry in `TRACKS` in
`frontend/scripts/skillzengine-catalog.mjs`.

Embedded mode needs the static build: it reads `katas-index.json`, which the dev server doesn't have
until `build-static.sh` has run once.

## Code

- `frontend/src/skillzengine/`
  - `bridge.ts`: the messages. No app imports; design-patterns-katas and system-design-katas use the
    same file.
  - `katas.ts`: kata id to route, and back.
  - `embedded-shell.tsx`, `complete-button.tsx`: the UI.
- `frontend/scripts/skillzengine-catalog.mjs`: the generated files.
- `npm test` in `frontend/` covers the bridge and the catalog.
