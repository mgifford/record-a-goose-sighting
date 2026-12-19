# Information architecture and shared site shell

This document describes the research playground's public structure. It complements the existing defect-registry and testing-boundary documentation; it does not replace it.

## Purpose

The playground should feel like a coherent fictional public service while remaining a research environment. A visitor should be able to move between services, journeys, the laboratory, learning material, results and reference data without guessing where a page belongs.

The homepage introduces the playground. It does not pretend to be an operational government wildlife service.

## Primary sections

| Section | Route | Purpose |
| :--- | :--- | :--- |
| Home | `/` | Orientation, safety notice, entry points and the preserved exercise. |
| Explore | `/explore/` | Fictional wildlife services, species information, statistics, map, observations and discoverable experiments. |
| User journeys | `/journeys/` | Registered objectives, task instructions, expected states, reset strategies and the research reference. |
| Laboratory | `/lab/` | Existing ACT fixtures, framework variants, preference experiments and comparison controls. |
| Learn | `/learn/` | Testing limitations, manual methods, assistive technology, AI-assisted evaluation and training. |
| Test results | `/results/` | The evaluation boundary, capability mapping, methodology and scenario coverage. |
| Reference | `/reference/` | Identifiers, registries, manifests, dataset provenance and methodology. |
| Search | `/search/` | Two-scope static search and identifier lookup. |
| Settings | `/settings/` | Explicit appearance preference and platform-preference guidance. |

Routes were added around the existing exercise. No established exercise, laboratory, service, defect or control URL was renamed or removed. The Goose exercise remains at `/steps/...`; the laboratory remains at `/lab/`; the defect and control catalogues remain at `/defects/` and `/controls/`.

## Shared navigation

`data/site/navigation.json` is the authoritative navigation definition for **every non-isolated page**. `buildSharedHeaderHtml()` in `scripts/lib/site.mjs` generates one header from that definition. Nunjucks pages render it through `layout_site.html` or `layout_unbranded.html`; pages built by Vite, the framework services, Kestrel and the generated catalogues receive the same header from `scripts/shared-navigation.mjs` after the laboratory merge. Navigation is a plain list of links inside a `<nav aria-label="Primary">`; no ARIA `menu` or `menubar` roles are used.

The generated header is applied to 107 non-isolated pages. The 23 isolated fixtures declared in `data/site/page-classifications.json` are the only pages without it. Pages that already have a service header use the shared header as a labelled `Site header` region so that they do not gain a second banner landmark.

`includes` entries in the navigation configuration map related routes to a section for `aria-current="page"` without adding duplicate navigation items. For example, the Goose exercise is under User journeys, the services are under Explore, and the defect and control catalogues are under Reference.

`tests/site-shell.spec.js` enforces the coverage at build time: every non-isolated page must contain exactly one Primary nav with the same link labels in the same order, and no isolated fixture may contain one. The test also checks that the shared header does not overflow at 320 CSS pixels.

The footer contains research guidance and links to the known defects, controls, fixture catalogue and dataset. A service-wide disclaimer identifies the site as fictional and as a research environment.

## Shell anatomy

Pages using the full site-shell layout (`app/views/layout_site.html`) provide a skip link, the shared site header, breadcrumbs where useful, a main landmark and the research footer. They load `site.css` with the full shell styling.

Exercise and other unbranded pages use `app/views/layout_unbranded.html`. It shares the generated header and loads `shared-navigation.css` for the header only; it does not load `site.css`. Standalone service, laboratory and catalogue pages receive the same header and stylesheet at build time. The shared-navigation stylesheet intentionally contains no rules that restyle page content, so it cannot repair an intentional experimental barrier.

The shell does not load GOV.UK Frontend CSS. The original exercise keeps its own unbranded stylesheet and its original markup.

## Page classifications

Every published route belongs to one of three classes. The explicit manifest is `data/site/page-classifications.json`, published at `/manifests/page-classifications.json`.

| Classification | Behaviour | Examples |
| :--- | :--- | :--- |
| Infrastructure | Accessible navigation, documentation, search, settings and research interfaces. WCAG 2.2 AA target. | Home, Explore, Journeys, Learn, Results, Reference, Search, Settings, wildlife statistics. |
| Mixed environment | An accessible shared shell containing declared experimental barriers. | Goose exercise, Kestrel booking, framework variants, visualisation experiments. |
| Isolated fixture | A controlled test environment where shared markup could change test applicability. | ACT fixtures, correlation fixtures, frame fixtures, shadow-root fixtures. |

Isolated fixtures may deliberately omit navigation, headings or other surrounding markup. The exemption is declared in the manifest under `routes[].exemptions`; it is not inferred from a page being hard to test.

## Search

Search is a build-time JSON index, not an external service. It has two explicit scopes:

1. **Explore the website** — pages, services, journeys, species and regions.
2. **Search research references and known answers** — defect and control identifiers, fingerprint display IDs, scenarios, fixtures, ACT rules and journey/step identifiers.

The default scope does not expose defect answers. The static site index in a `<details>` element remains usable without JavaScript.

## Visual identity

The principal design reference is the GOV.UK Design System: [Styles](https://design-system.service.gov.uk/styles/), [Components](https://design-system.service.gov.uk/components/), [Patterns](https://design-system.service.gov.uk/patterns/), [Accessibility](https://design-system.service.gov.uk/accessibility/) and [Get started](https://design-system.service.gov.uk/get-started/). The design system's own accessibility guidance notes that using GOV.UK styles, components and patterns does not by itself make a service accessible; additional research, design, development and testing are still required.

The shell uses strong typography, underlined links, generous spacing, restrained colour, a wildlife-inspired green palette and a prominent focus indicator. It does not use government logos, crowns or restricted brand assets. The coded components are implemented locally with native HTML and CSS; no Crown copyright asset is copied into the site.

Design tokens live in `app/assets/sass/site.scss`. Contrast pairs are documented at the top of that file and were checked for body text, secondary text, links, visited links, action text, borders, error text and focus. Dark appearance is not treated as high contrast; forced colours uses system colours.

## Static deployment

The build normalises `SITE_BASE` and emits root-relative URLs through `siteUrl()`. The published site is verified under `/record-a-goose-sighting/`. No server runtime, external search service, map tile server or analytics request is required.

## Related documents

- [JOURNEYS.md](JOURNEYS.md)
- [SCENARIOS.md](SCENARIOS.md)
- [VISUALISATION.md](VISUALISATION.md)
- [WILDLIFE-DATASET.md](WILDLIFE-DATASET.md)
- [ADDING-AN-EXPERIMENT.md](ADDING-AN-EXPERIMENT.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
