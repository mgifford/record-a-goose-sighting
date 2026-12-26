# Technology attribution fixtures

This suite asks a different question from the ACT laboratory: not only *is
there a barrier?* but *where does the repeated pattern come from?* It compares
shared component revisions, a corrected revision, independently authored
look-alike pages, a framework-present local defect and an unversioned custom
element. It does not claim that a framework is defective, or that any scanner
has attributed a source correctly.

The source expectations are in
[`data/attribution/fixtures.json`](../data/attribution/fixtures.json). The
blind task list is a separate file,
[`data/attribution/blind-input.json`](../data/attribution/blind-input.json).

## Change classification

This is a controlled-fixture change, not an ordinary application change and
not an alteration to the original Goose exercise. It is additive:

- new routes live under `lab/attribution/`;
- no original Goose page, stable defect id or published fingerprint changed;
- the authoritative source records add 10 defects and two curated controls,
  then `defects:generate` and `controls:generate` regenerate their registries;
- one reference-only scenario is added to `data/scenarios/scenarios.json`;
- the existing `known-defects/1`, `known-controls/1` and
  `page-classifications/1` schemas keep their versions, because no field was
  added to them;
- the attribution expectations have their own versioned source schema
  (`technology-attribution-fixtures/1`) and published manifest
  (`technology-attribution-published/1`).

The surrounding shell remains the shared site shell and is classified as
`mixed-environment`. Only the fixture target content is deliberately
defective. The embedded visitor-centre frame is an `isolated-fixture` because
the shared header is omitted within the document boundary.

## Inventory before adding fixtures

| Suggested pitfall | Existing coverage | Decision |
| :--- | :--- | :--- |
| Repeated component label or description references | `lab/names/field-unnamed/` is an ACT `e086e5` case for one unnamed field. None of the existing cases contains two rendered copies of one shared component with wrong computed names. | New `record-field` routes and corrected control. |
| Focus lost after conditional rendering or unstable identity | [`lab/subtle/focus-removal/`](../services/lab/subtle/focus-removal/index.html) loses focus after a focused Remove button is deleted in plain HTML and JavaScript. It is a same-symptom comparison, not a React identity problem. | Reuse as the independent same-symptom comparison; add new shared React list revision, a corrected revision and an independent Vue list. |
| Click-only custom control | `lab/subtle/keyboard-toggle/` already pairs a pointer-only switch with a correct native control. | Reused; no duplicate added. |
| SPA transition or asynchronous status | `lab/subtle/spa/` and `lab/subtle/status/` already cover stale titles, missing status text and a busy state that never clears. | Reused; no duplicate added. |
| Generated accessible name or a third-party widget in a frame | Name mismatches exist in `lab/subtle/names/`; the existing frame cases cover target identity across documents. | Deferred; the two framework-authoring pitfalls above come first. |
| Mixed-framework page | The new suite includes React, Vue, native HTML and Web Components on separate routes. | Deferred to a later batch: a mixed page would add another variable to the same comparison; keep the groups separate in Phase 1. |

The existing subtle-page list and its leak check are unchanged. The new fixture
pages use realistic labels and identifiers, and do not mention the answer key
inside their content.

## Test matrix

The published answer key gives the full routes, source hashes, package
versions and comparisons. This is the compact matrix.

### Field-note forms

The expected symptom is a repeated field that gives the first instance both
labels and leaves the second instance without an accessible name. Both
instances also take the first hint as their description.

| Route | Technology exposure | Source group and revision | Expected result | Procedure |
| :--- | :--- | :--- | :--- | :--- |
| `lab/attribution/field-notes/reed-bed/` | React 19.3.1 and React DOM 19.3.1 | `record-field-shared/1`, shared with boardwalk and the visitor-centre frame | Defect | Read the computed name and description of both text fields. |
| `lab/attribution/field-notes/boardwalk/` | React 19.3.1 and React DOM 19.3.1 | `record-field-shared/1`, the same module revision as reed-bed | Defect | The same procedure on a second route. |
| `lab/attribution/field-notes/visitor-centre/` (form in `frame.html`) | React in a same-origin iframe | `record-field-shared/1`, the same module revision | Defect | Repeat the procedure after entering the frame. |
| `lab/attribution/field-notes/quarry/` | React 19.3.1 and React DOM 19.3.1 | `record-field-fixed/1`, uses `useId` | Control | Each field has its own name and description. |
| `lab/attribution/field-notes/orchard/` | Static HTML, no framework runtime | `record-field-static/1`, authored independently | Defect | Same symptom, same class names, different source. |
| `lab/attribution/field-notes/hedgerow/` | Vue 3.5.45 | `field-note-vue/1`, a separate single-file component | Defect | Same symptom from a Vue implementation. |
| `lab/attribution/field-notes/woodland/` | Local custom element with an open shadow root; no package or version marker | `field-note-shadow/1`, authored independently | Defect | Same symptom inside a shadow boundary. The stack and version are unknown from public signals. |
| `lab/attribution/field-notes/pond-dipping/` | React 19.3.1 present, plus a static local section | `local-note-static/1`, outside the React component | Unrelated defect | The React search field has a correct label; the local text area has no accessible name. |

