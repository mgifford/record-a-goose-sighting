# Defect backlog

A persistent record of what this benchmark covers, what it does not, and what should be
built next. It is deliberately longer than the implementation: the repository is a
benchmark, not a checklist to complete.

Status values: **existing** (covered before this change), **added** (first tranche,
2026-11-26), **partial**, **not started**. The Easter-egg tranche (2026-12-12, three batches)
is described in [EASTER-EGGS.md](EASTER-EGGS.md).

## Coverage at a glance

| Measure | Value |
| :--- | ---: |
| Declared defects | 114 |
| Preserved original defects | 19 |
| ACT fixture defects | 21 |
| New comparison and journey defects | 35 |
| Easter-egg defects on the goose exercise pages | 39 (11 in the second batch, 9 in the third) |
| Defects with a comparison control | 44 |
| Interaction-dependent defects | 35 |
| Independently reviewed defects | 0 |
| Recorded AT procedures (all unexecuted) | 65 |
| Engine observations recorded on new defects | 76 (axe-core 4.14.1) |

## Families

| Family | Status | What exists | Main gap | Next tranche |
| :--- | :--- | :--- | :--- | :--- |
| A. Accessible names and descriptions | partial | ACT name fixtures; misleading label; control; Easter eggs: icon-font link named only by a Private Use Area glyph, ligature keyword in a link name | No wrong `aria-labelledby` target, name order, stale name after interaction, verbose name, localised name | 8 defects with paired controls across buttons, links and fields |
| B. Keyboard interaction | partial | Original tabindex, focusable hidden content; pointer-only switch | No keyboard trap, positive tabindex, roving tabindex, single-character shortcuts, drag alternative | Trap in a widget and a modal; roving-tabindex tabs; shortcut that cannot be remapped |
| C. Focus management | partial | Focus lost after removal; error summary not focused; original focus-order and focus-style defects; Easter egg: radio buttons that move focus to the next field on change | No dialog focus, focus restoration, nested dialog, sticky-header obscuring, focus after Back | Dialog open/close/restore trio, nested dialogs, sticky header overlap |
| D. Screen reader reading and navigation | partial | Original heading and legend defects; visual-only heading; hidden hint; Easter egg: a level 2 heading made of a blank-looking Unicode character that hides a skipped level | No incorrect landmark structure, `aria-owns`, virtualised list, conflicting reading order | Landmark noise, virtualised observations list, CSS-generated content |
| E. Dynamic content and status messages | partial | Silent save; uncleared busy state; existing reveal fixture; Easter egg: an assertive character count rewritten on every keystroke | No competing regions, stale status or auto-updating content | Two competing live regions; status removed before review; stale count |
| F. Forms and error recovery | partial | Four new error defects; original field-level defects; Easter eggs on the fan club form: wrong autocomplete purpose, an error with no suggestion, paste blocked in a confirmation field, an error removed on focus, a colour-only error, answers cleared after a failed submission, and an error summary and inline error built correctly as good eggs | No conditional question in the goose journey, multi-step data loss or password-manager block on a sign-in form | Multi-step form that loses data; conditional field not announced; sign-in form that blocks password managers |
| G. Complex ARIA widgets | partial | Combobox with a stale active descendant; tabs with incorrect roving tabindex and no arrow keys; disclosure; switch; ACT role fixtures | No listbox, menu, tree, grid, date picker, slider or toggle button | Grid with a wrong row count; date picker; menu with broken focus return |
| H. Images, graphics and alternative text | partial | Original missing alt, file-name alt; ACT image fixtures; Easter eggs: SVG and PNG flags that replace a word, with matching, descriptive, empty and missing alternatives; decorative images with and without `alt=""`; images of text; hidden inline SVG; a 781-character alternative; an informative diagram correctly given `alt=""` because the paragraph above describes it (context-dependent control) | No charts, maps or icon-only buttons | Chart with a data-table alternative; SVG with misleading title; icon-only button |
| I. Tables and structured data | partial | Unmarked column headers; stale `aria-sort`; stale grid row count after expanding | No grouped headers, virtualised grid or layout-table case | Colspan/rowspan association; virtualised grid with recycled rows; layout table exposed as data |
| J. Responsive accessibility and reflow | partial | Stacked table loses column headers at 320px; text-spacing page; manual scripts; Easter egg: a second viewport tag that blocks pinch zoom | No clipped dialog, sticky overlap or 200% zoom measurement | Clipped dialog at 320px; sticky footer overlap; content lost at 200% |
| K. Text spacing and typography | existing | Fixed-height containers and text-spacing page; justified text; Easter eggs: Unicode mathematical script letters, raster and SVG images of text, text the same colour as its background | No clipping measured under 1.4.12 overrides | Clipped label at letter-spacing; truncated control; contrast under custom spacing |
| L. Forced colours, themes and preferences | partial | Forced-colours focus comparison; reduced-motion page; seven preference defects with dark-theme contrast pairs, a text preset and shadow-root controls | No `prefers-contrast` or `prefers-reduced-transparency` case; no `forced-color-adjust: none` misuse | A theme that repairs contrast only after the control is used; `prefers-contrast: custom` mishandled |
| M. Motion, animation and time | partial | Uncontrollable GIF; reduced-motion comparison; auto-advancing carousel that ignores both the system preference and the site setting; Easter eggs: scroll-linked parallax, after a warning, that ignores reduced motion; a form that times out after two minutes without warning | No pause control that works or disappearing notification | A working pause control; a timeout warning that can be extended; toast removed too quickly |
| N. Audio, video and multimedia | not started | - | No captions, audio description or media controls | Short local clip with mis-timed captions; audio-only with no transcript |
| O. Language and internationalisation | partial | French passage without `lang`; Easter eggs: an English page declared `fr-CA`, a French passage marked `es` | No untranslated accessible name or bidi example | Untranslated accessible name; RTL reading order |
| P. Cognitive accessibility and comprehension | partial | Original content defects; usability-concern classification; Easter eggs: unexpanded and wrongly expanded abbreviation, underlined text that is not a link, links styled as text, inconsistent pointer cursors | No jargon, inconsistent terminology, memory burden or confirmation ambiguity | Three-step process with inconsistent labels; help text in the wrong place |
| Q. Voice control and alternative input | partial | Pointer-only switch; label-in-name mismatch; Easter egg: link text with Cyrillic look-alike letters | No overlay numbers, drag-only, small targets, gesture-only | Drag-and-drop without an alternative; 24×24 target; multipoint gesture |
| R. JavaScript lifecycle and dynamic state | partial | React/Vue async name; node replacement; client-side route change with a stale title and no announcement | No hydration mismatch, duplicate ids or lost listeners | Hydration that drops a name; duplicate ids from a repeated component; Back-state mismatch |
| S. Web Components, shadow DOM and iframes | existing | Open, closed, nested shadow roots; single, nested and multiple frames | No cross-root `aria-labelledby`, focus delegation or slotted semantics | Named slot that loses its label; focus restore across frame boundaries |
| T. Multi-page journeys | partial | Three-step Wildlife observation service: hidden step indicator, unannounced conditional question, lost state on Back, colour-only session availability | No journey that becomes inaccessible only after a specific choice; no correction loop; no progress indicator semantics beyond the step text | A conditional keyboard trap, a correction workflow that cannot be completed, and data loss across a multi-step form |
| U. Community resources, controls and false positives | added | `/resources/` catalogue; three non-ACT defects; twelve curated controls, six of them Easter-egg "good eggs" (one context-dependent); derived ACT passed/inapplicable examples; comparison controls; no confirmed false positives | No independently reviewed false positive; no observation history | Review the controls, run them in Open Scans, and record confirmed false positives with evidence |
| V. Metadata and machine-readable alternates | partial | Easter eggs: a meta description written for another page; Markdown alternates that contradict the page or are out of date; structured data that denies a motion hazard and claims AAA conformance; an accurate Markdown alternate as a comparison | No observation of what an AI assistant or search engine actually does with them | Record dated observations from named AI assistants, with their versions, without treating any one as authoritative |

## Deliberate non-goals for now

- Hazardous flashing content. Use static or documented non-rendered specimens only.
- Large media files or third-party embeds.
- A single accessibility score. Interaction-effort and detection data stay per-defect.
- Claiming WCAG conformance from fixture counts.

## Suggested order

1. **Review the first tranches.** Twenty new defects with paired controls are unreviewed. Independent
   review, then manual reproduction, is worth more than twenty more fixtures.
2. **Journeys (T).** The three-step booking service covers progress, a conditional
   question and lost state. Add a conditional keyboard trap and a correction loop, which
   remain the largest gap for realistic evaluation.
3. **Tables and widgets (I, G).** Header association, sort state, combobox and tabs are
   now covered; grids, menus, trees and date pickers are not.
4. **Responsive and preference defects (J, L).** Theme, text-size and shadow-root checks
   now record measured results separately from confirmed failures. Next: `prefers-contrast`,
   `prefers-reduced-transparency`, and a correctly controlled carousel to pair with the
   defect.
5. **Media and language (N, O).** Small, original assets; keep resource use low.

## How to claim a backlog item

Open an issue using the "New proposed defect" template, reference the family, and follow
[CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md). Update this table in the same pull
request when the status changes.
