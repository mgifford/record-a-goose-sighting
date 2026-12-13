# Defect data guide

The project publishes the same defect records in two data formats:

| File | Format | Use |
| :--- | :--- | :--- |
| [`defects/known-defects.json`](https://mgifford.github.io/record-a-goose-sighting/defects/known-defects.json) | JSON (`known-defects/1`) | Tooling, imports and full detail |
| [`defects/known-defects.csv`](https://mgifford.github.io/record-a-goose-sighting/defects/known-defects.csv) | CSV (UTF-8, RFC 4180 quoting) | Spreadsheets, triage and filtering |
| [`defects/known-defects.schema.json`](https://mgifford.github.io/record-a-goose-sighting/defects/known-defects.schema.json) | JSON Schema 2020-12 | Validating the JSON |
| [`defects/manifest.json`](https://mgifford.github.io/record-a-goose-sighting/defects/manifest.json) | JSON (`known-defects-published/1`) | Stable subset for scanner integrations |

Both data files are generated from the source records listed in the registry. Do not edit either
file by hand.

## Download the files, not the GitHub page

Use the links above, or the **Download the defect data** section on the
[known defect catalogue](https://mgifford.github.io/record-a-goose-sighting/defects/).

Do **not** use a browser's “Save page as” on a `github.com/.../blob/...` URL. That saves
GitHub's HTML interface — complete with menus and a code viewer — rather than the JSON or CSV.
If a downloaded file opens with `<!DOCTYPE html>` or shows GitHub navigation, it is the wrong
file. The published URLs above return `application/json` and `text/csv`.

## What is in the registry

`known-defects.json` is one object:

| Key | Meaning |
| :--- | :--- |
| `schemaVersion` | Registry contract version, currently `known-defects/1` |
| `description` | What the registry is |
| `generatedBy` | Command that regenerates it |
| `sources` | Source files and their SHA-256 digests |
| `counts` | Counts by service, category, classification, lifecycle, WCAG criterion and ACT rule |
| `defects` | Array of defect records, one per declared defect |

Each entry in `defects` carries the stable `id`, the optional `aliases` (the original answer-key
number is `answer-key:<n>`), `title`, `description`, page and component, `locators`,
`preconditions`, `interactionSteps`, expected and actual behaviour, user impact, affected
capabilities, WCAG and ACT mappings, detection methods, manual tests, assistive-technology
procedures, evidence, comparison control, review status, provenance and a computed
`fingerprint`.

`null` means **not recorded**. It is not a judgement. `notApplicable` lists fields that do not
apply to that record.

## Fingerprints

Every record carries a computed occurrence fingerprint using the published and immutable
[`a11y/occurrence/v1`](https://mgifford.github.io/ACCESSIBILITY.md/examples/fingerprints/README.html)
profile. The occurrence fingerprint embeds a full `a11y/pattern/v1` fingerprint, so the
record keeps both the pattern (rule + normalized locator + target + state) and the exact
resource where it occurs.

| Field | Meaning |
| :--- | :--- |
| `fingerprint.displayId` | Display alias, for example `A11Y-OCC-BB20023FD962` |
| `fingerprint.value` | Full 64-character occurrence digest; authoritative |
| `fingerprint.pattern.displayId` | Display alias, for example `A11Y-PAT-E7C842E0E569` |
| `fingerprint.pattern.value` | Full 64-character pattern digest; authoritative |
| `fingerprint.pattern.input` | Exact `target`, `rule`, `locator` and `state_key` used to compute the pattern |
| `fingerprint.location` | Exact resource key used to compute the occurrence |
| `fingerprint.test_profile` | `null` unless a project test profile is deliberately applied |

The display ID is a shortened alias, not the authoritative identity. Confirm the full digest
before treating two display IDs as the same fingerprint. The pattern identity for each defect
is declared in [`data/defect-patterns.json`](../data/defect-patterns.json); the fingerprint
itself is computed from that identity and the defect's primary locator.

## CSV columns

The CSV has one header row and one row per declared defect. Every field is quoted; embedded
quotes are doubled. Fields that hold several values use a semicolon followed by a space as the
separator.

| Column | Meaning |
| :--- | :--- |
| `id` | Permanent kebab-case identifier |
| `fingerprint` | Occurrence display ID, for example `A11Y-OCC-BB20023FD962` |
| `fingerprint_value` | Full 64-character occurrence digest |
| `pattern_fingerprint` | Pattern display ID, for example `A11Y-PAT-E7C842E0E569` |
| `pattern_fingerprint_value` | Full 64-character pattern digest |
| `fingerprint_rule` | Pattern rule identity, for example `project:heading-level-skip` or `act:97a4e1` |
| `fingerprint_locator` | Normalized locator used in the pattern, for example `xpath:(//h3)[1]` |
| `fingerprint_location` | Exact resource key, for example `exact-resource:/steps/check-your-answers/` |
| `answer_key_number` | Original exercise number 1–19, or empty |
| `aliases` | Legacy aliases, such as `answer-key:14` |
| `title` | Short defect name |
| `description` | One-sentence description |
| `service` | `goose`, `lab`, `kestrel`, `hedgehog`, `wombat` or `paca` |
| `page_url` | Absolute page URL where the defect occurs |
| `catalogue_url` | Absolute catalogue anchor for the record |
| `component` | Component or page region |
| `category` | Defect category |
| `classification` | `wcag-failure`, `candidate-wcag-failure`, `act-rule-failure`, `best-practice`, `usability-concern`, `interoperability-issue`, `disputed` or `exploratory` |
| `wcag` | Criteria with status, for example `1.3.1 (claimed)` |
| `act_rules` | ACT rule IDs with status, for example `97a4e1 (failed)` |
| `affected_capabilities` | Capabilities likely to be affected |
| `preconditions` | State that must be true before testing |
| `interaction_steps` | Actions needed to expose the defect |
| `locators` | CSS, XPath, role, text or document locators, including frame and shadow paths |
| `expected_behaviour` | User-facing outcome that should occur |
| `actual_behaviour` | What the implementation does instead |
| `user_impact` | Task-level consequence |
| `detection_methods` | Methods expected to find the defect |
| `manual_tests` | Manual procedure |
| `review_lifecycle` | Current review lifecycle |
| `review_dimensions` | Automated, manual, AT and independent-review status |
| `evidence` | Test names and commands that preserve the defect |
| `comparison_control` | Matching control fixture or element, if any |
| `provenance` | Origin and source records |

## Answer-key numbering

The 19 original exercise defects carry `answer_key_number` 1–19 and an `answer-key:<n>`
alias. The other declared defects are laboratory and service fixtures; their
`answer_key_number` is empty. The [answer page](https://mgifford.github.io/record-a-goose-sighting/steps/answers/)
links each of the 19 entries to its catalogue anchor.

## Validate and regenerate

```bash
npm run defects:validate
npm run defects:generate
npm run defects:check-sync
```

`defects:generate` rewrites the registry, CSV, Markdown, coverage matrices and catalogue.
`defects:check-sync` fails when any generated file differs from a fresh generation.

## Conforming controls are separate

Patterns that are expected to conform are not defects and are not included in these counts or
files. They have their own registry, schema and catalogue:

- `/controls/manifest.json`
- `/controls/known-controls.json`
- `/controls/known-controls.schema.json`
- `/controls/`
- [CONTROLS.md](CONTROLS.md)

Do not add a conforming control to `data/defects/` merely to fit the defect schema.