Observed computed names on the shared and independent defect routes:
`Species Location` for the first field and an empty accessible name for the
second. Both fields expose the first hint as their description. On the
corrected route the names are `Species` and `Location`, with one distinct
description each. The React search field on pond dipping is named
`Search existing notes`, while the adjacent local text area has no
accessible name.

### Observation note lists

| Route | Technology exposure | Source group and revision | Expected result | Procedure |
| :--- | :--- | :--- | :--- | :--- |
| `lab/attribution/observation-notes/dawn/` | React 19.3.1 and React DOM 19.3.1 | `observation-list-shared/1`, shared with dusk | Defect | Focus the Grey heron note, type one character and record where focus goes. |
| `lab/attribution/observation-notes/dusk/` | React 19.3.1 and React DOM 19.3.1 | `observation-list-shared/1`, the same module revision as dawn | Defect | Repeat the procedure on a second route. |
| `lab/attribution/observation-notes/overcast/` | React 19.3.1 and React DOM 19.3.1 | `observation-list-fixed/1`, stable keys and focus restoration | Control | Typing keeps focus; removal moves focus to the next Remove control. |
| `lab/attribution/observation-notes/sunny/` | Vue 3.5.45 | `observation-list-vue/1`, independently authored | Defect | Same symptom from a Vue list. |
| `lab/subtle/focus-removal/` (reused) | Plain HTML and JavaScript | `focus-removal-existing/1`, already existed | Defect with an in-page control | Focus the second Remove button and activate it in both variants. |

On dawn, dusk and sunny, typing `!` changes the value to
`Standing on the north bank.!` and moves `document.activeElement` to the
document body. Removing Mallard leaves two rows and also leaves focus on the
body. On overcast focus stays on the note while typing; removing Mallard moves
it to the Coot Remove control, then to the Grey heron Remove control, then to
the observation heading when no rows remain. The pre-existing focus-removal
behaviour is unchanged.

### Source identity and revisions

The generated answer key includes a SHA-256 digest for every entry and
component file. The shared `RecordField.jsx` revision is used by reed-bed,
boardwalk and the visitor-centre frame. The corrected `RecordFieldFixed.jsx`
revision, the Vue single-file component, the static HTML and the shadow-root
custom element have different source hashes. Dawn and dusk share
`ObservationList.jsx`; overcast uses a different corrected file.

The relevant source revisions in this build are:

| Revision | Representative source |
| :--- | :--- |
| `record-field-shared/1` | `services/lab/attribution/shared/RecordField.jsx` |
| `record-field-fixed/1` | `services/lab/attribution/shared/RecordFieldFixed.jsx` |
| `observation-list-shared/1` | `services/lab/attribution/shared/ObservationList.jsx` |
| `observation-list-fixed/1` | `services/lab/attribution/shared/ObservationListFixed.jsx` |

The exact digests, and the source files for every group, are in
`/manifests/attribution.json` under `sourceGroups`. They are generated from
the files at build time; do not copy a digest into the source metadata by
hand.

## Expectations, published data and the blind boundary

`data/attribution/fixtures.json` is the expected ground truth. Each record
declares:

- the technology family, stack, package names and safe public signal families;
- the source relationship, source group, revision, entry file and component
  files;
- the expected outcome and mechanism, and the stable defect or control ids it
  refers to;
- limitations, including where a version or source signal is unknown.

`npm run build` resolves the package versions from `package-lock.json`, hashes
the source files, validates the references, and writes two published
manifests:

- `/manifests/attribution.json` — the public answer key, with source groups,
  comparisons, versions, hashes and expected outcomes;
- `/manifests/attribution-blind.json` — URLs, neutral task steps, permitted
  context and reset rules only. It has no source group, technology version,
  expected outcome or defect reference.

The answer key is public. A fair blind evaluation is still possible because it
controls what the evaluator received: give them the blind input list or the
neutral lab page, not this document, the source comments, the answer-key
manifest or the defect registry, before they record findings. A DOM or
Playwright assertion is not a screen-reader observation, and a planned check
is not a pass.

