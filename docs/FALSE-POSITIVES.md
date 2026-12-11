# False positives, false negatives and false assurance

An accessibility finding is a claim about a page, a requirement and a user. It can be wrong in
more than one direction. This page defines the terms used in this repository and records the
current evidence.

## Definitions

| Term | Meaning in this repository |
| :--- | :--- |
| **Conforming control** | A pattern that is expected to meet the relevant requirement in its actual context. It is recorded in the control registry. It is not a false positive by itself. |
| **False positive** | An evaluator reports a failure against a specified requirement, and that claim is incorrect for the target and context. |
| **False negative** | A genuine accessibility failure exists, but the evaluator does not report it. |
| **False assurance** | A clean result, score or checklist is treated as proof of accessibility when the method did not establish it. |
| **Advisory** | A finding presented as a recommendation or concern, not as a WCAG failure. An advisory is not automatically a false positive. |
| **Needs review** | A finding or pattern that cannot be classified without more evidence. |
| **Not reported** | The evaluator produced no finding. This is not the same as an explicit pass. |
| **Not executed** | The evaluation did not run, or a required state was not created. This is not a pass. |
| **Unsupported** | The engine or method cannot evaluate the target. This is not a pass. |

A conforming pattern becomes a false positive only when someone makes an incorrect failure claim
about it. The existence of an unusual pattern, a best-practice concern, a usability issue or an
AAA improvement is not enough.

## Current status

As of 2026-12-11:

- Curated conforming controls: **6**.
- Derived ACT conforming examples: **16** (`passed` and `inapplicable`).
- Comparison controls derived from defect records: **36**.
- Recorded evaluator observations: **0**.
- Confirmed false positives: **0**.
- Confirmed false negatives: **0**.
- Independently reviewed controls: **0**.

This is an absence of recorded evidence, not a claim that engines are correct or incorrect. A
useful next step is for Open Scans or an independent reviewer to run the controls and record what
each engine reports.

## Why a conforming control is not a false positive

The registry distinguishes:

1. **The implementation** — the page, component, state and locator.
2. **The requirement** — the WCAG criterion, level and context.
3. **The expected outcome** — passed, inapplicable, context-dependent or unresolved.
4. **The observed outcome** — what an evaluator actually reported.
5. **The reviewed conclusion** — confirmed failure, confirmed false positive, confirmed false
   negative, valid advisory, appropriate non-reporting, incorrect fixture expectation, incorrect
   mapping, scanner integration problem, documented reporting-policy difference or unresolved.

Only step 5 can confirm a false positive. An empty `observations` array means step 4 has not
happened. It does not mean the control passed every engine.

## What a finding may represent

An engine finding may legitimately be:

- a genuine WCAG failure;
- an ACT rule failure that does not, by itself, establish WCAG conformance;
- a best-practice recommendation;
- a usability concern;
- an advisory that needs human review;
- an AAA improvement opportunity;
- a requirement outside the conformance level being evaluated;
- a context-dependent result;
- an engine limitation or an implementation defect in the scanner;
- a reporting-policy difference.

Do not convert any of these into a false positive without checking the evaluator's actual claim.

## Why incorrect findings matter

False positives are not harmless noise. They cause:

- **Developer investigation time.** Every incorrect finding must be reproduced, understood and
  dismissed, which competes with real remediation work.
- **Unnecessary remediation.** Teams may change working code to satisfy a tool, sometimes
  removing useful behaviour or introducing a new barrier.
- **Accessibility regressions caused by incorrect fixes.** A “fix” for a false positive can break
  keyboard behaviour, names, focus or responsive layouts.
- **Alert fatigue.** When reports contain many low-value or incorrect findings, people stop
  reading them, including the genuine failures.
- **Reduced confidence in automated testing.** A team may abandon a useful tool because its
  output was not trustworthy, rather than learning how to interpret it.
- **Distorted metrics.** Finding counts and scores can improve while the user experience does not.
- **Incorrect AI-generated remediation.** A model asked to fix an incorrect finding can produce a
  confident but harmful change.
- **Reduced attention to genuine barriers.** Time spent on false positives is time not spent on
  barriers that affect people.

False negatives and false assurance cause the opposite failure: a clean result is treated as
proof, so genuine barriers are never investigated. A tool that reports fewer findings may be
demonstrating better precision, a narrower scope or a conservative reporting policy; it may also
be missing real failures. The number of findings alone cannot distinguish these possibilities.

Useful external discussions:

- [Government Digital Service: false positives in tools testing](https://accessibility.education.gov.uk/tools-testing/false-positives)
- [Deque: why false claims and false positives ruin digital accessibility programs](https://www.deque.com/blog/why-false-claims-and-false-positives-ruin-digital-accessibility-programs/)
- [Pivotal Accessibility: the hidden cost of false positives](https://www.pivotalaccessibility.com/2025/01/the-hidden-cost-of-false-positives-in-accessibility-testing/)
- [216digital: a guide to web accessibility evaluation tools](https://216digital.com/a-guide-to-web-accessibility-evaluation-tools/)

## Goodhart's Law and public test collections

When a measure becomes a target, it stops being a good measure. A public fixture collection can
be overfitted: a tool may perform well on familiar examples without improving on unfamiliar
websites. Hiding examples inside a public site does not solve training-data contamination or
overfitting. It only makes the exercise harder to review.

This repository therefore:

- treats the examples as educational material, not a leaderboard;
- publishes expected outcomes separately from the target pages;
- keeps the answer key public;
- does not rank engines or compute a composite score;
- keeps observations in Open Scans rather than turning this repository into a scan archive;
- distinguishes a passing ACT example, a conforming control and a confirmed false positive.

The objective is better understanding and better collaboration, not more findings.

## Review workflow for a suspected false positive

1. Record the evaluator, version, rule id, browser, environment, target, state and exact message.
2. Reproduce the finding from a clean context and keep the evidence.
3. Check the requirement's applicability, exceptions and conformance level.
4. Check whether the finding is presented as a violation, an advisory or an uncertain result.
5. Check whether the target is genuinely conforming in this context, not merely unusual.
6. If the evaluator's claim is incorrect, record a `confirmed-false-positive` observation with a
   reviewer, date, rationale and retest evidence.
7. If the claim is correct, record a genuine failure or correct the control.
8. If the claim depends on context or standards interpretation, leave it `unresolved`.
9. Do not contact an external maintainer, open an upstream issue or imply a partnership without
   maintainer approval.

## Related documents

- [CONTROLS.md](CONTROLS.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md)
- [LEARNINGS.md](LEARNINGS.md)
