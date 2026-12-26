# Learnings and next steps

A record of what this build taught us, written at the end of the first three tranches
(2026-11-26), extended after the preference tranche (2026-12-09), after the defect-data
and fingerprint tranche (2026-12-09), after the documentation-practice tranche
(2026-12-11), after the Easter-egg batches and the WCAG mapping review (2026-12-13),
after the navigation consistency review (2026-12-19), and after the answer-sheet count
and technology-attribution wrap-up (2026-12-26). It complements
[BACKLOG.md](BACKLOG.md), which lists the remaining defect families, and
[BASELINE-AUDIT.md](BASELINE-AUDIT.md), which records the starting point.

## After the answer-count and attribution wrap-up (2026-12-26)

The answer-sheet count fix and the technology-attribution suite are on `master`.
The final registry has 179 declared defects, 21 curated controls and 16 scenarios.
The work also exposed a merge-order mistake: the attribution pull request (#41)
was merged into its stacked base branch after the answer-sheet pull request (#40)
had already been squash-merged into `master`. GitHub showed #41 as merged, but
`master` did not contain the attribution tree. A clean branch based on `master`
carried the same reviewed tree in follow-up pull request #42, which was merged
and closed #39.

Lessons:

1. **“Merged” does not mean “on the default branch”.** Check the PR's base at
   the time of merge, then check the actual tree on `origin/master`. A stacked
   PR's base branch can outlive the base PR by seconds.
2. **Stacked pull requests need an explicit base change.** Putting the base-change
   step in the PR body is not enough: check the base branch on the merge screen and
   point the child at `master` before merging the parent. If the base branch is deleted
   after a squash merge, the child does not follow it to `master`.
3. **Squash merges break simple ancestry checks.** After a squash merge, a local
   branch often cannot be removed with `git branch -d` even though its PR is
   merged. Verify the GitHub merge state, compare the final tree, then delete
   the confirmed merged branch explicitly rather than relying on ancestry.
4. **Recover by preserving the reviewed tree.** Create a clean branch from
   `master`, cherry-pick the merged change with its first parent, confirm the
   tree matches, and open a small follow-up PR. Do not force-push shared history
   or silently drop the review that already happened.
5. **Branch cleanup is part of the record.** The five merged branches used by
   PRs #36, #38, #40, #41 and #42 were removed locally and from `origin`.
   The older unmerged `main` and `link-text-update` refs were left untouched.

## After the navigation consistency review (2026-12-19)

A post-merge audit of the built site found the shared Primary navigation on
only 58 of 130 HTML pages. Of the 72 without it, 23 were declared isolated
fixtures and 49 were non-isolated gaps. The follow-up fix uses one generated
header in both Nunjucks layouts and injects the same header into every
remaining non-isolated page after the laboratory merge. Current coverage is
107 of 107 non-isolated pages, with the 23 isolated fixtures unchanged.
`tests/site-shell.spec.js` now enforces both the coverage and the link order.

Lessons:

1. Measure navigation coverage on built HTML, not on template counts. The
   missing pages came from several rendering paths, not one forgotten include.
2. A single source of truth needs one renderer. Copying the primary links into
   the laboratory, framework, service and catalogue pages produced label and
   order drift. Generating one header and injecting it removed the copies.
3. Shared shell markup changes focus order and landmarks by design. The
   start-page and ghost-goose focus tests were scoped to main content and the
   shared navigation, not weakened; the declared focus defects are still
   asserted. Kestrel's own header required the shared header to become a
   labelled `Site header` region so it did not create a second banner landmark.
4. Fixture provenance is part of the test surface. Injecting shared chrome
   after the laboratory manifest changes every rendered HTML hash. The
   navigation pass now runs before the manifest for the laboratory pages, so
   provenance includes the real delivered HTML.
5. Build-order contracts are tests. `build:merge` must remain the last step in
   the build script, so navigation injection runs from inside the merge
   command rather than as a later step.
6. Page classifications were incomplete too. Adding `resources/`,
   `blind-spots/`, `defects/` and `controls/` made the build fail on an
   unclassified route instead of silently exempting it.
7. Temporary exclusions need an expiry condition. After all six research
   routes returned 200 on the published site, the `lychee.toml` exclusions
   were removed and the link check covers them again.

## After the technology-attribution tranche (2026-12-24)

The laboratory now has a controlled source-attribution suite: two shared React
component revisions, corrected revisions, independently authored look-alike pages,
a framework-present local defect and an unversioned custom element. The
answer key and the blind input list are separate published manifests.

Lessons:

1. A repeated symptom is not proof of a shared source. Two routes that import
   the same revision, a Vue look-alike and an unrelated static form can all
   produce the same empty accessible name. The comparison has to test the
   computed name and description, not just count duplicate ids.
2. Source identity needs its own data. A source path, revision label, file
   digest and source-group comparison made the shared, corrected and unrelated
   variants distinguishable without changing the existing defect schema or
   fingerprints.
3. Focus loss can come from unstable identity as well as from removing the
   focused control. The existing focus-removal fixture is a useful same-symptom
   comparison, but its plain JavaScript removal path does not cover a React or
   Vue key-change remount, so the new lists were needed.
4. Keep expected ground truth apart from observed results. The attribution
   manifest records source and technology expectations; the blinded input
   contains only URLs, neutral steps, context and reset rules. Neither contains
   a claim that a scanner attributed a source correctly.
5. A shadow-root target may be accessible to Playwright and still not be
   evaluated by an engine that does not enter the shadow root. "Unknown stack"
   is a deliberate expected condition, not a missing observation.

## After the answer-sheet count fix (2026-12-24)

The answer sheet now labels the original journey issues and the added Easter eggs
as separate populations. Each count is derived from the data for its section, and
the build fails if a displayed count does not match the distinct ids in that
section.

Lessons:

1. A count written into a sentence is not a contract. Deriving the number from the
   ids, and asserting it, catches drift that a prose edit would miss.
2. The historical “19 issues in total” discrepancy belongs to the past. The
   current sheet needs scope labels, not another revised total.
3. Counts are scoped claims: conforming controls, the other animal services and
   the Easter eggs are not part of the original Goose answer-key count.

## After the research-playground tranche (2026-12-13)

The playground now has a shared accessible shell, a journey catalogue, a scenario
catalogue, a deterministic wildlife dataset, accessible charts and a map, four
controlled visualisation experiments, two-scope static search, a read-only
results boundary and a page-classification manifest.

| Measure | Value |
| :--- | ---: |
| Declared defects | 166 |
| Defect patterns | 166 |
| Curated conforming controls | 19 |
| Registered journeys / steps | 6 / 23 |
| Registered scenarios | 15 |
| Synthetic observations | 265 |
| Visualisation types | 4 (line, bar, map, table) |
| Assistive-technology procedures executed | 0 |
| Independent Open Scans runs imported | 0 |

Lessons:

1. Keeping the exercise stylesheet and the shell stylesheet separate was the
   cheapest way to add a shared identity without touching intentional defects.
2. A static filter view is more robust than a JavaScript-only chart filter. It
   works without scripting, it is shareable and it is easy to test.
3. The same data must drive every variant. Generating charts from a separate
   fixture copy would have made the comparisons meaningless.
4. The first chart test caught a real bug: the line chart's minimum was forced to
   zero, so the "misleading axis" variant did not differ from its control.
5. Search needed a separate reference scope. Journey and step identifiers were
   site content, but they also had to resolve in the reference scope; a single
   scope would have exposed answers by default or hidden legitimate identifiers.
6. The results section is stronger because it says what is missing. A fabricated
   trend would have undermined the rest of the evidence model.
7. Page classification had to become data. A prose exemption would have drifted
   as soon as a new route was added.
8. Merging the research playground with the Easter-egg tranches showed that
   generated registries are the right conflict boundary: resolve the source
   records and regenerate, rather than hand-editing the generated files.
9. A shared header template is not enough: navigation coverage has to be
   asserted over every built route. The first research-playground pass put the
   header on 58 of 130 pages; the remaining 72 were a mix of unintentional gaps
   and documented isolated fixtures. The invariant now lives in a build test.

## Where the benchmark stands

| Measure | Value |
| :--- | ---: |
| Declared defects | 65 |
| Preserved original defects | 19 |
| ACT fixture defects | 21 |
| New journey, table, widget, responsive, SPA and language defects | 25 |
| Defects with a comparison control | 35 |
| Interaction- or environment-dependent defects | 19 |
| Playwright tests | 351 (chromium locally) |
| Locators verified in a browser | 64 resolved, 1 documented closed-shadow limitation |
| Recorded axe-core observations | 25 (1 detected, 24 not detected) |
| Assistive-technology procedures executed | 0 (24 recorded as `not-run`) |
| Independently reviewed expectations | 0 |

### After the preference tranche (2026-12-09)

| Measure | Value |
| :--- | ---: |
| Declared defects | 72 |
| New preference and theme defects | 7 |
| Defects with a comparison control | 36 |
| Interaction- or environment-dependent defects | 26 |
| Playwright tests | 374 (chromium locally) |
| Locators resolved in a browser | 71, with 1 documented closed-shadow limitation |
| Recorded axe-core observations | 34 (4 detected, 30 not detected) |
| Assistive-technology procedures executed | 0 (32 recorded as `not-run`) |
| Independently reviewed expectations | 0 |

### After the defect-data and fingerprint tranche (2026-12-09)

| Measure | Value |
| :--- | ---: |
| Declared defects | 72 |
| Occurrence fingerprints | 72, all unique |
| Pattern identities declared | 72 (68 distinct pattern fingerprints) |
| CSV columns | 34 |
| Answer-key entries showing a fingerprint | 19 |
| Playwright tests | 386 (chromium locally) |
| Independently reviewed expectations | 0 |

### After the resources and controls tranche (2026-12-11)

| Measure | Value |
| :--- | ---: |
| Declared defects | 75 |
| New non-ACT defects | 3 |
| Curated conforming controls | 6 |
| Derived ACT conforming examples | 16 |
| Comparison controls derived from defect records | 36 |
| Confirmed false positives | 0 |
| External resources catalogued | 22, including the featured collection, plus 3 related projects |
| Unverified external resources | 1 (Norwich Cat Zoo, TLS failure) |
| Corrected external URL | 1 (Matuzo article; supplied URL returned 404) |
| Playwright tests (Chromium) | 442 |
| Locator verification | 74 resolved, 1 documented closed-shadow limitation |
| Hand-authored Markdown checked | 37 |
| Quality tooling tests | 36 |
| Local cross-browser coverage | 162 targeted tests passed across Firefox and WebKit (81 each) |
| Final CI run (#28) | 1,326 passed (442 each) in 7.1m; quality job 18 s; build/test 8m52s |
| Final deployment verified | Homepage, `/resources/` and `/lab/catalogue/` confirmed live on 2026-12-11 |

### After the documentation-practice tranche (2026-12-11)

| Measure | Before | After |
| :--- | ---: | ---: |
| Playwright tests (Chromium) | 386 | 399 |
| Local Chromium suite | 30.3 s | about 32–37 s |
| Warm static build | 2.9 s | 2.9 s |
| Hand-authored Markdown files checked | 0 (manual review) | 33 (32 Canadian, 1 historical British) |
| Spelling check | none | 33 files, 0 issues |
| Markdown check | none | 33 files, 0 issues, 2 pre-existing issues fixed |
| Link check | ad hoc | 93 unique URLs (about 224 occurrences), 0 failures; transient 403/503 warnings surfaced |
| Quality tooling tests | none | 36 tests, about 4 s |
| Quality check, full local audit | none | about 7 s warm, 3.2 s for the link portion cold |
| GitHub Actions jobs | 2 (build, deploy) | 3 (quality, build, deploy) |
| CI quality job | none | 24 s, then 21 s |
| CI Playwright browser install | none | 6m36s cold, 37 s on the next run |
| CI three-browser test run | none | 1197 passed in 7.1m, then 5.7m |
| CI build job total | none | 13m58s, then 6m34s |
| CI workflow total | none | 14m28s, then about 7m |
| Intentional defect preservation | 72 declared defects | 72 declared defects, unchanged |

The local browser suite is a proxy for CI, not a CI measurement. The quality job
and browser job run on separate runners, so they also pay separate dependency
install costs. PR #25 provided the real CI measurement: the quality job took
24 s on the first run and 21 s on the second; the full three-browser job took
13m58s and then 6m34s. The difference was dominated by Playwright browser
installation, which fell from 6m36s to 37 s between runs. Test execution was
7.1m and then 5.7m for 1197 tests. No browser cache was added because the
second run was already fast; the variance is runner and network behaviour, not
a workflow change.

The first local cross-browser attempt was not usable as a pass: Firefox content
processes crashed at browser-context creation, and two WebKit assertions failed
in existing journey and error-recovery specs. Both were investigated rather than
absorbed:

- The Firefox crash was macOS sandbox initialization
  (`sandbox_init() failed: Operation not permitted`), not a fixture failure.
  `MOZ_DISABLE_CONTENT_SANDBOX=1` allows a local run; CI's Linux runner is not
  affected.
- The two WebKit failures reproduced unchanged on `master`. They asserted that
  clicking a radio or submit button leaves focus on that control, which WebKit
  does not guarantee. The tests now assert the declared defect: focus did not
  move to the revealed question or the error-summary heading.

After those fixes, the full local suites pass in all three projects: Chromium
(399), WebKit (399), and Firefox (399, with the local sandbox workaround). CI
remains the authoritative cross-browser run because it uses its own pinned
browser installation.

The link-check warnings across runs were a `503` from an external manual and a
`403` from an npm package page. Both were classified as warnings rather than
failures, and neither reference was removed. The local quality audit was about
seven seconds; the browser suite remained the dominant cost at about 32–37
seconds across runs.

Local verification for this tranche used 442 Chromium tests and a targeted Firefox/WebKit
run of 162 tests covering the resources page, controls registry, detection observations,
accessibility boundaries, static build and journey changes. Firefox used the local
`MOZ_DISABLE_CONTENT_SANDBOX=1` workaround. CI then completed the full three-browser run:
1,326 passed (442 each) in 7.1m, with the quality job at 18 s and the build/test job at
8m52s. The published homepage, `/resources/` and `/lab/catalogue/` were verified live after
deployment.

### After the Easter-egg tranche (2026-12-12)

| Measure | Value |
| :--- | ---: |
| Declared defects | 94 |
| Easter-egg defects on the goose pages | 19 |
| Curated conforming controls | 9, including 3 "good eggs" |
| Comparison controls derived from defect records | 42 |
| Easter eggs reported as axe-core violations | 3 of 19 |
| Easter eggs listed by axe-core as needing review | 1 |
| Easter eggs that pass the axe-core rule aimed at them | 2 (`link-in-text-block`) |
| Assistive-technology procedures run for the eggs | 0 of 19 |
| Playwright tests (Chromium) | 512 (442 before) |
| Locator verification | 93 resolved, 1 documented closed-shadow limitation |
| Hand-authored Markdown checked | 38 |
| Added page weight | 3.1 KB CSS (uncompressed), 880 B font, 6.8 KB images |

Local verification for this tranche used Chromium 158.0.8127.88 through a scratch
configuration, because the pinned Playwright expects a headless shell build that was not
installed in the working container. The dated axe-core observations name that browser.
Firefox and WebKit were not run locally; CI remains the authoritative cross-browser run.

### After the second Easter-egg batch (2026-12-12)

| Measure | Value |
| :--- | ---: |
| Declared defects | 105 |
| Easter-egg defects | 30, including 11 on the bonus page and in metadata |
| Easter eggs not claimed as WCAG failures | 15 of 30 |
| Curated conforming controls | 10, including 4 "good eggs" (1 context-dependent) |
| Comparison controls derived from defect records | 44 |
| Easter eggs reported as axe-core violations | 4 of 30 |
| Easter eggs listed by axe-core as needing review | 1 |
| Easter eggs that pass the axe-core rule aimed at them | 7 |
| Assistive-technology procedures run for the eggs | 0 of 24 |
| Playwright tests (Chromium) | 549 (512 before) |
| Locator verification | 104 resolved, 1 documented closed-shadow limitation |

The same scratch Chromium configuration was used. Firefox and WebKit were not run locally.

### After the third Easter-egg batch (2026-12-12)

| Measure | Value |
| :--- | ---: |
| Declared defects | 114 |
| Easter-egg defects | 39, including 9 on the fan club form |
| Easter-egg defects that need an interaction or time to appear | 8 of the 9 form eggs |
| Easter eggs not claimed as WCAG failures | 17 of 39 |
| Curated conforming controls | 12, including 6 "good eggs" |
| Easter eggs reported as axe-core violations | 4 of 39 (none of the form eggs) |
| Assistive-technology procedures run for the eggs | 0 of 30 |
| Playwright tests (Chromium) | 582 (549 before) |
| Locator verification | 113 resolved, 1 documented closed-shadow limitation |

The same scratch Chromium configuration was used. Firefox and WebKit were not run locally.

### After the fourth Easter-egg batch (2026-12-13)

| Measure | Value |
| :--- | ---: |
| Declared defects | 160 |
| Easter-egg defects | 85, including 46 in the fourth batch |
| WCAG 2.2 criteria, plus 4.1.1, with a failing barrier | 83 of 87 (27 before); 4 represented by specimens only |
| Fourth-batch eggs with recorded steps or a declared environment | 7 of 46 |
| Easter eggs not classified as candidate WCAG failures | 32 of 85 |
| Curated conforming controls | 14, including 8 "good eggs" |
| Fourth-batch eggs reported as axe-core violations | 1 of 46 (`label-content-name-mismatch`), plus 1 needing review |
| Assistive-technology procedures run for the eggs | 0 of 44 |
| Playwright tests (Chromium) | 729 (582 before) |
| Locator verification | 159 resolved, 1 documented closed-shadow limitation |

The Easter-egg spec was also run locally in Firefox and WebKit after CI found a WebKit
failure; the rest of the suite relies on CI for those two engines. Touch, device motion and
orientation were emulated, not tested on a device.

### After the mapping review and fifth batch (2026-12-13)

Measured from the merge of PR #31 to `master` (workflow run 49141029270).

| Measure | Value |
| :--- | ---: |
| Declared defects | 162 (160 before) |
| Easter-egg defects | 87, including 2 on the goose walk page |
| WCAG mappings reviewed by the author | 162; 16 statuses changed, 5 mappings added |
| Independently reviewed mappings | 0 |
| WCAG 2.2 criteria, plus 4.1.1, with a failing barrier | 80 of 87 (83 before the review) |
| Curated conforming controls | 14 |
| Playwright tests per engine | 783 (729 before) |
| CI three-browser run | 2,345 passed, 4 skipped (clipboard tests outside Chromium), 12.6m |
| CI quality job | 28 s |
| CI build and test job | 13m37s |
| CI workflow total, including deployment | 14m22s |

The criteria count fell because the review moved weak mappings to disputed or related, not
because any barrier was removed. The three-browser run took 7.1m for 1,326 tests on
2026-12-11; the suite has grown by 77% in two days and its run time by about the same.

## What we learned

### 1. A registry must be generated, not curated twice

The moment the original inventory, the ACT manifest and the new records were joined by
hand, three copies of every fact appeared. Generating `data/known-defects.json` from
authoritative sources, then checking it byte for byte, was the single highest-value
decision. `defects:check-sync` caught drift during development (the Markdown had to be
regenerated after a renderer change) before it could reach a commit.

### 2. Entity extraction needs phases, not just selectors

A locator that is verified after an interaction is not the same as one verified before it.
The focus-removal defect's target is deliberately destroyed by the interaction, and the
status message only appears afterwards. Adding `phase` (`before`, `after`, `either`) and
recording both passes turned "not found" into usable evidence ("resolved before, removed by
interaction") without weakening the rule that an unresolved locator is never a pass.

### 3. Accessible name computation still surprises experienced reviewers

The first version of the hidden-hint fixture assumed that `aria-hidden` on an element
referenced by `aria-describedby` would remove the description. It does not: directly
referenced hidden text still contributes. The fixture was wrong and was rebuilt as an
unassociated hint. This is exactly the kind of false assumption the benchmark is meant to
expose, and it is why the records distinguish the accessible name, the accessibility tree
and what a screen reader actually says.

### 4. Absence is evidence

`aria-hidden` targets produce an empty ARIA snapshot. Treating that as a capture failure
would have made the step indicator unverifiable. The verifier now records
`ariaHidden: true` and the test accepts an empty snapshot only in that case — the absence
itself is the evidence.

### 5. Automated blind spots are measurable, not rhetorical

With axe-core 4.14.1 on the default page state:

| Case | Detected? |
| :--- | :--- |
| Visible label contradicts the accessible name | yes, `label-content-name-mismatch` |
| Focus lost after removing the focused item | no |
| Confirmation shown without a live region | no |
| `aria-busy` never cleared | no |
| Stale `aria-expanded` | no |
| Pointer-only switch | no |
| Stale combobox active descendant | no |
| Stale `aria-sort` | no |
| Stale grid `aria-rowcount` | no |
| Client-side route with a stale title | no |
| French passage without `lang` | no |
| Stacked table loses column headers at 320px | no |

That is one detection out of twenty-five recorded cases. The assertions are
version-sensitive on purpose: if a future axe release starts detecting one of these, the
test fails and a person must decide whether the observation changes.

### 6. Fixtures can carry their own accidental defects

Two mistakes in the surrounding fixture pages were found by running axe on them:

- the service's phase banner sat outside any landmark (`region`);
- two SPA navigation landmarks had the same accessible name (`landmark-unique`).

Both were ordinary accessibility bugs in the *non-defective* part of the fixture. Running
the scanner on fixtures is therefore part of building them, not only part of evaluating
them.

### 7. Shared pages create shared state

Two client-side view switchers on one page cannot both own `document.title` and the URL
hash: the correct variant updated the title during the defective variant's test. The fix was
to scope navigation per variant and not mutate the title on initial render. Comparison
fixtures need explicit isolation of any global state (title, hash, storage, focus).

### 8. Classification discipline is harder than writing the defect

It is tempting to call every difference a WCAG failure. The tabs are the clearest example:
the defective tab set is still operable with Tab and Enter, so missing roving tabindex and
arrow keys are best-practice gaps (with an informational mapping), not 2.1.1 failures.
Similarly, a broken error-summary link is a usability concern when the error is still
identified in text. The registry's `classification` and `wcag[].status` fields exist to make
that judgement visible and reviewable.

### 9. Responsive defects need environment-driven verification

Hiding a table header at 320 CSS pixels is invisible to a default-viewport scan. Recording
`environment.viewport` in the registry lets `defects:verify` reproduce the condition, and
the preservation test sets the same viewport. Viewport emulation is still not the same as
browser zoom or OS magnification; the record says so.

### 10. Environment and tooling notes

- The machine's npm cache was not writable from the sandbox; installing with a
  workspace-local cache (`npm ci --cache .npm-cache`) worked and is already gitignored.
- Chromium was available locally; Firefox and WebKit are exercised only by CI.
- Long-lived preview servers can hold a pipeline's stdout open; background runs should log
  to a file rather than rely on a piped `tail`.

### 11. A preference defect is a precondition, not a page state

Six of the seven preference defects produce no finding in the default state, because the
barrier does not exist until a theme, text preset or reduced-motion setting is applied. That
is not a false negative: it is a statement about a state that was never created. The record
now carries the trigger in `preconditions` and, where the operating system supplies it,
`environment`; the test asserts both the clean default and the failing triggered state.
`defects:verify` applies the declared colour scheme and reduced-motion setting before
resolving locators, so the evidence matches the claim.

The practical rule: a scanner result is only comparable to a preference defect when the
scanner is in the same state. Record which state was tested.

### 12. Shadow DOM is a detection boundary, and "not evaluated" is not "passed"

The new component showed three different engine outcomes inside one open shadow root:

- `preference-control-name-contradicts-label` is detected in the default state, because
  axe-core 4.14.1 traverses open shadow roots;
- `dark-theme-hint-contrast-in-shadow-root` is only detected after the component theme is
  changed — traversal alone is not enough;
- the closed shadow root in the paca journey remains exploratory, with no outcome claimed.

Locators therefore declare `shadowPath`, and a clean result from an engine that does not
enter shadow roots must be recorded as "not evaluated", not as a pass. The same rule applies
to a scan that never applies the preference.

### 13. Review the fixture as a product, not only as a defect

Self-review caught two unintended problems in the new pages before commit:

- the component's hint said preferences were saved, but the component did not persist
  anything;
- the first version of the component themed only its own panel, so choosing Dark produced a
  dark island in a light page.

Neither was a declared defect, and both would have undermined the fixture's credibility.
Fixture construction needs the same judgement as product review: copy must match behaviour,
and the page and its components must agree about which theme is active. This is lesson 6 in
a preference key.

### 14. Measurement, classification and engine output are three claims

The dark-theme link measures 2.84:1, the shadow hint 2.48:1, and the enlarged label has a
scroll width of 436 pixels against 288 visible pixels. Those are measurements. Calling them
1.4.3 or 1.4.4 is a classification decision, and only four of the seven are candidate WCAG
failures: ignoring the system scheme is best practice, a stale system resolution is a
usability concern, and 2.3.3 is Level AAA. Recording all three separately keeps the registry
credible and stops a preference mismatch from being inflated into a conformance failure.

### 15. Emulation is evidence of a response, not of an experience

Playwright can emulate a colour scheme and reduced motion, including a change after load,
which is what made the stale system-preference defect testable. It cannot emulate
`prefers-contrast: custom`, `prefers-reduced-transparency` or `inverted-colors`, so those
remain manual tests. Emulation also says nothing about Windows high contrast, macOS
appearance or a screen reader's behaviour. The guide records the procedure and leaves it
`not-run`; that remains the honest state until someone performs it.

### 16. A download link must serve the data, not the source viewer

The catalogue linked “Canonical registry (JSON)” and “Canonical spreadsheet export (CSV)” to
GitHub blob pages. Saving those pages produced GitHub's HTML interface, not the data, so the
CSV appeared to have no header and the JSON looked like a web page. The fix was not to
explain the interface better; it was to link to the files directly, add `download`, and keep
GitHub source links separately labelled as HTML views.

The broader rule: when a report says “the file is malformed”, check that the file is the
artifact and not a viewer. `<!DOCTYPE html>` in a `.csv`, an unexpected MIME type or a GitHub
page title is enough to stop the analysis.

### 17. A CSV is an interface, not an export afterthought

A useful CSV needs a header row, a stable column order, documented column meanings and a
predictable row count. Adding the fields that actually support reproduction — description,
preconditions, interaction steps, locators, review dimensions and fingerprints — made the
file wider but far more useful. The tests now assert the header, the row count, the unique
IDs and the fingerprint columns, so a renderer change cannot quietly break the format.

### 18. Human slugs and computed fingerprints are different tools

The original kebab-case `id` is readable, maintainable and useful in conversation, tests and
anchors. It is not a fingerprint: it is chosen, not computed from the defect's identity. The
`A11Y-OCC-…` value answers a different question — “is this the same occurrence under the
published profile?” — and must not be presented as a replacement for the slug in every
context. Keep both, label both, and use each for the job it does.

### 19. The published profile still needs a curated pattern identity

Manual findings have no scanner rule to hash. The `a11y/pattern/v1` contract therefore
requires an explicit `rule.namespace` and `rule.id`; for this project that identity is
declared once per defect in `data/defect-patterns.json`. The identity is a judgement, but the
fingerprint is not: target, rule, normalized locator and state are canonicalized, then
hashed. Hashing a title or slug and calling it a fingerprint would produce a stable-looking
value with none of the profile's guarantees.

### 20. Display IDs are aliases; the full digest is authoritative

Twelve hexadecimal characters are 48 bits. They are convenient in a spreadsheet and on a
catalogue card, but they can collide and they are not the identity. Every record keeps the
full 64-character digest, and the published golden vectors (`PV-01`, `OV-01`) are checked in
the test suite. The profile version and the pinned canonicalizer are part of the contract;
upgrading either without re-running the vectors would silently change every ID.

### 21. Generated identity needs recomputation tests

It is not enough to assert that a stored fingerprint is 64 hex characters. The tests recompute
every pattern and occurrence fingerprint from the input recorded in the registry, check that
all 72 occurrence digests are unique, and compare the published baseline vectors. That is what
turns “we added fingerprints” into evidence that the data and the implementation agree.

### 22. Scope counts are part of the answer

“There are more than 19 errors” and “only 9 IDs” were both reasonable readings of an
ambiguous surface. The exercise answer key describes 19 original issues; the registry
describes 72 defects across the exercise and laboratory. The catalogue now labels every card
as an exercise answer-key item or a laboratory/service fixture, the answer page says 19, and
the data guide starts with the registry-wide count. State the scope before stating the count.

### 23. A documentation check must be change-aware

Running every check on every change is simple but wasteful; running none is
worse. The useful middle ground is a small impact classifier with a conservative
fallback. Documentation-only changes skip the browser installation and browser
suite; application, defect, schema, dependency, and CI changes keep the full
path. When git cannot determine a base, the classifier runs everything rather
than skipping.

The classifier is not a safety proof. It is a routing decision. A reviewer still
has to notice when a seemingly documentation-only change affects rendered
behaviour.

### 24. A dictionary validates spelling, not dialect

The `en-CA` dictionary accepts *colour*, *centre*, *behaviour*, *defence*, and
*catalogue*, and it rejects the British `organisation` form. It also accepts
several American variants. Configuring `language: "en-CA"` alone would not
enforce Canadian spelling.

The project therefore keeps a short `flagWords` list for common American
spellings in project prose and a separate `en-GB` configuration for historical
material. The tests check both. This is deliberately partial: a long
American-versus-Canadian word list would create more churn and false positives
than assurance.

### 25. Link failures need a severity model

A single external `503` is not the same as a deleted page. The first full link
run returned one `503` from an external manual while every internal link
resolved. Treating that as a permanent failure would encourage deleting a valid
reference. Treating every failure as a warning would hide a real dead link.

The classifier now fails on broken internal links, confirmed `404`/`410`,
broken anchors, and download links that point at a GitHub HTML view. It warns on
`403`, `429`, `5xx`, timeouts, network errors, and redirects. Warnings stay
visible and can be promoted to failures during maintenance.

Lychee alone is not enough for the download contract: a GitHub `blob` URL
returns `200`. The existing Playwright tests that check MIME type, header row,
and row count remain essential.

### 26. Accessibility boundaries must be target-scoped

The existing axe baseline catches a new or disappeared violation on each
exercise page. That is useful, but a page-level baseline is not a licence to
suppress everything on a page with an intentional defect.

The boundary test excludes only the declared target, confirms the rest of the
page is clean, injects a new unlabelled image elsewhere in the same region, and
confirms the same exclusion still reports it. That is the difference between a
scoped exception and a blanket suppression.

### 27. Historical and generated content need different treatment

Generated Markdown is not hand-authored. Linting it as prose produces churn and
encourages edits to files that will be overwritten. It is excluded from
spelling, Markdown, and link checks and verified through its generator and
synchronization tests.

Imported British material is different again: it is hand-authored but its
wording is part of the record. It gets its own spelling configuration rather
than a repository-wide conversion.

### 28. A shared baseline is not a shared release

AI Home provides useful contributor guidance, but it had no tagged release and
no reusable workflow when this tranche was prepared. Adopting an invented
package name or workflow reference would have been unverifiable. The repository
adopted the baseline's concepts locally, pinned the reviewed commit, and
recorded the migration as deferred.

### 29. Quality tooling needs its own regression fixtures

The spelling, Markdown, link, and change-detection checks are code. They can be
wrong in both directions: accepting a broken document or rejecting a valid one.
Each check therefore has fixtures that prove a pass and a failure. The quality
tests run in about four seconds and do not need a browser.

### 30. Assert the declared barrier, not an incidental focus position

Two WebKit tests failed because they asserted that the control a tester had just
clicked still had focus. Safari and WebKit do not treat a clicked radio or
submit button as focused in the same way as Chromium. The failures reproduced on
`master`, so they were test assumptions, not fixture regressions.

The tests now assert what the defect actually declares: the alpha journey does
not move focus to the revealed question, and variant A does not move focus to
the error-summary heading. That assertion holds in every browser and still fails
if the defect is repaired. Cross-browser testing is most useful when it
distinguishes a browser difference from a behaviour change; an incidental focus
position is usually the former.

### 31. Conforming controls need their own registry

The defect schema is strict for good reasons: every defect has a locator, a user impact and a
fingerprint. A conforming control is a different kind of claim. Coercing one into the defect
schema would change the defect count and blur the project's central distinction.

The control registry is therefore separate (`known-controls/1`). It derives ACT passing and
inapplicable cases and comparison controls from existing sources, so the new collection is not a
second hand-maintained inventory. The defect manifest and its counts are unchanged.

### 32. A conforming pattern is not a false positive

A false positive requires an evaluator to make an incorrect failure claim. A pattern that looks
unusual, an exception that applies, or a best-practice improvement is not a false positive until
someone reports it incorrectly. Conflating the two would let the project claim evidence it does
not have.

The control registry keeps `observations` empty until a real engine or reviewer produces one. An
empty array is not a pass. The documentation says so in every relevant place.

### 33. Resource catalogues need verification and licence honesty

External resource lists decay. A URL may move, a site may disappear, and a licence may never have
been stated. The catalogue records a verification date and an availability status, and leaves the
licence null when it was not verified. It also records two corrections: the supplied Matuzo URL
returned 404, and both Norwich Cat Zoo URLs failed TLS verification. Neither was silently
“fixed” by inventing a description or a licence.

### 34. Do not put the answer in the exercise target

The first draft of the resources page said that its status dots used colour alone and linked to
the conforming-control answer key. That was useful for the maintainer and wrong for the exercise:
it told visitors what to find. The page now says only that an answer key exists after
investigation. The control catalogue is linked from the answer key, not from the target.

### 35. Native patterns reduce the control surface

The resource filter uses a native search input with `aria-labelledby`, the disclosure uses native
`details`/`summary`, and the inactive receipt uses a native `disabled` button. These are not
automatically accessible because they are native, but they avoid author-managed state, keyboard
handlers and focus traps. The tests still check the accessible name, state, keyboard behaviour and
visual exception.

### 36. Public collections invite overfitting

A public test collection can become a target. A tool may look better on familiar examples without
improving on unfamiliar sites. Hiding examples does not fix training-data contamination. The
project therefore states that it is not a representative sample, a certification mechanism or a
competitive benchmark, and it does not rank engines or publish a composite score.

### 37. A draft PR is a workflow state, not a review result

PR #26 was left as a draft after its documentation-only fast path had passed. That was useful
while the fast path was being demonstrated, but it stopped being useful once the evidence was
recorded. A draft PR should be promoted or closed when its demonstration is complete; leaving it
open creates the impression that something is blocked when nothing is.

### 38. A merged PR leaves its branch behind

PR #27 was merged while a follow-up commit was still being prepared. That commit landed on the
already-merged branch and was not part of `master`. The fix was to create a new branch from
updated `master`, cherry-pick the commit and open a small follow-up PR. Always check whether the
PR is still open before pushing a follow-up, and never assume a green branch is still a PR head.

### 39. CI catches platform-specific layout assumptions

The inline target-size test asserted a rendered height below 24 CSS pixels. It passed on macOS
but failed on Linux Chromium, where the inline link wrapped to 46 pixels. The requirement's
inline exception depends on the link being inline in a sentence, not on a fixed line height.
Assert the semantic condition, not the local rendering. This is the same lesson as the WebKit
focus position, applied to geometry.

### 40. Discovery is part of the resource product

The resources page was live and correct, but the homepage only had a small navigation link. A
resource catalogue that visitors cannot find is not yet doing its educational job. The homepage
now has a visible “Other accessibility exercises and test collections” section with direct links,
and the README carries the same list. A catalogue needs a front door.

### 41. The laboratory catalogue needs a relationship statement

The `/lab/catalogue/` page listed isolated ACT fixtures without explaining why they exist next to
the goose exercise. A list of cases is not self-explanatory. The page now states that the goose
exercise tests a journey, each fixture isolates one rule question, failed fixtures are defects,
passed and inapplicable fixtures are conforming examples, and the defect catalogue is the answer
key. The explanation is part of the educational content, not decoration.

### 42. Temporary link exclusions need a removal condition

The unpublished `/resources/` URL was temporarily excluded from Lychee so the PR could pass
before deployment. That was correct only with an explicit removal condition. The exclusion has
now been removed and the live URL is checked normally. Any future temporary exclusion should name
its owner, reason and removal trigger.

### 43. Squash merges preserve content, not ancestry

A squash merge puts the PR's changes on `master` without making the branch commits ancestors. A
local branch can therefore be fully merged by content and still fail a simple `git branch -d`.
Delete branches only after confirming the corresponding PR is merged, and verify the content is on
`master` rather than relying on ancestry alone.

### 44. A tool's pass can be the defect

Two Easter eggs pass the axe-core rule written for them. `link-in-text-block` passes a link
that has exactly the same colour as its sentence, because the rule's `allowSameColor` option
treats an identical colour as a pass rather than a question. It also passes a link that differs
from its text by colour alone at about 3.8:1, because it checks contrast between link and text
but not whether a non-colour cue appears on hover or focus. The records state the pass and the
tests assert it, so an engine change in either direction is visible.

### 45. "Needs review" is a result, not a pass

The paragraph with identical text and background colours is not an axe-core violation: it is
listed as `incomplete` for `color-contrast`. A pipeline that reads only `violations` reports
the page as clean. The registry has an `inconclusive` result for exactly this, and the
per-target test checks the `incomplete` list.

### 46. A non-empty name is not a meaningful name

The icon-font link was planned as "unnamed". In practice, Chromium's accessibility tree and
Playwright both give it the name U+E000, a Private Use Area character from the CSS generated
content. axe-core discards such characters and reports `link-name`. A check that only looks for
a non-empty name passes the link. The first inspection also printed the name as blank, because
the character is invisible in a terminal. When an accessible name matters, print its code
points.

### 47. An image's semantics stop at the `img` element

The same `canada-flag.svg` file has `role="img"` and `<title>Canada</title>`. It is a
conforming control on the start page, where the `img` has `alt="Canada"`, and a defect on the
confirmation page, where the `img` has no `alt`: nothing inside the SVG document is exposed
through an `img` element. Whether an asset is accessible depends on the markup that uses it, so
the registry records the occurrence, not the file.

### 48. Absence is evidence, including `alt=""`

Lesson 4 taught the verifier to accept an empty accessibility snapshot for `aria-hidden`
targets. The first defect target removed from the tree by `alt=""` failed the same check. The
verifier now records `presentational: true` for an image with an empty alternative or an
explicit `none` or `presentation` role, and accepts an empty snapshot only then. Any rule that
treats a missing node as a capture failure has to know every way a node can be removed on
purpose.

### 49. Derived registries have an order

Correcting a defect title made `controls:check-sync` report drift, because comparison controls
are derived from defect records. `npm run build` regenerates both in the right order, but
running `defects:generate` on its own does not. A `relatedElements` entry is labelled
`comparison-control` only when it points at a conforming pattern. Entries that pointed at
other defects were relabelled `context`, so they are not counted as controls.

### 50. Scatter barriers; do not randomize them

The request was for errors added "randomly". A barrier that appears only on some visits cannot
be located, reproduced or compared between evaluators. The eggs are spread unevenly across five
pages and use different image formats on different pages, which gives the surprise without
losing reproducibility.

### 51. Font tricks are small but fragile

The icon font is 880 bytes and the images of text are a few kilobytes, but each depends on
rendering details. Ligature icons draw nothing if letter-spacing breaks the ligature, because
the component letters are blank. An image of text drawn in the page's font stack is hard to
spot at default size and only gives itself away when text is zoomed, restyled or selected. At
320 CSS pixels it shrinks instead of wrapping onto new lines. Tests for these eggs measure
rendered width and check that no live-text copy exists. They do not compare pixels, which vary
by platform.

### 52. A blank-looking character is not empty to a checker

axe-core's `empty-heading` rule treats a heading as empty when its text is white space.
U+3164 HANGUL FILLER, U+2800 BRAILLE PATTERN BLANK and U+200B ZERO WIDTH SPACE are not white
space, so a heading made of one passes `empty-heading`, and an `h2` made of one also
satisfies `heading-order` between an `h1` and an `h3`. A no-break space was reported. Checks
that look for emptiness need a list of invisible and blank-looking characters, and a person
listing the headings sees the gap at once.

### 53. A valid language code can be the wrong one

`html-lang-valid` and `valid-lang` check that a code is well formed, not that it matches the
text. An English page declared `fr-CA` and a French passage marked `es` both pass. Finding them
needs language identification of the text, which is a job for a person or a language model,
and should be recorded as such.

### 54. Metadata is now an accessibility surface

People increasingly reach a page through a summary: a search snippet, a browser preview or an
AI assistant reading a Markdown alternate or structured data. When that metadata is wrong,
the person relying on it gets a different page from everyone else. No WCAG criterion covers
a meta description, a Markdown alternate or `accessibilitySummary`, so these eggs are
classified as usability concerns or interoperability issues, not WCAG failures. They are still
recorded, with the people affected.

### 55. Head elements need their own evidence

A `meta`, `link` or `script` element is never visible and has no accessibility snapshot. The
verifier first reported all five metadata eggs as `hidden`. It now records `metadata: true`
and skips the visibility check for anything inside `head`. axe-core can still be scoped to a
head element, which is how the viewport tag's `meta-viewport` result is tied to the element
itself.

### 56. Context decides whether `alt=""` is right

The same V-formation diagram appears twice. Beside a paragraph that describes it, `alt=""` is
correct, because the text already carries the information; that case is a context-dependent
control, not a defect. On the facts page it has a 781-character alternative that passes
`image-alt` and buries the point. Neither is visible to a rule that only checks whether an
alternative exists.

### 57. A warning is not a way out

The parallax section has a GOV.UK warning before it, which helps people decide. Its only
advice is to stop scrolling, which means not reading the rest of the page. The test emulates
`prefers-reduced-motion: reduce`, scrolls, and measures that the fox and geese still move in
opposite directions. Animation from Interactions is Level AAA, so the record is classified as
best practice and still lists the people affected.

### 58. Served files must not carry the answers

The first draft of the parallax script named the missing reduced-motion check in a comment.
Comments in served JavaScript, CSS and markup are visible to every tester who opens the
developer tools. Keep defect names in the registry and in silent Sass comments only.

### 59. Scan after the right interaction, not just after one

A scan after submitting the fan club form sees a correct error message for the email
mismatch. The defect appears only after the next interaction, when the field gets focus and
the message is removed. Each record now says which state its axe-core observation was taken
in, and the test runs the record's interaction steps before scanning. A record with
interaction steps that claims a default-state observation fails the test.

### 60. Record what the vocabulary cannot express, do not stretch it

The interaction actions have no paste and no wait. Rather than adding actions without a
schema review, the paste and time-limit records describe those steps as preconditions, and
the tests use the real clipboard and Playwright's clock. The verifier still resolves their
targets. A schema change can come later, with approval.

### 61. Barriers compound

The town error is colour-only and the error summary leaves it out. Separately, every failed
submission clears the form. Together, a person whose only mistake is the town sees no text
at all and loses every answer. Each egg is recorded once; the combination is described in
EASTER-EGGS.md rather than counted as another defect.

### 62. Component styles can defeat the `hidden` attribute

GOV.UK Frontend sets `display: block` on error messages, which overrides the browser's rule
for `hidden`. Every error on the new form was visible before submission until a page-scoped
rule restored `display: none`. When a script shows and hides components, test the hidden
state as well as the shown one.

### 63. Keep the original contract when adding to it

The original journey has no validation, and a test preserves that. Adding validation there
would have changed the original exercise and its answer key. The form eggs went on a separate
bonus page, and a test checks that its script is not loaded in the journey.

### 64. Some criteria can only be represented, not failed

A static site has no live media, and a real flashing egg could cause a seizure. Claiming
those four criteria as failed would be untrue or unsafe, so they are specimens: described,
labelled `exploratory` with an `informational` status, and counted apart on the answer
sheet. "Every criterion is represented" and "every criterion is failed" are different
claims; the coverage list says which one applies to each criterion.

### 65. A verifier can leak its own state

`defects:verify` reused one browser page, so a record without a declared environment
inherited the previous record's viewport. Two eggs were reported as hidden for that reason
alone. "Default environment" must be produced, not assumed: each record now gets a fresh
context.

### 66. An empty snapshot is not always evidence

Playwright's ARIA snapshot leaves out `audio` and `video` elements even when their controls
show. The locator test had treated every empty snapshot as either a capture failure or a
deliberately hidden target. Media is a third case: a tooling gap, recorded as such, not a
claim about what assistive technology exposes.

### 67. Test the barrier with the input it is about

Playwright's `focus()` calls `focus()` twice, which defeated an egg that only misbehaves on
the first focus. The test now uses a click and the Tab key. A pointer egg needs real
pointer events at real coordinates, scrolled into view, not a synthetic `click()`.

### 68. A control the mouse cannot use is a barrier too

The film's play button jumps away while it is pressed, so a mouse or touch release misses
it and only keyboard users can play the film. It was first fixed as an accident; the
maintainer pointed out that it is exactly the kind of barrier the exercise should keep. No
success criterion covers it, so it is a usability concern related to 2.5.2, with its own
test.

### 69. Third-party media can wait for consent

The film page shows a local poster and loads YouTube's privacy-enhanced player only when
the button is pressed. Nothing goes to YouTube on page load, which protects privacy and
saves the player's download for everyone who does not watch. Tests abort any YouTube
request, so the suite never depends on the network.

### 70. A pointer barrier can belong to one engine

The moving play button blocked every held mouse press in Chromium and Firefox and none in
WebKit, which appears to drop the pressed state once the button leaves the pointer. The
Chromium-only local run could not show this; CI's WebKit run did. A barrier built from
ordinary CSS states needs checking in each engine before anyone calls it universal, and the
record should say where it was seen.

### 71. Scan the surrounding pages again with newer rules

Adding the `wcag22a` and `wcag22aa` tags at 320 CSS pixels found a `target-size` failure in
the instructions page's list of other exercises, which predates this work. It is surrounding
UI, not an egg, so it was fixed. The project's own scan still omits those tags. (It has
included them since the follow-up; see lesson 77.)

### 72. Recheck the techniques, not only the criteria

The colour-only link egg was written against the older wording of technique G183, which
asked for a non-colour cue on hover. W3C has since revised G183 and F73: a 3:1 lightness
difference from the surrounding text is enough on its own. The link has about 3.8:1, so it
meets 1.4.1. Techniques are informative and they change; a mapping that cites one needs the
current text, not a memory of it.

### 73. Read what the original says before claiming for it

Every generated mapping for the 19 original issues said "Documented as a failure in the
original exercise". The exercise's own answers say two of them are not WCAG failures, and
that pressing Enter on a radio button still gets past the page with the unreachable button.
That was checked in three engines and the 2.1.1 claim is now disputed. A generated note
should say only what its source says.

### 74. The Understanding documents settle more than expected

Several disagreements had a direct answer in W3C's informative text: newly added questions
are not status messages (4.1.3), connecting an error to its field is 1.3.1 rather than 3.3.1,
text designed to be invisible to everyone is outside 1.4.3, and a form that keeps its values
after an error is the passing example for 3.3.7. Search them before recording a dispute.

### 75. A coverage goal pulls mappings toward failure

When the goal is a barrier for every criterion, the weakest mappings are the ones that filled
the last gaps. The review found exactly that for 2.4.1, 2.4.3 and 3.3.2. The answer sheet now
lists disputed and related barriers separately and says which criteria have no clear failure,
rather than counting a doubtful mapping as coverage.

### 76. Keep the review beside the claim

The inventory of original issues records what the exercise claimed and is preserved. The
review results sit next to it, in the curated annotations, and the generator applies them.
Anyone can still see the original claim, the reviewed status and the reason.

### 77. Share the tag list

Seventeen specs carried three different copies of the axe-core tag list, and two already
included `wcag22aa`. A shared module now gives one list. In axe-core 4.14.1 the WCAG 2.2
tags add one rule, `target-size`, which detected one more egg and nothing on the surrounding
pages. The baseline capture tool keeps its own list, because it reproduces how the original
baseline was made.

### 78. Warn before the hazard, and leave the hazard alone

A warning that comes after the hazard in reading order, or one that says how to escape a
barrier, changes the benchmark. The warnings in the fifth batch sit before each hazard,
and their tests check that order. Each existing preservation test still passes, and the
pond warning says the keyboard game can hold focus without saying how to leave it.

### 79. A total that seems not to add up is often a layout problem

The catalogue's counts always added up. Readers saw the large sections and missed the
small ones. An "At a glance" table that lists every service, with a link to each section
and a total, answered the question without changing any data.

### 80. A demonstration on a clean comparison page is itself a finding

The React, Vue and Web Components services were meant to be almost clean, but their bare
addresses showed the ACT experiment box, and that box produced axe-core findings nobody had
declared. Showing the experiment only at a test-case address removed them, and a test now
scans each bare address.

### 81. In axe-core, AAA means three rules

In axe-core 4.14.1 the AAA rules are `color-contrast-enhanced`,
`identical-links-same-purpose` and `meta-refresh-no-exceptions`, all tagged `wcag2aaa`.
No rule uses `wcag21aaa` or `wcag22aaa`. The scan finds the GOV.UK link colour on every
page, at about 5.2:1, so the AAA baseline is a ratchet, not a pass.

### 82. Writing to a reading level takes measuring

The first drafts of three reading-level passages were two to five grades above their
target. Splitting sentences and choosing shorter words fixed them, but only after measuring
each draft. The build now fails if a passage leaves its band, so an edit cannot quietly
move one.

### 83. A site-wide submit handler catches bonus forms too

The session script handles every form submission on the page. A new bonus form that
refuses its input must stop the event, or the page moves on and the refusal is never seen.
Check for document-level listeners before testing a new form.

### 84. An undeclared error is noise, even where errors are wanted

The goose start page has two `h1` elements on purpose, and the registry declares them as
`start-two-h1`. The React and Vue services also had two, by accident: nothing declared them,
nothing tested them, and the Web Components service had one. The same error was a teaching
point in one place and a confound in another. The services now share one `h1`, which each
step rewrites, and a test counts the `h1` elements on every step of all three.

### 85. Open the pull request before the batches pile up

CI runs only on pushes to `master` and on pull requests, and it is the only place Firefox
and WebKit run the whole suite. The first three Easter-egg batches were committed over about
16 hours before PR #30 was opened, so the first cross-browser run saw all three at once and
failed in WebKit on a test from the first batch. The fourth batch was then pushed on top of
that red run and failed on the same test. Open a draft PR with the first batch, let CI run
for each one, and fix a red run before adding more work to it.

### 86. Computed styles speak each engine's dialect

The cursor egg checks that one link keeps the arrow while the others show a hand. Chromium
and Firefox report `cursor: pointer` for an ordinary link; WebKit reports `auto` and picks the
hand itself. The barrier was the same in all three engines, but the assertion was written
in Chromium's vocabulary. When a test reads a computed value, check what each engine
returns for the conforming case before deciding what the defective case looks like.

### 87. Each batch makes every later push dearer

The suite now runs 2,349 tests in three engines on every pull request push and again on
merge, about 14 minutes of runner time each. Every egg adds tests to all three engines, so
the cost of a push grows with the benchmark, not with the change. Batch small fixes into
one push, use the documentation-only fast path where it applies, and measure before adding
browser caching or sharding.

### 88. Order a build by what each step reads

`npm run build` built the goose pages first and regenerated the registry afterwards, so
after a source change the answer sheet showed the old record while the catalogue showed
the new one, until a second build. The fix was to list what each step reads and writes:
Vite empties `dist-lab/`, the generators write into it and into `data/`, the goose build
reads `data/` and empties `dist/`, and the merge reads both. The lab manifest turned out
not to matter, because the generators read the source manifest, not the published one. A
test now expands the build script and checks the order, so a later edit cannot undo it.

### 89. Pick barriers that fail a named check

The mapping review disputed or downgraded the earlier candidates for 2.4.1, 2.4.3 and
3.3.2 because something else on the page might count: a heading after the menu, links
that do not depend on their order, a visible label without the format. The replacements
were chosen the other way round. 2.4.3 and 3.3.2 each fail the test procedure of a W3C
failure technique (F44 and F82). 2.4.1 has no failure technique, so the fan club menu was
placed where none of the sufficient techniques reaches it, and the record names each
one. Two side effects: a positive `tabindex` changes focus order for the whole page, so
the shared skip link became the second stop on the goose walk and an older test had to
be pointed at the next stop; and only the `tabindex` egg is visible to axe-core, through a
best-practice rule. The phone boxes pass every label rule, because each has a name.

## Next steps, in priority order

1. **Independent review.** All 169 declared defects remain unreviewed. A second person
   reproducing five of them is worth more than twenty more fixtures. Record reviewer,
   method, observation and limitation in the record; do not flip expectations to make a
   test pass.
2. **Assistive-technology evidence.** Run the recorded VoiceOver and NVDA procedures and
   capture actual output. Every procedure is currently `not-run`; that is honest but it
   means no claim about speech has been verified. The Easter eggs add 44 procedures. The
   icon-font link, the ligature keyword, the Unicode script letters, the blank-character
   heading, the wrongly declared languages, the assertive character count and the error
   that vanishes on focus are where screen reader output is most likely to differ between
   products. In the fourth batch, the recurring pop-up, the sound switch, the picture
   challenge and "Call the geese" (named "Summon the waterfowl") come first.
3. **Journey depth.** Add a conditional keyboard trap and a correction loop that cannot be
   completed, then test the journey as a process rather than page by page.
4. **Tables and virtualisation.** Grouped headers with `colspan`/`rowspan`, a grid that
   recycles rows, and a layout table exposed as data.
5. **Responsive and zoom.** A dialog whose close button falls outside a 320px viewport,
   sticky overlap, and a measured 200% zoom check kept separate from viewport emulation.
6. **Language and RTL.** An untranslated accessible name and a right-to-left
   reading-order case. A wrong document `lang` now exists on the facts page.
7. **JavaScript lifecycle.** Hydration that drops an accessible name, duplicate ids from a
   repeated component, and Back-navigation state mismatch.
8. **Blind runner.** Publish the rule that an evaluator receives URLs and task instructions
   only, then run one external evaluation and compare element-level findings with the
   registry.
9. **Open Scans handshake.** Confirm a consumer can classify static, interaction,
   environmental, manual and assistive-technology targets from `defects/manifest.json`
   without reading the catalogue.
10. **Preference matrix.** Add `prefers-contrast` (more, less and custom), reduced
    transparency, inverted colours and both light and dark forced-colour palettes. Add a
    correctly controlled carousel as the comparison for the motion defect.
11. **Fingerprint consumers.** Add a small consumer fixture that looks up a record by a full
    `A11Y-OCC-…` digest, and decide whether an ACCESSIBILITY.md finding projection is
    needed. A projection may copy the full fingerprint; it must not rehash or rewrite it.
12. **Adopt a reviewed AI Home release.** Replace the local CSpell, markdownlint, Lychee,
    and change-detection configuration only when AI Home publishes a reviewed, versioned
    interface. Keep the local approval gates and intentional-defect boundary.
13. **Watch CI cost.** The run after PR #31 measured the quality job at 28 s and the
    three-browser build/test job at 13m37s for 2,349 tests, up from 8m52s for 1,326 on
    2026-12-11. Run only the affected specs locally while working, and measure test
    execution against browser install time before adding caching or sharding.
14. **Get an independent review of the WCAG mappings.** Start with the open questions in
    [WCAG-MAPPING-REVIEW.md](WCAG-MAPPING-REVIEW.md), including the film's captions and
    narration, which need a person watching it in a browser. (The WCAG 2.2 tags this step
    used to propose are now in every spec.)
15. **Split page-only styles.** The fourth batch adds about 9.1 KB minified (1.5 KB gzipped)
    to the shared stylesheet, which every page downloads. A per-page stylesheet for the
    bonus pages would keep the journey lighter.
16. **Run the controls through Open Scans.** Match observations to control ids and record
    confirmed false positives only when the evaluator's claim is demonstrably incorrect.
    Review the twelve curated controls and the derived ACT examples first.
17. **Decide on the GOV.UK link colour at AAA.** The link colour fails 1.4.6 Contrast
    (Enhanced) on every page. Changing it would change the original exercise's look, so it
    is a maintainer decision. Until then, `tests/baseline/axe-aaa.json` records it.
18. **Test the warnings and the reading levels with people.** Check that screen reader
    users hear each warning before the hazard, and test the seven reading-level passages
    with readers. Neither has been done.

## What not to do next

- Do not add fixtures without locators and a reproduction path.
- Do not describe a fixture as a WCAG failure because a scanner flags it.
- Do not record screen-reader output that nobody heard.
- Do not treat a clean axe run as a pass.
- Do not treat a default-state scan as evidence about a preference state that was never
  triggered.
- Do not call a shadow-root result "passed" when the engine never entered the shadow root.
- Do not inflate the count with near-duplicates; strengthen an existing case instead.
- Do not point a data download at a GitHub blob page; link to the file or a direct download.
- Do not hash a title, slug or ad-hoc string and call it a fingerprint. Use the published
  profile and its full input, or do not claim a fingerprint at all.
- Do not treat an `A11Y-OCC-…` or `A11Y-PAT-…` display alias as the authoritative identity;
  confirm the full digest before merging two findings.
- Do not state a defect count without its scope: 19 exercise answer-key issues is not the
  same population as 114 declared defects, and neither includes the Easter eggs unless
  the scope says so.
- Do not suppress every axe violation on a route because one declared target is defective.
- Do not make an intentional barrier appear at random. Scatter it deterministically.
- Do not treat a non-empty accessible name as a meaningful one.
- Do not add validation to the original journey; it has none on purpose.
- Do not count a barrier only when it fails WCAG. Record who it affects and say that it is
  outside WCAG.
- Do not hand-edit generated Markdown to satisfy a linter; fix the generator or template.
- Do not count a specimen as a failure, and do not add flashing code to make a specimen real.
- Do not load third-party media before someone asks for it.
- Do not convert historical or imported UK wording to Canadian spelling for consistency.
- Do not treat a warning about a transient external link as permission to delete the
  reference.
- Do not add a second link checker, Markdown linter, or accessibility framework to fix a
  gap in the existing one.
- Do not claim WCAG conformance from a clean automated scan.
- Do not put a conforming control in `data/defects/` to fit the defect schema.
- Do not copy third-party resource text, code, illustrations or assets without a licence review.
- Do not label an intentional defect, a control or a false-positive candidate in the target page.
- Do not call a pattern a false positive without an evaluator's actual incorrect failure claim.
- Do not treat an empty observation list as a pass or as confirmed evidence.
