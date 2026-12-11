# ADR-0002: Lightweight documentation quality and change-aware verification

- Status: proposed (accept on merge)
- Date: 2026-12-11
- Deciders: repository maintainers
- Supersedes: none
- Related: [ADR-0001](ADR-0001-unified-defect-registry.md)

## Context

The repository has a substantial documentation library, a generated defect
registry, a Playwright suite, axe-core detection observations, and a static
GitHub Pages deployment. It also intentionally contains accessibility defects
that must not be repaired as a side effect of improving documentation quality.

The project needs to demonstrate documentation-driven, evidence-verified
development without:

- turning the benchmark into an accessibility-clean application;
- adding a large framework or a second defect inventory;
- duplicating Playwright, axe-core, or the registry generator;
- making every pull request pay for the full cross-browser suite;
- depending on an unreleased shared configuration from AI Home.

The previous documentation checks were ad hoc. Spelling, Markdown structure,
and link integrity were reviewed by people without a repeatable check, and the
download-link regression was caught by tests rather than by a documentation
gate.

## Decision

Adopt four small, composable additions.

### 1. Spelling with a Canadian English baseline

Use CSpell with the `en-CA` locale and the pinned `@cspell/dict-en-ca`
dictionary. Add a short project word list and a small `flagWords` list for
common American spellings in project prose. Use a separate `en-GB`
configuration for historical and imported British material.

CSpell is treated as a spell checker, not a dialect enforcer. The tests check
Canadian forms, a deliberate misspelling, the American spellings, and the
historical override. The `flagWords` list is deliberately short and is not a
complete regional dictionary.

### 2. Markdown structure, not cosmetic churn

Use `markdownlint-cli2` with the default rules and a small set of exceptions:
line length, inline HTML, emphasis style, and table-column style are not
enforced. Generated Markdown is excluded and remains the generator's
responsibility.

### 3. Lychee plus two contract checks

Use Lychee for local and external link resolution, with a seven-day cache,
bounded concurrency, retries, and a classifier that distinguishes permanent
failures from restricted, rate-limited, transient, timed-out, and redirected
results. Fail only on broken internal links, missing local files, confirmed
external `404`/`410`, broken local anchors, and download links that point at a
GitHub HTML view.

The existing Playwright download-contract tests remain. Lychee proves that a
URL resolves; the browser tests prove that the response is the data.

### 4. Change-aware execution in the existing Pages workflow

Classify changed files as documentation-only, generated, defect source,
fingerprint, published data, application, CI, dependency, or unknown. Add a
lightweight quality job before the existing build job. Skip the browser job for
a documentation-only pull request. Keep the full build and cross-browser suite
for application, data, dependency, and CI changes, and for every push to
`master`. Keep the deploy job and its permissions unchanged.

Unknown or failed change detection takes the full path. It never becomes a
skip.

## Consequences

### Positive

- Documentation defects are caught before browser testing, at a small cost.
- Intentional accessibility defects remain in the benchmark and are still
  covered by their preservation tests.
- The surrounding UI has an explicit WCAG 2.2 AA regression boundary, with
  target-scoped rather than route-wide exclusions.
- Link checking distinguishes a temporary external outage from a missing file
  and does not encourage deleting valid references.
- The existing Playwright, axe-core, registry, fingerprint, and Pages
  infrastructure is reused.
- The local configuration can be replaced by a reviewed AI Home release
  without changing the project's approval gates or data contracts.

### Negative

- Four new development dependencies (two dictionaries and two tools) and
  one external binary must be maintained.
- Canadian spelling is only partly enforceable by a dictionary; the `flagWords`
  list and review still matter.
- A documentation-only pull request skips browser tests, so a documentation
  change that unexpectedly affects rendered behaviour relies on the
  conservative classifier and reviewer judgement.
- The link classifier warns rather than fails on transient external failures,
  so a warning can be ignored unless someone reviews the summary.
- The repository now has two CSpell configurations (project and upstream
  historical) instead of one.

## Alternatives rejected

1. **Adopt a shared AI Home release.** None exists. Inventing a package or
   workflow reference would be unverifiable and would couple this repository to
   an unstable interface.
2. **Add Vale as a fourth prose tool.** It overlaps with spelling and Markdown
   review and is not needed for the current conventions.
3. **Add Mermaid tooling.** There are no diagrams. A diagram should justify its
   own accessibility checks.
4. **Fail on every non-2xx external response.** Temporary `403`, `429`, `5xx`,
   and timeouts would create noise and encourage deleting valid references.
5. **Suppress all axe violations on defect pages.** This would hide genuine
   regressions in the surrounding interface. Exclusions are target-scoped and
   tested.
6. **Run the full browser suite for every documentation change.** The cost is
   disproportionate, and the classifier can prove that rendered behaviour is
   unaffected for Markdown-only changes.
7. **Add a second documentation site or a second test runner.** The existing
   documentation structure, Playwright suite, and Node runtime are sufficient.

## Compatibility

- The defect registry schema, CSV columns, identifiers, aliases, canonical
  JSON, and `a11y/pattern/v1` / `a11y/occurrence/v1` fingerprint contracts are
  unchanged.
- The generated artefact set and `npm run defects:*` commands are unchanged.
- The Playwright configuration and browser projects are unchanged.
- The GitHub Pages deployment job and permissions are unchanged.
- The new checks run on hand-authored documentation and quality tooling; they
  do not lint generated data as hand-authored content.
