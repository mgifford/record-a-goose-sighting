# Conforming controls and false-positive candidates

This repository deliberately contains accessibility failures. It also contains patterns that
are expected to conform, patterns that need context, and patterns that automated tools may
misreport. Those are **not defects**, and they must not be counted as defects.

The authoritative source is the curated records in [`data/controls/`](../data/controls/). The
build generates:

- [`data/known-controls.json`](../data/known-controls.json) — canonical `known-controls/1` registry
- [`docs/KNOWN-CONTROLS.md`](KNOWN-CONTROLS.md) — human-readable answer key
- `/controls/` — generated catalogue
- `/controls/manifest.json` — `known-controls-published/1` for consumers
- `/controls/known-controls.json` and `/controls/known-controls.schema.json` — direct downloads

The defect registry `known-defects/1` is unchanged. Controls live in a separate collection so
that adding a conforming pattern does not change the defect count or imply that the pattern is a
failure.

## What is a conforming control?

A conforming control is a pattern that the project expects to meet the relevant requirement in
its actual context. It is not a "passed test" in the abstract; the expectation is tied to a page,
locator, state and rationale.

Examples in this repository:

| Control | Kind | Why it is expected to conform |
| :--- | :--- | :--- |
| `resources-decorative-goose` | conforming-control | The image is genuinely decorative and has `alt=""`. |
| `resources-native-disclosure` | conforming-control | Native `details`/`summary` exposes the state without custom ARIA. |
| `resources-labelled-filter` | conforming-control | The native search input has a valid name through `aria-labelledby`. |
| `resources-filter-status` | conforming-control | The result count is a present, polite status region. |
| `resources-inline-resource-link` | conforming-control | The small link is inline in a sentence, so the 2.5.8 inline exception applies. |
| `kestrel-inactive-receipt` | conforming-control | The button is genuinely disabled, so the inactive-control contrast exception applies. |
| `geese-diagram-described-by-adjacent-text` | context-dependent | The diagram is informative, but the paragraph immediately before it describes it, so `alt=""` avoids repetition. The outcome changes if that paragraph is removed. |

A conforming control is **not** a false positive by itself. A false positive requires an
evaluator to report an incorrect failure. See [FALSE-POSITIVES.md](FALSE-POSITIVES.md).

## Derived material

The registry also derives material from existing authoritative sources rather than duplicating
it:

- **ACT conforming examples** come from `services/lab/fixtures.json` where the expected outcome
  is `passed` or `inapplicable`.
- **Comparison controls** come from `controlFixtureId` and `relatedElements` in
  `data/known-defects.json`.

The build fails if the derived sections drift from those sources.

## Curated record fields

| Field | Meaning |
| :--- | :--- |
| `id` | Stable kebab-case identifier. The file name must match. |
| `title` | Short human-readable name. |
| `kind` | `conforming-control`, `false-positive-candidate`, `context-dependent` or `best-practice`. |
| `service` | `goose` or a laboratory/service id. |
| `url` | Page path. Must resolve to a source page under `app/views/` or `services/`. |
| `component` | The region or component the control belongs to. |
| `description` | What the pattern is and why it matters. |
| `locators` | CSS, XPath, id, role, text or document-scope locators. At least one must resolve. |
| `expectations` | WCAG 2.2 criterion, level, expected outcome (`passed`, `inapplicable`, `context-dependent`, `unresolved`) and rationale. |
| `actRules` | Relevant ACT rules, only where the mapping is justified. A mapping is not an engine observation. |
| `interactionSteps` | Actions required before the pattern can be evaluated. Empty means no interaction. |
| `environment` | Required viewport, colour scheme, forced colours, reduced motion or other environment. `null` means none recorded. |
| `reviewStatus` | Lifecycle and four review dimensions, using the defect registry's vocabulary. |
| `observations` | Actual evaluator observations. Empty means not recorded, not a pass. |
| `evidence` | Assertions, tests, artifacts and commands. |
| `sources` | Public references for the requirement. |
| `introducedIn`, `lastVerified` | Provenance and verification date. |
| `notApplicable` | Fields that genuinely do not apply. |

## Observation model

An observation records an actual evaluator finding, not a prediction. A confirmed false positive
must include:

- a stable observation id;
- the control or fixture id and target locator;
- the interaction state and environment;
- engine name and version, and rule id;
- the reported outcome (`violation`, `advisory` or `uncertain`) and message;
- the WCAG criterion and, where applicable, the ACT rule and mapping provenance;
- browser, operating system and configuration;
- a reproduction procedure and evidence;
- review status, reviewer, review date and provenance;
- an upstream issue URL where one exists;
- a resolution and retest evidence.

The schema enforces the minimum fields for a `confirmed-false-positive`. The current registry has
**no observations**, so there are **no confirmed false positives**. That is an absence of
evidence, not a claim that every engine is correct.

## Commands

```bash
npm run controls:generate
npm run controls:validate
npm run controls:check-sync
npm run controls:coverage
```

The build runs `controls:generate` after `defects:generate`, and both before the goose pages,
which read the two registries. CI runs both synchronization checks.

## Adding a control

1. Check whether an existing ACT passed/inapplicable case or defect comparison control already
   covers the pattern. Reuse the existing source rather than duplicating it.
2. If a new curated control is needed, copy an existing record in `data/controls/` and change the
   id, page, locator, expectations and evidence.
3. Add a Playwright assertion that keeps the pattern in place. For a conforming control, test the
   properties that make it conform, not merely that an engine is silent.
4. Record only real observations. Leave `observations` empty if no engine or reviewer has produced
   one.
5. Run `npm run controls:generate`, `npm run controls:validate` and the relevant Playwright spec.

## Open Scans consumption

Open Scans can read `/controls/manifest.json` to discover:

- the control id, page and locator;
- the expected WCAG outcome and rationale;
- whether interaction or environment setup is required;
- the review status;
- the derived ACT examples and comparison controls.

Open Scans owns the engine execution and the observations. This repository does not become a
multi-engine scan archive. See [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md#controls-handover).

## Related documents

- [FALSE-POSITIVES.md](FALSE-POSITIVES.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [DEFECT-DATA.md](DEFECT-DATA.md)
