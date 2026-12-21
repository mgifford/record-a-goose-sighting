# WCAG mapping review

This is the author's review of every WCAG success criterion mapping in the
defect registry, carried out on 13 December 2026. It is **not an independent
review**. The person who wrote most of the mappings also reviewed them. No
mapping is marked `confirmed`, and no record's `independentReview` dimension
changes.

Use this document to see what changed, why, and what still needs a second
opinion. The registry itself, [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md) and the
answer sheet are regenerated from the source records, so they always show the
current mapping.

## Why

The registry had 162 mappings across 127 of its 160 defects: 119 candidates,
23 informational, 19 claimed and 1 best practice. None had been reviewed
against the current W3C guidance. Several notes said "needs review", and some
mappings disagreed with the record's own classification. One example was a
record classed as best practice whose mapping still counted as a failure on
the answer sheet.

## Scope

- Every mapping in `data/defects/*.json` and every mapping generated for the 19
  original exercise issues, as they stood at commit `7f06851`.
- Statuses, notes and classifications. Titles, descriptions, locators,
  fingerprints and the defects themselves are unchanged. The one exception is
  `goose-type-link-colour-only`, whose description now says that it passes
  the revised technique G183.
- No defect was repaired. No page markup changed for the review.

## Method

1. Each mapping was read with the defect's description and actual behaviour,
   and, where needed, the page source.
2. Each was checked against the normative text of the criterion, its
   Understanding document and the W3C sufficient and failure techniques for
   WCAG 2.2, retrieved on 13 December 2026. The technique identifiers cited
   in notes were checked against the W3C techniques index on the same day.
   ACT rule identifiers were checked against the ACT rules pages.
3. Where the outcome depended on browser behaviour, that behaviour was checked
   in Playwright's Chromium, Firefox and WebKit builds. These are engine
   observations, not assistive-technology observations.
4. Each mapping was given one of the outcomes below, and the note was
   rewritten to give the reason.

### How statuses are used

| Status | Used when |
| :--- | :--- |
| `claimed` | The project's existing claim, kept because the review agrees with it. Only the original exercise issues use it. |
| `candidate` | A possible failure the review agrees with, pending independent review. |
| `informational` | Related, not failed. W3C guidance or the facts of the page show the criterion is met or does not apply. |
| `disputed` | There is a reasoned case on both sides. The note gives both. |
| `best-practice` | Unchanged; one existing Level AAA mapping. |
| `confirmed` | Not used. It needs an independent review. |

### How classifications follow

A record's classification should agree with its mappings:

- If no failing mapping (`claimed`, `candidate` or `confirmed`) remains and
  the mapping is `disputed`, the record is classed `disputed`.
- If none remains and the mapping is `informational`, the record is classed
  `usability-concern`.
- If only a Level AAA failing mapping remains, the record is classed
  `best-practice`, as other AAA-only barriers already are.

### Where the original issues' review lives

The 19 original issues are generated from
[original-goose-issues.json](original-goose-issues.json), which preserves what
the original exercise and its first migration claimed. That inventory is not
edited. The review results are kept beside it in the curated annotations,
`data/defect-annotations.json`, as `wcagReview` (status and note per
criterion) and, where needed, `classification`. The generator applies them.
A criterion in `wcagReview` that the inventory does not list is added as a new
mapping.

## Results

| Status | Before | After |
| :--- | ---: | ---: |
| `candidate` | 119 | 115 |
| `informational` | 23 | 35 |
| `claimed` | 19 | 12 |
| `disputed` | 0 | 4 |
| `best-practice` | 1 | 1 |
| Total | 162 | 167 |

### Mapping status changes

