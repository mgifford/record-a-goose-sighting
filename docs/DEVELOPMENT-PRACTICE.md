# Documentation-driven, evidence-verified development

This repository is a benchmark, not a conventional application. Its value
depends on intentional accessibility defects staying reproducible while the
surrounding application remains usable. This page defines the development
workflow that protects both.

Status: proposed for adoption by the pull request that introduces it. Approval
requirements are listed below; an architectural decision that changes a
published contract also needs an ADR.

## Principles

1. **Intentional defects are data.** They are declared in authoritative source
   records and preserved by tests. They are not ordinary bugs to be fixed.
2. **Describe the intended behaviour before writing the code.** For material
   changes, the documentation diff comes first and states observable behaviour,
   constraints, and acceptance criteria.
3. **Evidence is reproducible.** A claim should name the target, environment,
   procedure, observed result, expected result, and limitations.
4. **Make the smallest coherent change.** Reuse the existing build, registry,
   Playwright, axe-core, and GitHub Pages infrastructure.
5. **Local authority wins.** Project requirements that protect the benchmark
   take precedence over generic shared guidance.
6. **Do not claim more than was verified.** Untested, unreachable, or
   unexecuted cases are described as such.

## The workflow

| Step | Action | Artefact or evidence |
| :--- | :--- | :--- |
| 1 | Identify the problem or improvement. | Issue, pull request note, or a short problem statement. |
| 2 | Inspect the existing implementation. | Files, tests, and data actually read, not remembered metrics. |
| 3 | Classify the affected functionality. | One of the change categories below. |
| 4 | Propose the authoritative documentation change. | Documentation diff describing intended behaviour. |
| 5 | Obtain approval for material decisions. | Maintainer approval in the pull request. |
| 6 | Define measurable acceptance criteria. | A checklist a reviewer can evaluate. |
| 7 | Identify affected tests and evidence requirements. | Commands, specs, fixtures, and manual procedures. |
| 8 | Implement the smallest coherent change. | Focused code, configuration, or content. |
| 9 | Verify the resulting behaviour. | Command output, test report, scan result, or manual note. |
| 10 | Compare implementation with approved documentation. | A short statement of differences and limitations. |
| 11 | Record transferable learning. | A new entry in [LEARNINGS.md](LEARNINGS.md), if generalizable. |
| 12 | Prepare for human review. | Pull request description with evidence and review requests. |

## Change categories

| Category | Examples | Documentation | Approval | Verification |
| :--- | :--- | :--- | :--- | :--- |
| **Documentation-only** | Typo, navigation wording, clearer test procedure, updated external reference. | The change itself. | Normal review. | Spelling, Markdown, links, and synchronization checks for the changed files. Do not run the full browser suite unless rendered behaviour or a critical integration is affected. |
| **Ordinary application** | Catalogue filtering, unintended navigation problem, non-defective interface improvement, supporting UI. | Intended behaviour and constraints before code. | Normal review. | Build, affected functional tests, target-scoped axe checks, and the relevant keyboard or interaction tests. |
| **Intentional defect** | New defective fixture, changed expected failure, changed ACT mapping, new reproduction procedure, removal of a declared defect. | Authoritative source record, evidence, and affected documentation. | **Explicit maintainer approval.** | Verify the intended condition is still reproducible, the comparison control still behaves correctly, and the surrounding UI has no unintended defect. Do not update expected results merely to make a test pass. |
| **Schema and interoperability** | Registry schema, CSV columns, fingerprint semantics, Open Scans manifest, published identifiers. | ADR plus compatibility analysis and migration notes. | **Explicit maintainer approval.** | Golden vectors, recomputation, schema validation, download-contract tests, and consumer compatibility review. |
| **Resource or control** | External resource entry, conforming control, context-dependent candidate, suspected false positive. | Source record and verification evidence. | Normal review; **maintainer approval for a confirmed false positive**. | Resource and control validation, target tests, link checks, and the relevant specification. Do not add it to the defect count. |

When a change spans categories, use the strictest applicable approval and
verification. If the scope cannot be determined, fall back to the conservative
path: build and run the relevant browser tests.

## Documentation before code

For a material change, prepare a documentation diff that states:

- who is affected and which benchmark contract is involved;
- what behaviour should be observable after the change;
- what must remain unchanged, especially intentional failures;
- the acceptance criteria and the evidence that will demonstrate them;
- known limitations and deferred work.

