# Preference-specific defects

Preference defects exist only in a state the page creates or the environment supplies. A
default-state scan sees the accessible default and reports a clean page, while the barrier
appears after a theme is chosen, after the text preset is applied, or after the operating
system changes.

This guide covers the seven defects added for preference and theme testing. It is a
reproduction and assistive-technology guide, not a conformance claim. The canonical fields
for each defect are in [`data/known-defects.json`](../data/known-defects.json) and the
generated answer key in [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md).

## Pages and states

| Page | What it is | States that matter |
| :--- | :--- | :--- |
| `/lab/preferences/display-settings/` | Light-DOM display settings with theme and text size | No stored choice; Dark; Extra large |
| `/lab/preferences/web-component/` | The same idea as a Web Component with an open shadow root | System; Dark; system scheme changed while open |
| `/lab/preferences/motion/` | Motion setting and an auto-advancing sightings carousel | System reduce; site Reduce; ten seconds of observation |

Three of the seven have targets inside the open shadow root of `display-preferences`. That is deliberate:
engines differ in whether they enter a shadow root, and the preference controls are a
realistic place for a component boundary to hide a problem.

## The seven defects

| Identifier | Page | Trigger | Expected behaviour | What this fixture does | Classification | WCAG |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `theme-ignores-system-colour-scheme` | Display settings | Dark operating-system scheme, no stored setting | Follow the system when the site setting is System or default | Always starts Light; no System option | Best practice | — |
| `dark-theme-link-contrast-fails` | Display settings | Select Dark | 4.5:1 link text in every theme | Saved-settings link stays light-theme blue and measures 2.84:1 | Candidate failure | 1.4.3 |
| `text-size-preset-truncates-theme-label` | Display settings | Select Extra large | Enlarged text wraps or the container grows | Labels clip to one line in a fixed 288-pixel box | Candidate failure | 1.4.4 |
| `preference-control-name-contradicts-label` | Web Component | Default state, inside the shadow root | Accessible name contains "Reset display preferences" | `aria-label="Accessibility settings"` replaces the visible label | Candidate failure | 2.5.3 |
| `dark-theme-hint-contrast-in-shadow-root` | Web Component | Select Dark inside the component | 4.5:1 in every component theme | Hint keeps light-theme grey and measures 2.48:1 | Candidate failure | 1.4.3 |
| `system-scheme-resolved-once-in-shadow-root` | Web Component | System selected, then the system scheme changes | System keeps following the operating system | Component resolves the media query once at construction | Usability concern | — |
| `reduced-motion-carousel-keeps-advancing` | Motion settings | System reduce or site Reduce | Pause, stop or hide auto-updating content | Carousel advances every three seconds; only decoration stops | Candidate failure | 2.2.2 |

The 2.2.2 mapping is a candidate, not a confirmed failure: the content meets the duration
and automatic-start conditions, but a reviewer must confirm that no exception applies.
`2.3.3` is recorded as best practice because it is Level AAA.

## What automation reports

Recorded on 2026-12-09 with axe-core 4.14.1 in Chromium via Playwright 1.65.1, using the
tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `best-practice`. These are engine
observations, not a statement about every tool. The project scans added `wcag22a` and
`wcag22aa` on 2026-12-13, and the preference specs gave the same results with them.

| Defect | Default state | After the triggering state | Why |
| :--- | :--- | :--- | :--- |
| `theme-ignores-system-colour-scheme` | Not detected | Not detected | The rendered light theme passes; the mismatch is with the environment |
| `dark-theme-link-contrast-fails` | Clean | `color-contrast` on `#storage-help` | The failing pair only exists after Dark is selected |
| `text-size-preset-truncates-theme-label` | Not detected | Not detected | No rule compares `scrollWidth` with `clientWidth` |
| `preference-control-name-contradicts-label` | `label-content-name-mismatch` | — | axe-core enters the open shadow root; engines that do not will miss it |
| `dark-theme-hint-contrast-in-shadow-root` | Clean | `color-contrast` inside the shadow root | Needs shadow traversal **and** the theme interaction |
| `system-scheme-resolved-once-in-shadow-root` | Not detected | Not detected | Both presentations stay readable; no rule compares them |
| `reduced-motion-carousel-keeps-advancing` | Not detected | Not detected | The defect exists in time, not in the loaded DOM |

Two observations matter for engine comparisons:

1. A clean default scan is expected for six of the seven. That is not a false negative:
   the barrier has not been created yet.
2. `preference-control-name-contradicts-label` is detected in the default state, but only
   because axe-core traverses open shadow roots. Record the engine and version when you
   compare, and report "not evaluated" rather than "passed" when a target is inside a
   shadow root the engine cannot see.