| Record | Criterion | Before | After | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `start-two-h1` | 1.3.1 | claimed | informational | The original exercise says this is not a WCAG failure. HTML allows more than one `h1`, and 1.3.1 does not limit top-level headings. |
| `start-dom-visual-order` | 2.4.3 | claimed | informational | Understanding 2.4.3 lets focus order differ from reading order if the page can still be understood and operated. The three links are independent. |
| `start-ambiguous-link` | 2.4.4 | claimed | informational | The preceding heading "Information about Geese" gives the context (technique H80). The original exercise says it is not an AA failure. |
| `goose-type-placeholder` | 3.3.2 | claimed | informational | The field has a visible label and no required format. The placeholder is an example, not a needed instruction. |
| `geese-missing-legend` | 4.1.2 | claimed | disputed | Each radio button has a name, role and state. Whether the group is itself a component that 4.1.2 requires to be named is arguable. 1.3.1 stays claimed. |
| `geese-tabindex` | 2.1.1 | claimed | disputed | Enter on a radio button submits the form in Chromium, Firefox and WebKit, so the function is keyboard operable. People may not know that, which is why the claim is disputed rather than withdrawn. |
| `check-heading-order` | 1.3.1 | claimed | disputed | Technique G141 says headings "should" be nested, and its test checks only that each section has a heading. axe-core classes the check as best practice. Many audits still report it under 1.3.1. |
| `end-text-same-colour-as-background` | 1.4.3 | candidate | informational | Understanding 1.4.3 excludes text that "is designed to be invisible or hard to discern to all viewers". |
| `goose-type-link-colour-only` | 1.4.1 | candidate | informational | The revised G183 accepts a 3:1 lightness difference from the surrounding text with no underline or hover cue, and F73 agrees. The link has about 3.8:1. |
| `fan-club-confirm-error-removed-on-focus` | 3.3.1 | candidate | informational | The error summary keeps the message and links to the field, so the error is still identified and described in text. |
| `pond-menu-not-bypassable` | 2.4.1 | candidate | disputed | The skip link does not pass the menu, but the `h1` after it is a sufficient bypass under H69 for people who can move by heading. Keyboard users without heading navigation cannot. |
| `journey-conditional-question-unannounced` | 4.1.3 | candidate | informational | Understanding 4.1.3 gives newly added questions as an example of content that is not a status message. |
| `spa-route-change-not-announced` | 4.1.3 | candidate | informational | The view's new content is not a status message, and there is no visible status text to expose. 4.1.3 does not require new messages to be created. |
| `error-not-associated-with-field` | 3.3.1 | candidate | informational | Understanding 3.3.1 says a programmatic link between field and error is not required by 3.3.1 and falls under 1.3.1. |
| `hint-hidden-from-accessibility-tree` | 3.3.2 | candidate | informational | The instruction is visible, so 3.3.2 is met. Hiding it from assistive technology is a 1.3.1 problem. |
| `responsive-table-column-headers-hidden` | 1.4.10 | candidate | informational | The comparison control also hides the header row visually below 640 pixels, so any visual loss is not what separates them. The difference is programmatic. |

### Added mappings

| Record | Criterion | Status | Reason |
| :--- | :--- | :--- | :--- |
| `start-ambiguous-link` | 2.4.9 (AAA) | candidate | "More" alone does not give the purpose. Failure technique F84. |
| `resources-ambiguous-more-link` | 2.4.9 (AAA) | candidate | "More" alone does not give the purpose. Failure technique F84. |
| `pond-fact-pop-up-interrupts` | 3.2.5 (AAA) | candidate | Moving focus to the pop-up is a change of context the user did not ask for, and it cannot be turned off. |
| `error-not-associated-with-field` | 1.3.1 | candidate | The relationship between the message and the field is only visual. |
| `hint-hidden-from-accessibility-tree` | 1.3.1 | candidate | Visible instruction text is removed from the accessibility tree. |

### Classification changes

| Record | Before | After |
| :--- | :--- | :--- |
| `check-heading-order` | wcag-failure | disputed |
| `geese-tabindex` | wcag-failure | disputed |
| `check-hidden-change-text` | best-practice | candidate-wcag-failure |
| `resources-ambiguous-more-link` | usability-concern | candidate-wcag-failure |
| `end-text-same-colour-as-background` | candidate-wcag-failure | usability-concern |
| `goose-type-link-colour-only` | candidate-wcag-failure | usability-concern |
| `fan-club-confirm-error-removed-on-focus` | candidate-wcag-failure | usability-concern |
| `pond-menu-not-bypassable` | candidate-wcag-failure | best-practice |
| `journey-conditional-question-unannounced` | candidate-wcag-failure | usability-concern |
| `spa-route-change-not-announced` | candidate-wcag-failure | usability-concern |

Two records move the other way. `resources-ambiguous-more-link` keeps its
2.4.4 candidate: the sentence that names the destination is in a separate
paragraph, outside the programmatically determined link context, and the
heading before it names a different resource. Its classification as a
usability concern understated that.

`check-hidden-change-text` already had a claimed 2.4.4 mapping, but the
record was classed as best practice. The accessible names
"Change biscuits" and "Change cake" name the wrong item, so the review treats
it as a likely failure. Its row heading is programmatically related, so a
reviewer could argue that the purpose can still be worked out.

### Notes rewritten without a status change

- Every kept mapping on the 19 original issues now has its own reason. The
  generated note used to say "Documented as a failure in the original
  exercise", even for issues the exercise says are not failures.