## How to compare source groups

Use `sourceGroups` to group the observed routes by expected authored source.
Use `comparisons` to see the intended contrast:

- `record-field-label-attribution` links the shared React group to the
  corrected group, the independent same-symptom groups and the local unrelated
  defect group;
- `observation-list-focus-attribution` links the shared React list group to
  its corrected group, the Vue list and the reused focus-removal fixture.

A correct evaluation should separate these claims rather than infer a
framework fault from a symptom:

1. Did the evaluator identify the technology family and version where it is
   observable?
2. Did it group the two or more routes that share a component revision as a
   repeated candidate source?
3. Did it keep the independently authored look-alike pages and the local defect
   out of that shared group?
4. Did it record the actual computed name, description or focus behaviour,
   rather than relying on duplicate ids or visible wording?
5. Did it state that an evaluator without AT evidence cannot confirm an
   announcement?

Synthetic routes are not independent production websites. Do not compute
site-level prevalence or confidence from branches, routes or multiple hosts
belonging to one fixture suite. Compare observations with expected findings
only after the evaluator has recorded them.

## Local verification on 2026-12-24

Environment: Playwright 1.65.1, Chromium headless shell 161.0.8219.4
(cached Chromium build 1260). The package's expected browser download for
build 1255 was not reachable from the CDN, so the local runner used the cached
executable through a temporary Playwright config. That config is not part of
the repository. The normal project command remains:

```bash
npm run build
npx playwright test tests/attribution-fixtures.spec.js
```

The browser observations are DOM and keyboard observations. No screen-reader
output was recorded; every assistive-technology procedure remains `not-run`.

| Check | Result |
| :--- | :--- |
| `npm run build` | Passed; 179 defects, 21 curated controls, 16 scenarios, 13 attribution fixtures. |
| `npx playwright test tests/attribution-fixtures.spec.js` | 17 passed in Chromium. |
| `npx playwright test` | 866 passed in Chromium. |
| `npm run defects:verify -- --category form-labelling` | 7 verified, 0 failed. |
| `npm run defects:verify -- --category focus-management` | 7 verified, 0 failed; 4 of these are pre-existing defects. |
| Field names, shared and independent defect routes | First field `Species Location`; second field has no accessible name; both descriptions use the first hint. |
| Quarry corrected field route | `Species` and `Location`, each with its own description. |
| Pond dipping local text area | No accessible name. The React search field is named correctly. |
| Dawn, dusk and sunny lists | After one typed character or removal, `document.activeElement` is the document body. |
| Overcast corrected list | Focus stays on the note while typing; after removal it moves to the next Remove control, then the heading when empty. |
| Reused focus-removal comparison | Still loses focus in variant A; its control still moves to the next Remove button. |
| `npm run defects:validate` and `npm run defects:check-sync` | Passed after regeneration. |
| `npm run controls:validate` and `npm run controls:check-sync` | Passed after regeneration. |
| `npm run quality:check` | Passed; the only link-check warnings are the three existing external transient or restricted warnings. |

Failures observed during development:

- The first attribution build check rejected the visitor-centre fixture because
  its expected defect record points at `frame.html` while the fixture URL is
  its parent page. The check was corrected to allow a declared child document
  under the fixture route, then the build passed.
- The Playwright browser download for build 1255 failed. No test result was
  recorded from that attempt; the cached Chromium build was used instead.

## Limits and deferred work

- No screen-reader, switch-control or voice-control observation has been
  performed. The assistive-technology procedures are recorded as `not-run`.
- No independent evaluator or Open Scans run has been imported. No claim is
  made that any tool attributed technology or source. Observed results are
  still owned by the independent evaluation.
- Local browser verification was Chromium only. The new suite has not been
  run in Firefox or WebKit.
- The Web Component fixture has no package metadata or version marker, so its
  stack version is unknown from public signals. This is a deliberate unknown,
  not an unverified claim about a library.
- The reused `lab/subtle/focus-removal/` comparison uses removal rather than
  typing. It has the same focus-loss symptom but not the same trigger or the
  same source.
- A mixed React and Vue page was deferred. The current matrix keeps each
  technology on its own route so that source grouping is the variable under
  test.
- The attribution expectation uses the authored source revision. It does not
  claim that a minified bundle without source maps can identify that revision.

## Related documents

- [FRAMEWORK-PARITY.md](FRAMEWORK-PARITY.md)
- [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md)
- [DEFECT-DATA.md](DEFECT-DATA.md)
- [CONTROLS.md](CONTROLS.md)
- [SCENARIOS.md](SCENARIOS.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