If a page intentionally violates an accessibility requirement, document the
exception with a precise scope: the target, the condition, the expected result,
and the test that preserves it. Do not use a blanket exception for an entire
page or application.

## Acceptance criteria and evidence

Acceptance criteria should be observable and testable. Examples:

- "The catalogue reports the filtered count in a polite live region."
- "The unnamed button at `#test-target` remains without an accessible name."
- "The comparison control has the same visible label as the defective target
  and a matching accessible name."
- "`npm run defects:check-sync` exits 0 and no generated file changes."

Record failures as well as passes. A test that did not run is not a pass, and a
scanner result is not a WCAG conformance claim.

Accessibility evidence should include the fields in
[ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md#evidence-requirements).
Assistive-technology observations must be performed and recorded by a person;
do not infer them from markup or automation.

## Implementation and verification

Use the existing commands in [QUALITY-TOOLING.md](QUALITY-TOOLING.md) and the
project scripts in `package.json`.

| Change | Required verification |
| :--- | :--- |
| Documentation-only | `npm run quality:check` (or `quality:check:changed`). Do not run the browser suite unless the change affects rendered behaviour. |
| Ordinary application | `npm run build`, the affected Playwright specs, and a target-scoped axe check of the changed page. |
| Intentional defect | `defects:validate`, `defects:generate`, `defects:check-sync`, the preservation and control specs, and `defects:verify -- --id <id>` when a locator changes. |
| Resource or control | `controls:validate`, `controls:check-sync`, the resource/control specs, and targeted Playwright checks. Do not edit the generated control registry by hand. |
| Schema, fingerprint, or published data | `defects:validate`, `defects:check-sync`, the fingerprint and download-contract tests, and the full `npm test` suite. Use `defects:verify` without `--id` for a full locator recomputation. |
| Maintenance or full regression | `npm test` (Chromium) or `npm run test:all` (Chromium, Firefox, WebKit), `defects:verify`, and `quality:links --fail-on-warn` when reviewing link warnings. |

A practical routine is:

```bash
npm run defects:check-sync          # defect data still agrees with its sources
npm run controls:check-sync         # control data still agrees with its sources
npm run quality:check               # spelling, Markdown, links, and quality tests
npx playwright test tests/<spec>.spec.js
```

Do not run the expensive suite for a documentation-only change that cannot
affect rendered behaviour. Do not skip preservation checks or fingerprint
verification merely to save time.

## Review and handoff

A reviewable change states:

- what changed, and what was deliberately omitted;
- which existing capabilities were reused;
- the exact commands run, with outcomes;
- accessibility implications, separated into intentional defects,
  surrounding-UI results, and unverified findings;
- remaining manual, assistive-technology, or maintainer reviews;
- the AI-assisted contribution disclosure described in
  [QUALITY-TOOLING.md](QUALITY-TOOLING.md#ai-assisted-contribution-disclosure).

## Local authority and exceptions

The following project rules take precedence over generic advice:

- Intentional failures must remain intact and reproducible.
- Fixtures may deliberately violate WCAG requirements within their declared
  target scope.
- Expected outcomes are hypotheses until reviewed; automation does not promote
  them to confirmed findings.
- Assistive-technology observations are never fabricated.
- Published schema versions, identifiers, aliases, and fingerprint contracts
  remain stable unless a versioned change is approved.
- Historical and imported UK material keeps its original wording.
- Generated artefacts are regenerated, not hand-edited.

## Shared-practice integration

This workflow is compatible with the shared practices being developed in AI
Home. AI Home currently has no tagged quality release and no reusable workflow.
The reviewed baseline commit and the deferred migration are recorded in
[QUALITY-TOOLING.md](QUALITY-TOOLING.md#ai-home-integration-status). This
repository builds and tests independently of AI Home.

## Related documents

- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [QUALITY-TOOLING.md](QUALITY-TOOLING.md)
- [ADR-0001](ADR-0001-unified-defect-registry.md) and
  [ADR-0002](ADR-0002-documentation-quality-tooling.md)
- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md) and
  [CONTRIBUTING-EXERCISE.md](CONTRIBUTING-EXERCISE.md)
- [FIXTURE-CONTRACT.md](FIXTURE-CONTRACT.md)
