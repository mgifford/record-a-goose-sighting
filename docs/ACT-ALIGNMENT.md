# ACT alignment for the resources and control patterns

W3C ACT Rules remain a central research objective. This page records how the new patterns relate
to ACT, and where no approved rule is available. A mapping is not evidence that an engine
implements the rule, and two engine rules are not equivalent merely because they cite the same
WCAG criterion.

## New patterns

| Pattern | WCAG | ACT status | Decision |
| :--- | :--- | :--- | :--- |
| Misleading alternative on the community illustration | 1.1.1 | An approved rule for descriptive image names is not available in the project's pinned set. “Image accessible name is descriptive” is a proposed ACT rule. | Record the defect and preserve the alternative. Do not claim an ACT outcome. |
| Context-dependent “More” link | 2.4.4 | No approved ACT rule for link purpose in context is in the pinned set. | Record as a context-dependent candidate. Do not claim an ACT outcome. |
| Colour-only session availability | 1.4.1 | No approved ACT rule for `Use of Color`. | Record the visual condition and manual procedure. Do not claim an ACT outcome. |
| Inactive receipt contrast exception | 1.4.3 | The requirement has a contrast rule, but the inactive-control exception is contextual. | Record the control as an exception; do not treat a low-contrast inactive control as a failure. |
| Filter named through `aria-labelledby` | 1.3.1, 4.1.2 | The approved ACT rule `e086e5` covers a form field with a non-empty accessible name. | Record the mapping in the control and test the computed name. Do not claim an engine observation. |
| Inline resource link and target size | 2.5.8 | No approved ACT rule in the pinned set. | Record the inline exception and measure the rendered context. |
| Native disclosure | 4.1.2 | No approved ACT rule for the native disclosure state. | Record the control and test keyboard operation. |

The repository's ACT fixture manifest still contains the existing approved cases, including
`97a4e1`, `674b10`, `23a2a8`, `c487ae` and `e086e5`. Passing and inapplicable cases are derived
into the control catalogue; they are not re-entered by hand.

## What to record

For every new pattern that claims a rule relationship:

- the rule id and the version or revision used;
- the applicability conditions;
- the expectation;
- the expected outcome (`passed`, `failed`, `inapplicable`);
- the mapping provenance;
- whether the case can be represented by an approved ACT rule at all;
- whether it needs manual or contextual assessment.

If no approved rule exists, keep the case manual or exploratory. Do not create an ACT outcome for
a rule that is not approved, and do not modify an upstream example to obtain agreement with an
engine.

## Existing controls derived from ACT

`data/known-controls.json` includes every `passed` and `inapplicable` case from
`services/lab/fixtures.json`. The derivation is automatic; the fixture manifest remains
authoritative. The control catalogue marks these as “derived ACT conforming examples”, not as
independently reviewed outcomes.

## Engine mappings

A mapping from an engine rule to an ACT rule is a claim about that engine's implementation. This
repository does not verify engine implementations, and it does not rank engines. Open Scans owns
multi-engine execution and cross-engine comparison.

## Related documents

- [ACT-MANIFEST-GUIDE.md](ACT-MANIFEST-GUIDE.md)
- [CONTROLS.md](CONTROLS.md)
- [FALSE-POSITIVES.md](FALSE-POSITIVES.md)
- [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md)
- [W3C ACT Rules](https://www.w3.org/WAI/standards-guidelines/act/rules/)
