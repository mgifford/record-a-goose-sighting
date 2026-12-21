# Facilitator guide

This guide is for people running the **Record a goose sighting** exercise in a
workshop, classroom or team session. It is not needed by learners. Do not hand
it out before the exercise: it discusses the answers.

## What the exercise is for

The service is deliberately inaccessible. Learners review six pages, find as
many problems as they can, and then compare their findings with the answer key.
The point is not to produce a clean automated score. It is to practise
reviewing a service the way a person would use it.

The exercise contains 19 described issues.
discrepancy is explained in [original-goose-baseline.md](original-goose-baseline.md).
Do not present it as 19 without explaining that the list enumerates 18.

## Formats

| Format | Time | Structure |
| :--- | ---: | :--- |
| Solo practice | 20 min | 15 min review, 5 min self-check against the answers |
| Team workshop | 60 min | Intro, 20 min review, 20 min debrief, 10 min automation gap, wrap |
| Deep dive | 90 min | Team workshop plus a screen-reader walkthrough and ACT lab discussion |

### 60-minute plan

| Time | Activity | Notes |
| ---: | :--- | :--- |
| 0–5 | Frame the exercise | It is fictional; defects are intentional; no blame |
| 5–10 | Tools and constraints | Keyboard, browser, Accessibility Insights; ask people to try keyboard-only first |
| 10–30 | Review in pairs | One drives, one records; swap after 10 minutes |
| 30–50 | Debrief by page | Use the prompts below; collect findings before revealing answers |
| 50–58 | Automation gap | Show [/blind-spots/](https://mgifford.github.io/record-a-goose-sighting/blind-spots/) and the 4/14 split |
| 58–60 | Wrap | One thing to change in their next review |

Do not let the group open the answers during the review. The worksheet is at
`/steps/worksheet/`; the answer key is at `/steps/answers/`.

## Before the session

- Open the service at <https://mgifford.github.io/record-a-goose-sighting/> in
  a current browser.
- Have Accessibility Insights for Web installed
  (<https://accessibilityinsights.io/docs/web/overview/>), but do not
  require it.
- If screen reader testing is part of the session, test the route with the
  screen reader and browser pair you will demonstrate. Announcements vary.
- Give learners the worksheet ahead of time if they need to prepare.
- Make clear that the exercise is not a simulation of a disabled person's
  experience; it is a review of a deliberately broken service.

## Debrief prompts by page

### Start page

- How many first-level headings are there? Does that matter to a user?
- Tab through the related links. Does the focus order match what you see?
- Can you see where focus is?
- What does the "More" link tell you out of context?
- What happens when you open the RSPB link?

### Do you like geese?

- What is announced when the page loads?
- How is the radio group named?
- Can you reach Continue with the keyboard?
- Is the hint readable against the background?

### What type of goose did you see?

- What is the page called in the tab or title bar?
- Tab once. Where did focus go, and can you see it?
- Type something. Where did the instruction go?

### When did you see the goose?

- This page is intentionally clean. Why is it useful to include a page with no
  deliberate issues?
- What would you check here anyway?
- Compare it with the goose walk booking page, a bonus page that asks for a
  date with a calendar and a fixed format. What happens when you type the date
  your own way?

### Check your answers

- Read the Change links out of context. What do they change?
- What is the heading outline?

### Confirmation

- What is the image announcing?
- Can you pause the animation?
- Read the paragraph: do the spaces between words look even?

## Optional: the Easter-egg hunt

Fast finishers can hunt for the Easter eggs: extra barriers scattered across
five of the six pages and six bonus pages reached from the confirmation page
(Canada goose facts, a Hinterland film, a goose pond, a fan club membership
form, a fan club sign-in page and a goose walk booking page), plus eight "good eggs" that look similar but
are built correctly. Together with the original issues they touch every WCAG
2.2 success criterion, and the answer key ends with a list of all 87 criteria
(including 4.1.1) and the barriers that fail, may fail or relate to each one.
For 2.4.1 there are two menus to compare, which makes a good debrief
question. The goose menu on the pond, film and sign-in pages comes before the
heading, so people who move by heading can pass it, and its mapping is
disputed. The fan club menu on the fan club, sign-in and goose walk pages comes
after the heading, and nothing gets past it. Is a heading enough? Is the
[mapping review](WCAG-MAPPING-REVIEW.md) right? The worksheet has
hunting questions, and the answer key lists every egg after the original
issues. The full list is in [EASTER-EGGS.md](EASTER-EGGS.md).

The Canada goose facts page has pictures of animals that move sideways as the
page scrolls. A warning comes first, but tell participants before they open it,
and invite anyone who is affected by motion to skip it. The answer key describes
everything on the page, so nobody needs to look at the motion to discuss it.

The fan club form clears every answer 2 minutes after it opens, without a
warning. That is one of the eggs. Tell participants before they start, so it is
a finding rather than a frustration. Its other eggs only appear when you type,
paste, use the arrow keys or submit with mistakes.

The film page plays ten seconds of honking when it opens, or at the first key
press if the browser blocks sound, and has no control to stop it. That is one
of the eggs. Warn participants, and suggest that screen reader users turn their
speech volume up or open the page last. The film itself loads from YouTube only
when someone presses play, and in Chromium-based browsers and Firefox the play
button only works from the keyboard: press Enter or Space on it. That is
another egg. In Playwright's WebKit build a mouse click still worked, so
Safari users may not see it.

The goose pond honks, shows a pop-up 20 seconds after it opens and then every
45 seconds, and has a "goose chase" that traps keyboard focus. To leave the
chase, press H three times, or reload the page. Tell participants the way out
once they have found the trap. Nothing on the site flashes: the fireworks on
the pond page are a description only.

The sign-in page signs people out after a minute without activity, with a
warning 20 seconds before. Any membership number and password work.

Debrief prompts:

- Which underlined or blue text was not a link? Which links did not look like
  links?
- Did the pointer change the same way everywhere you hovered?
- Which pictures stood in for a word? What did each one say to a screen reader?
- Which sentences were really images? What happened when you zoomed in or
  changed the text spacing?
- What did the automated check report? axe-core reports five of the eggs as
  violations, and lists two more as needing review.
- Which WCAG 2.2 success criteria could not be failed safely or honestly on a
  static site? How would you test them on a real service?
- Which barriers did you meet with a mouse but not with the keyboard, or the
  other way round?
- Did you find the paragraph you cannot see?
- Which page was declared in the wrong language? Which words were marked as
  the wrong language?
- Did anyone read the page source? What did the description, the structured
  data and the Markdown versions say, and was it true?
- On the fan club form, which errors were described in words? Which ones
  disappeared, or were only red? What happened to your other answers?
- Could you paste? Could you use the arrow keys on the membership options?
- Which barriers are not WCAG failures? Who do they still affect?

## Common traps

- **"The tool passed it."** Automated checks catch 4 of the 19 described
  issues. Show the detection matrix: a clean report is not a clean page.
- **"I tabbed through and it worked."** Reaching a control is not the same as
  seeing where focus is, or knowing what it does.
- **"The screen reader read it, so it is fine."** A screen reader will read a
  poor link or a meaningless title accurately. Judge the output, not whether
  sound came out.
- **Treating every finding as a WCAG failure.** The inventory records whether
  each issue is a failure, a best practice, or a manual concern. Do not
  overclaim.
- **Testing only at desktop width.** Reflow at 320 CSS pixels (roughly 400% at
  1280) exposes different problems.
- **Colour contrast in isolation.** Check focus indicators and forced-colours
  mode too.

## Handling disagreement

Ask the group to record:

1. the page and element;
2. what they did;
3. what happened;
4. who it affects and how;
5. whether it is a WCAG failure, a best practice, or a judgement call.

If two people disagree, keep both observations. The exercise is a starting
point for review practice, not a certification.

## Accessibility of the session itself

- Share materials in advance in an accessible format.
- Caption live sessions; describe what you are doing when demonstrating.
- Offer keyboard-only and screen-reader routes rather than requiring one.
- Allow extra time; do not cold-call people to describe "what they see".
- Avoid disability simulations as the main teaching method. Reviewing barriers
  is the point; simulating a disability is not required and can mislead.
- Provide the worksheet in plain text if the HTML form is difficult to use.

## After the session

Send learners:

- the [worksheet](https://mgifford.github.io/record-a-goose-sighting/steps/worksheet/)
- the [answers](https://mgifford.github.io/record-a-goose-sighting/steps/answers/)
- the [detection matrix](https://mgifford.github.io/record-a-goose-sighting/blind-spots/)
- the [manual test scripts](MANUAL-TEST-SCRIPTS.md)
- the [laboratory](https://mgifford.github.io/record-a-goose-sighting/lab/) if
  they want isolated ACT cases and the framework variants

Suggest one follow-up: review a real service they own using the same five
questions from the disagreement section above.