- Notes now cite the W3C failure technique where one matches, for example
  F30, F65, F78, F84, F88, F96, F104 and F110.
- Lab and Kestrel mappings that had no note now have one.
- `fan-club-answers-cleared-after-error` (3.3.7) now cites the Understanding
  example of a form that keeps submitted values after an error.
- `pond-shake-to-scatter` (2.5.4) now says that responding to motion cannot be
  turned off, which fails the criterion whatever the S shortcut counts as.
- `video-captions-missing` (1.2.2) now says what would withdraw it.

## What stays the same

- The defects, pages, fingerprints, identifiers and schemas.
- [original-goose-issues.json](original-goose-issues.json) and the original
  answer text on the answer sheet.
- Every mapping not listed above, apart from its note.
- Every `independentReview` dimension, which stays `not-run`.

## Coverage on the answer sheet

The answer sheet counts a goose barrier as failing a criterion when its
mapping is `claimed`, `candidate` or `confirmed`. Before the review, 83 of the
87 criteria had one. After it, 80 do. These three now have only disputed or
related barriers:

- **2.4.1 Bypass Blocks:** `pond-menu-not-bypassable` is disputed.
- **2.4.3 Focus Order:** `start-dom-visual-order` is related, not failed.
- **3.3.2 Labels or Instructions:** `goose-type-placeholder` and
  `sign-in-membership-number-unexplained` are related, not failed.

The coverage list now shows disputed and related barriers under each
criterion as well as failing ones. (The sixth batch later added a barrier
that fails each of the three: see the outcome under
[Proposed follow-up](#proposed-follow-up).) The four specimen-only criteria (1.2.4,
1.2.9, 2.3.1 and 2.3.2) are unchanged.

## Open questions for an independent reviewer

1. **Captions for the film (1.2.2).** Whether the YouTube player offers
   reviewed captions for the official upload has not been checked. If it does,
   `video-captions-missing` should be withdrawn or reworded.
2. **Audio description (1.2.3, 1.2.5, 1.2.7).** Whether the narration already
   describes the important visual content has not been reviewed by watching
   the film.
3. **Bypass blocks (2.4.1).** Is a heading after a repeated block enough when
   the skip link lands before it?
4. **Radio group name (4.1.2).** Is a group of radio buttons a user interface
   component whose name 4.1.2 requires?
5. **Implicit submission (2.1.1).** Does a function that can only be reached
   by pressing Enter in another control meet 2.1.1?
6. **Skipped heading levels (1.3.1).** Should `check-heading-order` count as a
   failure?
7. **Change links (2.4.4).** Does a wrong visually hidden name fail 2.4.4 when
   the row heading is related?
8. **Multiple ways (2.4.5).** Is one link from the facts page the only way to
   the film page within the set of pages?
9. **Busy state (4.1.3).** `busy-state-not-cleared` depends on assistive
   technology honouring `aria-busy`, which has not been observed.
10. **Responsive table control.** Both the defect and its comparison control
    hide the header row visually below 640 pixels. Whether the control loses
    information at 320 CSS pixels has not been reviewed. The control is
    unchanged.

## Proposed follow-up

These need maintainer approval because they change the benchmark:

- Make `pond-menu-not-bypassable` a clear 2.4.1 failure. For example, move the
  menu after the `h1` so that no heading, landmark or skip link passes it.
- Add barriers that clearly fail 2.4.3 (for example a positive `tabindex`,
  failure technique F44) and 3.3.2 (a field whose required format is stated
  nowhere).

**Outcome (2026-12-21).** The maintainer approved new barriers. The
[sixth batch](EASTER-EGGS.md#sixth-batch-bypass-blocks-focus-order-and-labels)
added `club-menu-not-bypassable` (2.4.1), `walk-button-focused-first` (2.4.3,
F44) and `walk-phone-boxes-unlabelled` (3.3.2, F82), so 83 of the 87 criteria
have a failing barrier again. `pond-menu-not-bypassable` was not changed and
stays disputed, so that the two menus can be compared. A field with an unstated
format was not used for 3.3.2: Understanding 3.3.2 says instructions "may"
specify the format, so that barrier would be disputable too. The new mappings are candidates. They
were not part of this review.

## Limitations

- The reviewer is not independent of the mappings.
- No assistive technology was used.
- Understanding documents and techniques are informative, not normative. Where
  a note relies on them, it says so.
- A review of the mappings is not a review of the defects. Whether each
  barrier is realistic and reproducible is covered by the preservation tests.
