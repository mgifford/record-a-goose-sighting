# Defect backlog

A persistent record of what this benchmark covers, what it does not, and what should be
built next. It is deliberately longer than the implementation: the repository is a
benchmark, not a checklist to complete.

Status values: **existing** (covered before this change), **added** (first tranche,
2026-11-26), **partial**, **not started**. The Easter-egg tranche (2026-12-12 and 2026-12-13, four
batches) is described in [EASTER-EGGS.md](EASTER-EGGS.md).

## Coverage at a glance

| Measure | Value |
| :--- | ---: |
| Declared defects | 160 |
| Preserved original defects | 19 |
| ACT fixture defects | 21 |
| New comparison and journey defects | 35 |
| Easter-egg defects on the goose exercise pages | 85 (11 in the second batch, 9 in the third, 46 in the fourth) |
| Defects with a comparison control | 44 |
| Interaction-dependent defects | 40 |
| Independently reviewed defects | 0 |
| Recorded AT procedures (all unexecuted) | 79 |
| Engine observations recorded on new defects | 122 (axe-core 4.14.1) |
| WCAG 2.2 success criteria with a failing barrier, including 4.1.1 | 83 of 87; 4 represented by specimens only. The [mapping review](WCAG-MAPPING-REVIEW.md) left 80, and the [sixth batch](EASTER-EGGS.md#sixth-batch-bypass-blocks-focus-order-and-labels) added clear failures of 2.4.1, 2.4.3 and 3.3.2 |

## Families

| Family | Status | What exists | Main gap | Next tranche |
| :--- | :--- | :--- | :--- | :--- |
| A. Accessible names and descriptions | partial | ACT name fixtures; misleading label; control; Easter eggs: icon-font link named only by a Private Use Area glyph, ligature keyword in a link name | No wrong `aria-labelledby` target, name order, stale name after interaction, verbose name, localised name | 8 defects with paired controls across buttons, links and fields |
| B. Keyboard interaction | partial | Original tabindex, focusable hidden content; pointer-only switch; Easter eggs on the goose pond: a game that traps Tab, H and S shortcuts that cannot be turned off, swipe-, touch- and drag-only controls, a pointer-only drawing | No positive tabindex, roving tabindex or trap inside a modal | Trap in a modal; roving-tabindex tabs |
| C. Focus management | partial | Focus lost after removal; error summary not focused; original focus-order and focus-style defects; Easter eggs: radio buttons that move focus to the next field on change; a fixed banner that covers focused controls; a thin focus outline; a search field that throws focus away; a recurring pop-up that takes focus | No nested dialog or focus after Back | Nested dialogs; focus after Back |
| D. Screen reader reading and navigation | partial | Original heading and legend defects; visual-only heading; hidden hint; Easter eggs: a level 2 heading made of a blank-looking Unicode character that hides a skipped level; a repeated menu with no landmark; visually reversed steps; a long section with no headings | No `aria-owns`, virtualised list or CSS-generated content | Landmark noise, virtualised observations list, CSS-generated content |
| E. Dynamic content and status messages | partial | Silent save; uncleared busy state; existing reveal fixture; Easter eggs: an assertive character count rewritten on every keystroke; a silent "saved" message; a status region used correctly as a good egg | No competing regions or stale status | Two competing live regions; status removed before review; stale count |
| F. Forms and error recovery | partial | Four new error defects; original field-level defects; Easter eggs on the fan club form: wrong autocomplete purpose, an error with no suggestion, paste blocked in a confirmation field, an error removed on focus, a colour-only error, answers cleared after a failed submission, and an error summary and inline error built correctly as good eggs; on the sign-in page: password paste blocked, a picture challenge, an unexplained membership number, an irreversible cancellation, a note lost after a time-out | No conditional question in the goose journey or multi-step data loss | Multi-step form that loses data; conditional field not announced |
| G. Complex ARIA widgets | partial | Combobox with a stale active descendant; tabs with incorrect roving tabindex and no arrow keys; disclosure; switch; ACT role fixtures | No listbox, menu, tree, grid, date picker, slider or toggle button | Grid with a wrong row count; date picker; menu with broken focus return |
| H. Images, graphics and alternative text | partial | Original missing alt, file-name alt; ACT image fixtures; Easter eggs: SVG and PNG flags that replace a word, with matching, descriptive, empty and missing alternatives; decorative images with and without `alt=""`; images of text; hidden inline SVG; a 781-character alternative; an informative diagram correctly given `alt=""` because the paragraph above describes it (context-dependent control) | No charts, maps or icon-only buttons | Chart with a data-table alternative; SVG with misleading title; icon-only button |
| I. Tables and structured data | partial | Unmarked column headers; stale `aria-sort`; stale grid row count after expanding | No grouped headers, virtualised grid or layout-table case | Colspan/rowspan association; virtualised grid with recycled rows; layout table exposed as data |
| J. Responsive accessibility and reflow | partial | Stacked table loses column headers at 320px; text-spacing page; manual scripts; Easter eggs: a second viewport tag that blocks pinch zoom; notices that need sideways scrolling at 320px; a game shown only in landscape; a fixed banner over focused controls | No clipped dialog or 200% zoom measurement | Clipped dialog at 320px; content lost at 200% |
| K. Text spacing and typography | existing | Fixed-height containers and text-spacing page; justified text; Easter eggs: Unicode mathematical script letters, raster and SVG images of text, text the same colour as its background; a tip clipped under the 1.4.12 spacing overrides | No truncated control or contrast under custom spacing | Clipped label at letter-spacing; truncated control; contrast under custom spacing |
| L. Forced colours, themes and preferences | partial | Forced-colours focus comparison; reduced-motion page; seven preference defects with dark-theme contrast pairs, a text preset and shadow-root controls | No `prefers-contrast` or `prefers-reduced-transparency` case; no `forced-color-adjust: none` misuse | A theme that repairs contrast only after the control is used; `prefers-contrast: custom` mishandled |
| M. Motion, animation and time | partial | Uncontrollable GIF; reduced-motion comparison; auto-advancing carousel that ignores both the system preference and the site setting; Easter eggs: scroll-linked parallax, after a warning, that ignores reduced motion; a form that times out after two minutes without warning; recurring pop-ups; a sign-in that warns 20 seconds before signing out and loses unsaved text; a flashing-fireworks specimen with no flashing code | No pause control that works or disappearing notification | A working pause control; toast removed too quickly |
| N. Audio, video and multimedia | partial | Easter eggs on the film page: an embedded film with no captions, transcript, audio description or sign language (loaded only on request); speech over loud music with no transcript; a honk chorus that starts by itself with no way to stop it; a live-media specimen | No mis-timed or inaccurate captions, and no media player of our own | Short local clip with mis-timed captions; a player whose controls have no names |
| O. Language and internationalisation | partial | French passage without `lang`; Easter eggs: an English page declared `fr-CA`, a French passage marked `es` | No untranslated accessible name or bidi example | Untranslated accessible name; RTL reading order |
| P. Cognitive accessibility and comprehension | partial | Original content defects; usability-concern classification; Easter eggs: unexpanded and wrongly expanded abbreviation, underlined text that is not a link, links styled as text, inconsistent pointer cursors; undefined unusual words, a 48-word sentence, an ambiguous heteronym, three "Read more" links, a renamed help link, help moved to the bottom of one page, a reordered menu | No memory burden or confirmation ambiguity | A process that relies on remembering an earlier answer |
| Q. Voice control and alternative input | partial | Pointer-only switch; label-in-name mismatch; Easter eggs: link text with Cyrillic look-alike letters; swipe-only cards, an action on pointer down, shake to scatter, touch-only feeding, drag-only gosling, 16-pixel zoom buttons, a visible label that differs from the accessible name, a play button that jumps away from the pointer | No overlay numbers or multipoint gesture | Multipoint gesture; overlay-number observations from named voice-control products |
| R. JavaScript lifecycle and dynamic state | partial | React/Vue async name; node replacement; client-side route change with a stale title and no announcement | No hydration mismatch, duplicate ids or lost listeners | Hydration that drops a name; duplicate ids from a repeated component; Back-state mismatch |
| S. Web Components, shadow DOM and iframes | existing | Open, closed, nested shadow roots; single, nested and multiple frames | No cross-root `aria-labelledby`, focus delegation or slotted semantics | Named slot that loses its label; focus restore across frame boundaries |
| T. Multi-page journeys | partial | Three-step Wildlife observation service: hidden step indicator, unannounced conditional question, lost state on Back, colour-only session availability | No journey that becomes inaccessible only after a specific choice; no correction loop; no progress indicator semantics beyond the step text | A conditional keyboard trap, a correction workflow that cannot be completed, and data loss across a multi-step form |
| U. Community resources, controls and false positives | added | `/resources/` catalogue; three non-ACT defects; fourteen curated controls, eight of them Easter-egg "good eggs" (two context-dependent); derived ACT passed/inapplicable examples; comparison controls; no confirmed false positives | No independently reviewed false positive; no observation history | Review the controls, run them in Open Scans, and record confirmed false positives with evidence |
| V. Metadata and machine-readable alternates | partial | Easter eggs: a meta description written for another page; Markdown alternates that contradict the page or are out of date; structured data that denies a motion hazard and claims AAA conformance; an accurate Markdown alternate as a comparison | No observation of what an AI assistant or search engine actually does with them | Record dated observations from named AI assistants, with their versions, without treating any one as authoritative |

## Deliberate non-goals for now

- Hazardous flashing content. Use static or documented non-rendered specimens only.
- Large media files, or third-party embeds that load before someone asks for them. The film
  page embeds YouTube only when its play button is pressed.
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
