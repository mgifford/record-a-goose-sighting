# Coverage matrix

This matrix describes what the laboratory currently covers. It is not a claim
of WCAG or ACT completeness.

The laboratory catalogue is not the goose answer key. Report a Goose Sighting
tests a whole six-page journey; each catalogue entry isolates one ACT rule
question for one target. Failed fixtures are declared defects, while passed and
inapplicable fixtures are conforming examples. The
[known defect catalogue](https://mgifford.github.io/record-a-goose-sighting/defects/)
is the answer key for all declared defects, and the
[resources page](https://mgifford.github.io/record-a-goose-sighting/resources/)
lists external projects with intentional errors.

Generated counts are in `/lab/coverage.json`; the human-readable catalogue is
`/lab/catalogue/`. The source of truth remains `services/lab/fixtures.json`.
The non-ACT technology-attribution fixtures are not part of these counts; see
[TECHNOLOGY-ATTRIBUTION.md](TECHNOLOGY-ATTRIBUTION.md).

## Current fixture coverage

| Dimension | Coverage |
|---|---|
| Fixtures | 37 |
| ACT rules | 5 (all approved) |
| Passed | 14 |
| Failed | 20 |
| Inapplicable | 2 |
| No outcome (closed-shadow exploratory) | 1 |
| Reviewed | 0 |
| Unreviewed | 37 |

### By ACT rule

| Rule | Name | Cases | Outcomes |
|---|---|---:|---|
| `97a4e1` | Button has non-empty accessible name | 21 | passed, failed, inapplicable |
| `674b10` | Role attribute has valid value | 7 | passed, failed, no outcome (closed shadow) |
| `23a2a8` | Image has non-empty accessible name | 5 | passed, failed, inapplicable |
| `c487ae` | Link has non-empty accessible name | 2 | passed, failed |
| `e086e5` | Form field has non-empty accessible name | 2 | passed, failed |

### By dimension

| Dimension | Values represented |
|---|---|
| Source technology | HTML (30), React (2), Vue (2), Web Components (3) |
| DOM context | Light DOM (31), open shadow (3), closed shadow (1), document (2), iframe (4 fixture cases) |
| Interaction | Static (35), action required (2) |
| Target complexity | One target, several targets at one URL, two rules on one target, repeated targets |
| Review status | Unreviewed (37) |
| Manual relevance | Automated ACT rule, manual-only interpretation, preference rendering |

### Preference pages outside the manifest

The counts above cover the ACT manifest only. Three manual preference pages are recorded in
the defect registry instead, because they have no ACT rule outcome:

- `/lab/preferences/display-settings/` — system colour scheme, dark-theme contrast and a
  text-size preset;
- `/lab/preferences/web-component/` — System, Light and Dark inside an open shadow root;
- `/lab/preferences/motion/` — a site reduce-motion setting beside auto-updating content.

They add seven declared defects and no ACT outcomes. See
[PREFERENCE-DEFECTS.md](PREFERENCE-DEFECTS.md).

## Resources, controls and non-ACT defects

The `/resources/` page and the session-selection pattern add three non-ACT defects:

- a misleading image alternative;
- a context-dependent “More” link;
- colour-only session availability.

They are recorded in the defect registry and do not change the ACT fixture counts above.

The page also adds six curated conforming controls, plus a separate catalogue of derived ACT
passed/inapplicable examples and comparison controls. These are not defects and are not counted
here. See [CONTROLS.md](CONTROLS.md).

## ACT outcome categories

The normative example outcomes are `passed`, `failed` and `inapplicable`.

- **Passed** — an applicable target meets the rule expectation.
- **Failed** — an applicable target does not meet it.
- **Inapplicable** — the test subject has no applicable target. This is not the
  same as a scanner that did not run.
- **Cannot tell** — a review result that is explicitly inconclusive; it is not a
  fixture outcome category.
- **Untested** — no outcome has been established. It is missing evaluation, not
  a pass.

The laboratory currently has two inapplicable fixtures (`97a4e1` and `23a2a8`)
and no cannot-tell fixture. A closed-shadow case remains exploratory and has no
expected ACT outcome.

## Preference scenarios

`/lab/preferences/` contains reduced-motion, forced-colours and text-spacing
pages. They are manual rendering comparisons, not ACT fixtures. They do not
establish WCAG 2.2.2, 1.4.3 or 1.4.10 conformance on their own.

## Keeping this current

1. Add or change a case in `services/lab/fixtures.json`.
2. Run `npm run build`; this regenerates `coverage.json`, `catalogue.json` and
   the catalogue page.
3. Update this document deliberately when the counts or coverage claims change.
4. Do not turn fixture counts into a claim about tool accuracy or WCAG
   conformance.
