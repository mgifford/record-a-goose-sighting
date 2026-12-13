# Accessibility

> **This site is a demonstration. It is not accessible, and it will never be
> made accessible.**

Record a Goose Sighting is a training exercise and a research benchmark. Its
pages contain accessibility barriers on purpose, so that people and testing
tools have real barriers to find. Removing them would remove the reason the
site exists.

- The site does not conform to WCAG 2.2, or to any other accessibility
  standard, at any level. It makes no claim to, and it is not working towards
  one.
- Do not copy its code, designs or content into a real service.
- The barriers are described in words in the
  [answer key](https://mgifford.github.io/record-a-goose-sighting/defects/).
  Reading it before you try the exercise gives the answers away.

## What is broken on purpose

| Area | Address | What it is for |
| :--- | :--- | :--- |
| Goose journey | `/` and `/steps/` | The training exercise: the original issues, and the Easter eggs on six bonus pages |
| Laboratory | `/lab/` | Controlled test cases, each with one target and one rule question |
| Kestrel | `/kestrel/` | Composite widgets and multi-step journeys |
| Hedgehog, wombat and paca | `/hedgehog/`, `/wombat/`, `/paca/` | The same journey in React, Vue and Web Components. They are kept almost clean, so that testing tools can be compared across them. Each has one or two declared targets. |

The pages around the exercise (the instructions, documentation, catalogues and
navigation) are not meant to hold barriers of their own, and automated tests
scan them. Nobody has assessed them for conformance either.

A barrier that is not declared in the registry is not part of the benchmark.
It is either a mistake in the pages around the exercise or a gap in the
registry. You can report it as a
[GitHub issue](https://github.com/mgifford/record-a-goose-sighting/issues).

## Every intentional barrier is declared

Each intentional barrier has a record in one registry, with a stable
identifier, the page, locators, the expected and actual behaviour, the people
it affects, its WCAG mapping and its review status.

- [`data/known-defects.json`](data/known-defects.json) is the published
  registry (schema `known-defects/1`). It is also published as
  [CSV](data/known-defects.csv) and as
  [KNOWN-DEFECTS.md](docs/KNOWN-DEFECTS.md).
- Most WCAG mappings are candidates. None has had an independent review, and
  each record says so.
- Patterns that are expected to conform, and patterns that tools may flag
  wrongly, are kept apart in
  [`data/known-controls.json`](data/known-controls.json). They are never
  counted as barriers.

[DEFECT-DATA.md](docs/DEFECT-DATA.md) explains every field.

## Fingerprints

Every declared barrier carries two fingerprints, computed with the
[ACCESSIBILITY.md fingerprint profiles](https://mgifford.github.io/ACCESSIBILITY.md/examples/fingerprints/README.html):

| Profile | What it identifies | Display alias |
| :--- | :--- | :--- |
| `a11y/pattern/v1` | The kind of barrier: the rule, the normalized locator, the target and the state | `A11Y-PAT-…` |
| `a11y/occurrence/v1` | That pattern on one page. It contains the full pattern fingerprint. | `A11Y-OCC-…` |

To match a finding from a tool or an audit to a declared barrier, compute its
fingerprint with the same profile and compare the full 64-character digest in
`fingerprint.value` or `fingerprint.pattern.value`. The display alias is
shortened, so two aliases that look the same are not proof of a match. The
inputs used for each fingerprint are recorded in `fingerprint.pattern.input`
and `fingerprint.location`.

The fingerprints are computed from the registry, not written by hand. See
[ADR-0001](docs/ADR-0001-unified-defect-registry.md) and
[DEFECT-DATA.md](docs/DEFECT-DATA.md#fingerprints).

## Pages that may cause harm

Some pages move, make sound or keep keyboard focus. Each one has a warning
before the hazard, and the instructions page lists them all. Nothing on the
site flashes. The barriers themselves are still there.

## How the barriers are tested

- Automated tests check that the declared barriers are still present, so a
  fix shows up as a test failure.
- axe-core scans the pages with the WCAG 2.2 A and AA tags, and the exercise
  pages with the AAA tags as well. A clean scan is not proof of
  accessibility.
- Manual and assistive technology procedures are written down. None of them
  has been run yet, so no screen reader output is recorded.

## Related documents

- [README.md](README.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](docs/ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [EASTER-EGGS.md](docs/EASTER-EGGS.md)
- [FRAMEWORK-PARITY.md](docs/FRAMEWORK-PARITY.md)
