# External accessibility resources

The [`/resources/`](https://mgifford.github.io/record-a-goose-sighting/resources/) page is an
independent catalogue of accessibility learning resources. It is not a list of endorsements,
partnerships or claims that any resource is complete.

The authoritative source is [`data/resources.json`](../data/resources.json). The build renders
the page from that file; do not maintain a second list in HTML.

## Why the page exists

Record a Goose Sighting is one of many educational projects. The page points visitors towards
other collections, exercises, tool audits and formal rules so that this benchmark does not
pretend to be the whole accessibility curriculum.

The page deliberately does **not** introduce a before-and-after teaching model. Some linked
projects use before-and-after examples; that is their approach, not this repository's. This
project preserves its single-exercise, investigate-before-the-answer-key model.

## Source fields

| Field | Meaning |
| :--- | :--- |
| `id` | Stable kebab-case identifier. Never reuse an old id for a different resource. |
| `title` | Public title, usually the resource's own title. |
| `url` | Public URL. Must be an absolute `http` or `https` URL. |
| `attribution` | Public author, organization or project alias. Do not add personal details that are not already public. |
| `description` | Short, factual description based on the verified page. |
| `category` | One of the category ids in `data/resources.json`. |
| `license` / `licenseUrl` | Licence only when it was verified. `null` means no licence was confirmed, not that reuse is permitted. |
| `sourceCode` | Public source repository, when one was found. |
| `beforeAfter` | Whether the resource provides before-and-after examples as its main method. |
| `machineReadableExpectations` | Whether the resource publishes machine-readable rules or expectations. |
| `verifiedOn` | ISO date on which the URL and description were checked. |
| `availability` | `verified`, `unverified` or `unavailable`. |
| `notes` | Caveats, including a failed retrieval or a corrected URL. An `unverified` or `unavailable` entry must have a note. |

The build validates these fields and fails on an unknown category, duplicate id, malformed URL,
missing note for an unverified entry, or a licence URL without a licence.

## Verification log

Checked on 2026-12-11. A `200` response confirms that the page was reachable at that moment; it
does not confirm every claim inside it.

| Resource | Status | Notes |
| :--- | :--- | :--- |
| Selfthinker's Gist | verified | Community list; no explicit reuse licence stated. |
| Deque University demo sites | verified | Catalogue page; individual demos are hosted separately. |
| W3C Before and After Demonstration | verified | WCAG 2.0 demonstration with annotations and reports. |
| Accessible University | verified | CC BY-NC-SA 4.0; before/after/info pages and document samples. |
| OpenAssessIt Accessible University | verified | CC BY-NC-SA 4.0; updated instance with videos. |
| Original MoJ Record a Goose Sighting | verified | MIT; the upstream project. |
| Norwich Cat Zoo | **unverified** | The brief's URL and the alternate URL in Selfthinker's Gist both failed TLS verification. Availability is unconfirmed, not confirmed removed. |
| Atomic Accessibility inaccessible page | verified | No reuse licence stated; all rights reserved. |
| Atomic Accessibility accessible page | verified | No reuse licence stated; all rights reserved. |
| Matuzo, perfect Lighthouse scores | verified at the current article URL | The URL supplied in the brief (`/blog/2021/4-100-perfect-scores-in-lighthouse/`) returned 404. The entry uses the author's current article URL and records the correction. |
| Acme Widgets | verified | Good and bad page sets; no licence stated. |
| a11y-control-test | verified | CC0-1.0. |
| GDS Accessibility Tool Audit | verified | OGL v3.0; results are historical (2018). |
| GDS Accessibility Personas | verified | OGL v3.0; simulation caveats are part of the resource. |
| W3C ACT Rules | verified | W3C Document License. |
| ACT Rules Community Group | verified | No explicit document licence confirmed on the landing page. |
| WCAG 2.2 | verified | W3C Recommendation, 12 December 2024. |
| Fake University | verified | Silktide demonstration; no reuse licence stated. |
| Animal Shelter demo | verified | Source repository available; no licence exposed through the GitHub API. |
| Record a Ghost Sighting | verified | MIT; a related exercise. |
| Portail des immatriculations | verified | MIT; French-language government training site. |
| gov.pizza | verified | Defra interview exercise; no reuse licence stated. |
| Open Scans | verified | AGPL-3.0. |
| ACCESSIBILITY.md | verified | MIT; experimental documentation format. |
| Accessibility Skills | verified | AGPL-3.0; exploratory evaluation results. |

## External examples assessed

The table records what was considered, not what was copied. No third-party code, text,
illustration or asset is reproduced in this repository.

| Resource | Pattern | Relevant requirements | ACT alignment | Existing coverage | Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Selfthinker Gist | Community collection | Multiple | N/A | New resources page | Link prominently. Do not copy the list. |
| W3C Before and After | Before/after remediation | Multiple | Some approved rules | Existing ACT fixtures and controls | Link only; do not introduce a before/after model. |
| Accessible University / OpenAssessIt | Broad exercise with before/after | Multiple | Some | Existing laboratory | Link only; do not import its exercise. |
| Atomic Accessibility pair | Mouse-only page and accessible counterpart | Keyboard, focus, forms | Some | Existing keyboard, focus and form defects | Link only; no paired demonstration added here. |
| Matuzo perfect Lighthouse article | Automated score versus real barriers | Multiple | N/A | `blind-spots` page | Link and explain the score limitation. |
| GDS Tool Audit | Tool-by-tool results | Multiple | N/A | `DETECTION-MATRIX.md` | Link as historical evidence; no ranking. |
| GDS Personas | User perspectives and simulation | Multiple | N/A | `AT-TESTING.md` | Link; keep the simulation caveat. |
| Acme Widgets / a11y-control-test | Good and bad component pages | Multiple | Some | Existing comparison controls | Link; do not duplicate their controls. |
| Animal Shelter | Missing alternatives and links | 1.1.1, 2.4.4 | Some proposed | Existing image and link defects | Link; do not import its page. |
| Fake University | Broad content and document barriers | Multiple | Some | Existing content defects | Link; do not copy its content. |
| Record a Ghost Sighting | Related exercise | Multiple | Some | The goose exercise | Link as a related, independently authored exercise. |
| Portail des immatriculations | French-language training site | Multiple, language | Some | Language defect | Link; do not copy assets. |
| gov.pizza | Interview exercise | Multiple | Some | Existing exercise | Link; do not copy its page. |

## Licensing and reuse

- The repository's MIT licence does not apply to linked third-party material.
- A missing licence is not permission. Link to the resource; do not copy its code, text or assets.
- CC BY-NC-SA material is non-commercial and share-alike. Do not import it into this MIT
  repository without a separate compatibility review.
- Preserve public attribution. Do not imply endorsement, partnership or review by the linked
  project.

## Adding a resource

1. Verify the URL and read enough of the page to write a factual description.
2. Check the licence and source-code availability. Leave them `null` if not verified.
3. Add the record to `data/resources.json` with a stable id, category and verification date.
4. Run `npm run build` and inspect `/resources/`.
5. Run `npx playwright test tests/resources.spec.js` and `npm run quality:links`.
6. If the resource provides something genuinely missing, add a separate entry to the assessment
   table and consider a project-authored pattern. Do not copy the resource.

## Related documents

- [CONTROLS.md](CONTROLS.md)
- [FALSE-POSITIVES.md](FALSE-POSITIVES.md)
- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [OPEN-SCANS-INTEGRATION.md](OPEN-SCANS-INTEGRATION.md)