Emulated media is not operating-system testing. A Playwright colour-scheme change is
evidence of the page's response, not of a person's experience with Windows high contrast,
macOS appearance or Firefox `ui.systemUsesDarkTheme`.

## Shadow DOM coverage

The repository already had Web Component examples before these preference pages. The paca
journey at `/paca/` is a native custom element with an open, closed or nested shadow root,
selected with the `?shadow=` parameter, and three ACT fixtures target it. This tranche adds
`display-preferences`, an open-shadow component that carries three of the seven defects: a
name mismatch, a dark-theme contrast failure and a stale system resolution.

What the three shadow cases show:

- the registry declares `shadowPath` on every shadow target, so a locator resolves inside
  the root rather than silently matching the host;
- axe-core 4.14.1 detected `preference-control-name-contradicts-label` through the open
  root, which is why a clean result from another engine must be reported as "not
  evaluated" when shadow DOM is unsupported, not as "passed";
- the closed shadow root in `/paca/?shadow=closed` remains exploratory. No pass outcome is
  claimed for it, and the registry records the limitation rather than a resolved target.

## Assistive-technology observations

No procedure below has been run. Record the platform, browser and assistive-technology
version, the announcement or command result, and whether the task could be completed.
Do not describe a computed style as a screen-reader announcement.

| Defect | Procedure focus | What to listen for or attempt |
| :--- | :--- | :--- |
| `theme-ignores-system-colour-scheme` | VoiceOver, macOS Safari, dark OS | The page is announced normally while the visual presentation stays light. The mismatch is visual; AT does not report the site theme. |
| `dark-theme-link-contrast-fails` | VoiceOver, dark theme | The link name is announced. Contrast is not announced, so record the visual measurement separately. |
| `text-size-preset-truncates-theme-label` | VoiceOver, Extra large | The full label is announced even though the visible text is clipped. That difference is the finding. |
| `preference-control-name-contradicts-label` | Voice Control; NVDA | Say "Click Reset display preferences", then "Click Accessibility settings". Record which command works. NVDA should announce "Accessibility settings, button". |
| `dark-theme-hint-contrast-in-shadow-root` | VoiceOver, Dark | The hint is announced in full. The barrier is visual contrast only. |
| `system-scheme-resolved-once-in-shadow-root` | VoiceOver, system scheme change | Content is unchanged; the mixed theme is visual and is not announced. |
| `reduced-motion-carousel-keeps-advancing` | NVDA, reduced motion active | Start reading the sightings region; wait for the rotation. Record whether the reading position is affected and whether a pause control is reachable. |

## Reproduction scripts

### Display settings

1. Open `/lab/preferences/display-settings/`.
2. Set the operating system to dark mode, clear site storage and reload. The page is light
   and `html[data-theme="light"]`. There is no System option.
3. Select Dark. Measure "About saved settings" against the settings panel: 2.84:1.
4. Select Extra large. The theme labels end in an ellipsis; compare the visible text with
   the DOM text. At Default the same labels fit.

### Web Component preferences

1. Open `/lab/preferences/web-component/`.
2. In DevTools, confirm that `#site-preferences` has an open shadow root containing the
   reset button and the saved hint.
3. The reset button's visible text is "Reset display preferences"; its accessible name is
   "Accessibility settings". Try both as speech commands.
4. Select Dark inside the component. Measure the saved hint against the panel: 2.48:1.
5. Select System with the operating system light, then change the system appearance to
   dark. The page turns dark; the component panel stays white and the host keeps
   `data-resolved-theme="light"`.

### Motion settings

1. Open `/lab/preferences/motion/`.
2. Select Reduce motion. The spinner stops; the slide transition is removed.
3. Watch the Latest sightings region for at least ten seconds. The sighting still changes
   every three seconds.
4. Repeat with the operating-system reduced-motion preference active and no site setting.
   The rotation continues.
5. Confirm that no button named Pause or Stop exists.

## Relationship to the other guides

- [MANUAL-LAB-SCRIPTS.md](MANUAL-LAB-SCRIPTS.md) section 9 is the short reproduction
  script for the laboratory.
- [AT-TESTING.md](AT-TESTING.md) defines how an observation is recorded.
- [DEFECT-COVERAGE.md](DEFECT-COVERAGE.md) is the generated matrix of WCAG criteria,
  capabilities, detection methods and assistive-technology status.
- [USER_PERSONALIZATION_ACCESSIBILITY_BEST_PRACTICES](https://mgifford.github.io/ACCESSIBILITY.md/examples/USER_PERSONALIZATION_ACCESSIBILITY_BEST_PRACTICES.html)
  is the guidance these fixtures test against. Following a preference is best practice;
  contrast in a theme the page offers is a WCAG requirement.
