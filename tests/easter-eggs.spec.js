/**
 * Preserves the Easter-egg tranche described in docs/EASTER-EGGS.md.
 *
 * Like tests/accessibility-regression.spec.js, these assertions are the
 * inverse of a conformance suite. Each Easter-egg test fails if the
 * intentional barrier is repaired, and each good-egg test fails if the
 * correctly implemented counterpart starts behaving like the barrier.
 *
 * Test titles are cited verbatim by the registry records in data/defects/ and
 * data/controls/. Rename a test only together with its record, then
 * regenerate the registry.
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { performInteractions } from '../scripts/lib/defects/verify.mjs'
import { contrastRatio, ROUTES } from './support/exercise.js'
import { WCAG_AAA_TAGS, WCAG_AND_BEST_PRACTICE_TAGS } from './support/axe-tags.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const SPEC_FILE = 'tests/easter-eggs.spec.js'
const SPEC_SOURCE = fs.readFileSync(path.join(ROOT, SPEC_FILE), 'utf8')
const AXE_PATH = path.join(ROOT, 'node_modules/axe-core/axe.min.js')
const AXE_TAGS = WCAG_AND_BEST_PRACTICE_TAGS
// An observation of an AAA rule is checked with the AAA tags; every other
// observation with the A, AA and best-practice tags.
const AAA_RULES = new Set(createRequire(import.meta.url)('axe-core').getRules()
  .filter((rule) => rule.tags.some((tag) => WCAG_AAA_TAGS.includes(tag)))
  .map((rule) => rule.ruleId))
const tagsFor = (observation) => AAA_RULES.has(observation.ruleId) ? WCAG_AAA_TAGS : AXE_TAGS

const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(ROOT, relative), 'utf8'))
const readAsset = (name) => fs.readFileSync(path.join(ROOT, 'app/assets/images', name), 'utf8')

const TRANCHE = 'easter-eggs@'
const inTranche = (record) => String(record.introducedIn || '').startsWith(TRANCHE)
const EGGS = readJson('data/known-defects.json').defects.filter(inTranche)
const GOOD_EGGS = readJson('data/known-controls.json').controls.filter(inTranche)

const START = 'steps/start/'
const GEESE_LIKED = 'steps/geese-liked/'
const GOOSE_TYPE = 'steps/goose-type/'
const DATE = 'steps/date-saw-goose/'
const CHECK = 'steps/check-your-answers/'
const END = 'steps/end/'
const FACTS = 'steps/goose-facts/'
const FAN_CLUB = 'steps/fan-club/'
const FILM = 'steps/goose-video/'
const POND = 'steps/goose-pond/'
const SIGN_IN = 'steps/sign-in/'
const WALK = 'steps/goose-walk/'

const LINK_COLOUR = 'rgb(29, 112, 184)'
const FOCUS_COLOUR = 'rgb(255, 221, 0)'

const computed = (locator, property, pseudo = null) =>
  locator.evaluate((element, [name, pseudoElement]) =>
    getComputedStyle(element, pseudoElement).getPropertyValue(name), [property, pseudo])

async function expectNotInteractive (locator) {
  const state = await locator.evaluate((element) => ({
    tag: element.tagName.toLowerCase(),
    insideControl: Boolean(element.closest('a[href], button, [role="link"], [role="button"]')),
    role: element.getAttribute('role'),
    tabindex: element.getAttribute('tabindex'),
    onclick: element.getAttribute('onclick'),
    focusable: (() => {
      element.focus()
      return document.activeElement === element
    })()
  }))

  expect(state.insideControl).toBe(false)
  expect(state.role).toBeNull()
  expect(state.tabindex).toBeNull()
  expect(state.onclick).toBeNull()
  expect(state.focusable).toBe(false)
  return state
}

async function runAxe (page, selector, tags = AXE_TAGS) {
  await page.evaluate(() => document.fonts.ready)
  await page.addScriptTag({ path: AXE_PATH })

  return page.evaluate(async ({ selector, tags }) => {
    const result = await window.axe.run(selector, { runOnly: { type: 'tag', values: tags } })
    const ids = (list) => list.map((rule) => rule.id).sort()
    return { violations: ids(result.violations), incomplete: ids(result.incomplete), passes: ids(result.passes) }
  }, { selector, tags })
}

// Fetches the Markdown alternate that a page links to from its head.
async function fetchMarkdownAlternate (page) {
  const link = page.locator('link[rel="alternate"][type="text/markdown"]')
  await expect(link).toHaveCount(1)
  const href = await link.getAttribute('href')
  const response = await page.request.get(new URL(href, page.url()).href)
  expect(response.status(), href).toBe(200)
  expect(response.headers()['content-type'], href).toMatch(/^text\/markdown/)
  return response.text()
}

// Reads the left edge of each moving layer in the facts page scene.
const sceneEdges = (page) => page.evaluate(() => ({
  fox: document.querySelector('.app-parade__fox').getBoundingClientRect().left,
  geese: document.querySelector('.app-parade__geese').getBoundingClientRect().left,
  hills: document.querySelector('.app-parade__hills').getBoundingClientRect().left
}))

// Scrolls, then waits two frames for the scroll handler to run.
async function scrollToY (page, y) {
  await page.evaluate((top) => window.scrollTo(0, top), y)
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

test.describe('Easter eggs on the start page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(START)
  })

  test('keeps the SVG flag named "Canada"', async ({ page }) => {
    const flag = page.locator('#common-species img')

    await expect(flag).toHaveAttribute('src', /images\/canada-flag\.svg$/)
    await expect(flag).toHaveAttribute('alt', 'Canada')
    await expect(flag).toHaveAccessibleName('Canada')
    await expect(page.locator('#common-species').getByRole('img', { name: 'Canada' })).toHaveCount(1)
  })

  test('keeps the decorative footprints silent with an empty alt', async ({ page }) => {
    const footprints = page.locator('#start-footprints')

    await expect(footprints).toHaveAttribute('src', /images\/goose-footprints\.svg$/)
    await expect(footprints).toHaveAttribute('alt', '')
    await expect(footprints).toHaveAccessibleName('')
    await expect(footprints).toHaveRole('presentation')
    await expect(footprints).toBeVisible()
  })

  test('keeps the sentence drawn as an image with a matching alternative', async ({ page }) => {
    const sentence = 'It takes about 3 minutes to record a sighting.'
    const image = page.locator('#time-to-complete')

    await expect(image).toHaveAttribute('src', /images\/start-time-note\.png$/)
    await expect(image).toHaveAttribute('alt', sentence)
    expect(await image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true)

    // The words exist only as pixels: there is no live-text copy to zoom,
    // restyle, select or translate.
    expect(await page.locator('body').innerText()).not.toContain('3 minutes')
  })

  test('keeps CDN unexpanded in the census note', async ({ page }) => {
    const note = page.locator('#goose-census')

    await expect(note).toContainText('CDN goose census')
    await expect(page.locator('abbr, [title*="Canad"]')).toHaveCount(0)

    const text = await page.locator('body').innerText()
    expect(text).not.toMatch(/Canadian|Content Delivery/)
  })

  test('keeps the census link styled exactly like its sentence', async ({ page }) => {
    const note = page.locator('#goose-census')
    const link = note.locator('a')

    await expect(link).toHaveAttribute('href', /Canada_goose/)

    const paragraphColour = await computed(note, 'color')
    expect(await computed(link, 'color')).toBe(paragraphColour)
    expect(await computed(link, 'text-decoration-line')).toBe('none')
    expect(await computed(link, 'font-weight')).toBe(await computed(note, 'font-weight'))

    await link.hover()
    expect(await computed(link, 'color')).toBe(paragraphColour)
    expect(await computed(link, 'text-decoration-line')).toBe('none')
  })

  test('keeps the start page markdown alternate in step with the page', async ({ page }) => {
    // Comparison control for the Markdown alternates on the check your
    // answers and facts pages: this one says what the page says.
    const markdown = await fetchMarkdownAlternate(page)
    const heading = (await page.locator('h1').first().innerText()).trim()

    expect(markdown.split('\n')[0]).toBe(`# ${heading}`)
    expect(markdown).toContain(await page.locator('#time-to-complete').getAttribute('alt'))
    expect(markdown).toContain('CDN goose census')
    for (const item of await page.locator('main ul.govuk-list--bullet li').allInnerTexts()) {
      expect(markdown, item).toContain(item.trim())
    }
  })
})

test.describe('Easter eggs on the geese page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(GEESE_LIKED)
  })

  test('keeps underlined link-coloured text that is not a link', async ({ page }) => {
    const text = page.locator('#why-we-ask')

    await expect(text).toHaveText('Why do we ask this?')
    expect(await computed(text, 'color')).toBe(LINK_COLOUR)
    expect(await computed(text, 'text-decoration-line')).toContain('underline')

    const state = await expectNotInteractive(text)
    expect(state.tag).toBe('span')
    expect(await text.getAttribute('href')).toBeNull()
    await expect(page.getByRole('link', { name: 'Why do we ask this?' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Why do we ask this?' })).toHaveCount(0)
  })

  test('keeps the inline flag hidden from the accessibility tree', async ({ page }) => {
    const fact = page.locator('#goose-fact')
    const flag = fact.locator('svg')

    await expect(flag).toHaveAttribute('aria-hidden', 'true')
    await expect(flag).toHaveAttribute('focusable', 'false')
    await expect(flag).toBeVisible()
    await expect(fact.getByRole('img')).toHaveCount(0)

    // The flag stands in for the word "Canada", which is missing from the text.
    expect(await fact.innerText()).not.toContain('Canada')
  })

  test('keeps the default arrow cursor on the V formation link', async ({ page, browserName }) => {
    const guide = page.locator('#goose-fact a')
    // WebKit reports `auto` for an ordinary link and picks the hand cursor when
    // the pointer is over it; Chromium and Firefox report `pointer`.
    const linkCursor = browserName === 'webkit' ? 'auto' : 'pointer'

    await expect(guide).toHaveText('Read about V formations')
    await guide.hover()
    expect(await computed(guide, 'cursor')).toBe('default')

    const otherCursors = await page.locator('a[href]').evaluateAll((links) =>
      links
        .filter((link) => !link.closest('#goose-fact') && link.getClientRects().length > 0)
        .map((link) => getComputedStyle(link).cursor)
    )
    expect(otherCursors.length).toBeGreaterThan(0)
    expect(new Set(otherCursors)).toEqual(new Set([linkCursor]))
  })

  test('keeps a non-empty alternative on the decorative footprints', async ({ page }) => {
    const footprints = page.locator('#liked-footprints')

    await expect(footprints).toHaveAttribute('src', /images\/goose-footprints\.svg$/)
    await expect(footprints).toHaveAttribute('alt', 'Decorative goose footprints divider image')
    await expect(footprints).toHaveAccessibleName('Decorative goose footprints divider image')
    await expect(footprints).toHaveRole('img')
  })

  test('keeps a meta description written for another page', async ({ page }) => {
    const description = page.locator('meta[name="description"]')

    await expect(description).toHaveCount(1)
    const content = await description.getAttribute('content')
    expect(content).toMatch(/day, month and year/)
    expect(content).not.toMatch(/like geese/i)
    await expect(page.locator('h1')).toHaveText('Do you like geese?')
  })

  test('keeps the formation diagram silent beside its description', async ({ page }) => {
    const diagram = page.locator('#liked-formation')

    await expect(diagram).toHaveAttribute('src', /images\/formation-diagram\.svg$/)
    await expect(diagram).toHaveAttribute('alt', '')
    await expect(diagram).toHaveRole('presentation')
    await expect(diagram).toBeVisible()

    // The paragraph immediately before the image says everything it shows.
    const previous = await diagram.evaluate((element) => element.previousElementSibling.id)
    expect(previous).toBe('formation-description')
    const description = await page.locator('#formation-description').innerText()
    expect(description).toContain('one goose flies at the front')
    expect(description).toContain('Three geese fly behind it on each side')
    expect(description).toContain('like the letter V')
    expect(description).toContain('towards the point of the V')
  })
})

test.describe('Easter eggs on the goose type page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(GOOSE_TYPE)
  })

  test('keeps the inline SVG flag named "Canada"', async ({ page }) => {
    const flag = page.locator('#most-reported svg')

    await expect(flag).toHaveAttribute('role', 'img')
    await expect(flag).toHaveAccessibleName('Canada')
    await expect(flag).not.toHaveAttribute('aria-hidden', /.*/)
    await expect(page.locator('#most-reported').getByRole('img', { name: 'Canada' })).toHaveCount(1)
  })

  test('keeps the PNG flag alternative describing the flag instead of the word', async ({ page }) => {
    const sentence = page.locator('#compare-goose')
    const flag = sentence.locator('img')

    await expect(flag).toHaveAttribute('src', /images\/canada-flag\.png$/)
    await expect(flag).toHaveAccessibleName('Red and white flag with a red maple leaf in the centre')
    expect(await sentence.innerText()).not.toContain('Canada')
  })

  test('keeps a link distinguished only by colour, including on hover', async ({ page }) => {
    const sentence = page.locator('#compare-goose')
    const link = sentence.locator('a')

    const textColour = await computed(sentence, 'color')
    const linkColour = await computed(link, 'color')
    expect(await computed(link, 'text-decoration-line')).toBe('none')

    // Enough contrast with the text for axe link-in-text-block to pass, but
    // nothing other than colour marks the link.
    const ratio = await contrastRatio(page, linkColour, textColour)
    expect(ratio).toBeGreaterThanOrEqual(3)
    expect(ratio).toBeLessThan(4.5)
    expect(await computed(link, 'font-weight')).toBe(await computed(sentence, 'font-weight'))
    expect(await computed(link, 'border-bottom-style')).toBe('none')

    await link.hover()
    expect(await computed(link, 'text-decoration-line')).toBe('none')
    expect(await computed(link, 'color')).not.toBe(linkColour)

    await link.focus()
    expect(await computed(link, 'background-color')).toBe(FOCUS_COLOUR)
  })

  test('keeps the ligature keyword in the link name', async ({ page }) => {
    const link = page.locator('#canada-goose-reading')
    const icon = link.locator('.goose-glyphs')

    await page.evaluate(async () => {
      await document.fonts.load('19px "Goose Glyphs"', 'maple_leaf')
      await document.fonts.ready
    })

    await expect(link).toHaveAccessibleName(/^maple_leaf\s+Read about Canada geese$/)
    await expect(icon).toHaveText('maple_leaf')
    expect(await computed(icon, 'font-family')).toContain('Goose Glyphs')

    // The ten letters render as a single icon about one em wide.
    const { width, fontSize } = await icon.evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      fontSize: parseFloat(getComputedStyle(element).fontSize)
    }))
    expect(width).toBeGreaterThan(0)
    expect(width).toBeLessThan(fontSize * 2)
  })

  test('keeps the French name marked as Spanish', async ({ page }) => {
    const name = page.locator('#french-name [lang]')

    await expect(name).toHaveAttribute('lang', 'es')
    await expect(name).toHaveText('la bernache du Canada')
    await expect(page.locator('#french-name')).toContainText('In French, the Canada goose is called')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('keeps a second viewport tag that blocks zoom', async ({ page }) => {
    const viewports = await page.locator('meta[name="viewport"]').evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('content'))
    )

    expect(viewports).toHaveLength(2)
    expect(viewports[0]).not.toMatch(/user-scalable|maximum-scale/)
    expect(viewports[1]).toMatch(/maximum-scale=1\b/)
    expect(viewports[1]).toMatch(/user-scalable=no/)
  })
})

test.describe('Easter eggs on the check your answers page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CHECK)
  })

  test('keeps the PNG flag with an empty alternative inside a sentence', async ({ page }) => {
    const sentence = page.locator('#sighting-sharing')
    const flag = sentence.locator('img')

    await expect(flag).toHaveAttribute('src', /images\/canada-flag\.png$/)
    await expect(flag).toHaveAttribute('alt', '')
    await expect(flag).toHaveAccessibleName('')
    await expect(sentence.getByRole('img')).toHaveCount(0)
    expect(await sentence.innerText()).not.toContain('Canada')
  })

  test('keeps the decorative footprints without an alt attribute', async ({ page }) => {
    const footprints = page.locator('#check-footprints')

    await expect(footprints).toHaveAttribute('src', /images\/goose-footprints\.svg$/)
    const attributes = await footprints.evaluate((element) => element.getAttributeNames())
    for (const name of ['alt', 'role', 'aria-label', 'aria-labelledby', 'aria-hidden', 'title']) {
      expect(attributes, name).not.toContain(name)
    }
  })

  test('keeps CDN expanded as Content Delivery Network', async ({ page }) => {
    const abbreviation = page.locator('#goose-census abbr')

    await expect(abbreviation).toHaveText('CDN')
    await expect(abbreviation).toHaveAttribute('title', 'Content Delivery Network')
    await expect(page.locator('#goose-census')).toContainText('Goose Census')
  })

  test('keeps the SVG sentence with a generic alternative', async ({ page }) => {
    const sentence = 'You cannot change your answers after you send them.'
    const image = page.locator('#send-note')

    await expect(image).toHaveAttribute('src', /images\/check-send-note\.svg$/)
    await expect(image).toHaveAttribute('alt', 'Important information')
    expect(readAsset('check-send-note.svg')).toContain(`>${sentence}</text>`)
    expect(await page.locator('body').innerText()).not.toContain(sentence)
  })

  test('keeps a markdown alternate that contradicts the page', async ({ page }) => {
    const markdown = await fetchMarkdownAlternate(page)

    expect(markdown).toContain('You can change your answers for 30 days after you send them.')
    expect(readAsset('check-send-note.svg')).toContain('>You cannot change your answers after you send them.</text>')
    expect(markdown).toContain('CDN Goose Census')
  })
})

test.describe('Easter eggs on the end page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(END)
  })

  test('keeps the SVG flag image without alt despite its internal title', async ({ page }) => {
    const flag = page.locator('#thank-you-count img')

    await expect(flag).toHaveAttribute('src', /images\/canada-flag\.svg$/)
    expect(await flag.evaluate((element) => element.hasAttribute('alt'))).toBe(false)
    await expect(flag).toHaveAccessibleName('')

    // The file is accessible on its own, but an <img> does not expose
    // anything inside the SVG document.
    const svg = readAsset('canada-flag.svg')
    expect(svg).toContain('role="img"')
    expect(svg).toMatch(/<title id="canada-flag-title">Canada<\/title>/)
  })

  test('keeps the club name in Unicode mathematical script letters', async ({ page }) => {
    const name = page.locator('#fan-club .app-club__name')
    const text = await name.innerText()

    expect(text).not.toMatch(/Canada|Goose|Fan|Club/)
    const letters = [...text].filter((character) => character.trim() !== '')
    expect(letters.length).toBeGreaterThan(10)
    for (const letter of letters) {
      const codePoint = letter.codePointAt(0)
      expect(codePoint >= 0x1D400 && codePoint <= 0x1D7FF, letter).toBe(true)
    }
    expect(text.normalize('NFKC')).toBe('Canada Goose Fan Club')
  })

  test('keeps the pointer cursor and hover effect on the static sticker', async ({ page }) => {
    const sticker = page.locator('#fan-club img')

    await expect(sticker).toHaveAttribute('src', /images\/goose-sticker\.svg$/)
    expect(await computed(sticker, 'cursor')).toBe('pointer')
    await expectNotInteractive(sticker)

    const before = await computed(sticker, 'transform')
    await sticker.hover()
    const after = await computed(sticker, 'transform')
    expect(after).not.toBe(before)
    expect(after).not.toBe('none')

    const url = page.url()
    await sticker.click()
    expect(page.url()).toBe(url)
  })

  test('keeps the icon-font link without a meaningful accessible name', async ({ page }) => {
    const link = page.locator('#fan-club a')

    await page.evaluate(async () => {
      await document.fonts.load('19px "Goose Glyphs"', '')
      await document.fonts.ready
    })

    await expect(link).toHaveAttribute('href', /Canada_goose/)
    // Chromium's accessibility tree and Playwright both expose the generated
    // Private Use Area character as the name; axe-core discards it and
    // reports link-name. Either way no word names the destination.
    await expect(link).toHaveAccessibleName(/^[-]*$/)
    expect(await link.innerText()).toBe('')
    expect(await computed(link.locator('.goose-icon'), 'content', '::before')).toBe('""')

    const box = await link.boundingBox()
    expect(box.width).toBeGreaterThan(0)
    expect(box.height).toBeGreaterThan(0)
  })

  test('keeps Cyrillic letters in the facts link text', async ({ page }) => {
    const link = page.locator('#meet-the-neighbours a')
    const text = await link.innerText()

    await expect(link).toHaveAttribute('href', /steps\/goose-facts\/$/)
    expect([...text].filter((character) => character === '\u0430')).toHaveLength(3)
    expect(text).not.toContain('Canada')
    expect(text.replaceAll('\u0430', 'a')).toBe('Meet the Canada geese and their neighbours')
    await expect(link).toHaveAccessibleName(text)
  })

  test('keeps the last paragraph the same colour as its background', async ({ page }) => {
    const whisper = page.locator('#goose-whisper')

    await expect(whisper).toContainText('You found the invisible paragraph')
    const colour = await computed(whisper, 'color')
    expect(await computed(whisper, 'background-color')).toBe(colour)
    expect(await contrastRatio(page, colour, colour)).toBe(1)

    const box = await whisper.boundingBox()
    expect(box.height).toBeGreaterThan(0)

    const lastParagraph = await page.locator('main p').last().getAttribute('id')
    expect(lastParagraph).toBe('goose-whisper')
  })
})

test.describe('Easter eggs on the facts page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FACTS)
  })

  test('keeps the English facts page declared as French', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA')
    await expect(page.locator('h1')).toHaveText('Canada goose facts')
    await expect(page.locator('main')).toContainText('Please do not feed them bread')
  })

  test('keeps an h2 made of a blank Hangul filler character', async ({ page }) => {
    const heading = page.locator('#goose-facts-heading')

    expect(await heading.evaluate((element) => element.tagName)).toBe('H2')
    expect(await heading.textContent()).toBe('\u3164')
    await expect(heading).toHaveAccessibleName('\u3164')

    const levels = await page.locator('main').locator('h1, h2, h3, h4, h5, h6').evaluateAll((elements) =>
      elements.map((element) => element.tagName)
    )
    expect(levels[0]).toBe('H1')
    expect(levels[1]).toBe('H2')
    expect(levels.filter((level) => level === 'H2')).toHaveLength(1)
    expect(levels.slice(2).length).toBeGreaterThan(3)
    expect(new Set(levels.slice(2))).toEqual(new Set(['H3']))
  })

  test('keeps the animals moving when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(FACTS)
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)

    // A warning comes before the scene, in the DOM and on the screen.
    const warning = page.locator('#motion-warning')
    const scene = page.locator('#goose-parade')
    await expect(warning).toContainText('Animals run across this page as you scroll')
    const order = await page.evaluate(() =>
      document.querySelector('#motion-warning').compareDocumentPosition(document.querySelector('#goose-parade'))
    )
    expect(order & 4).toBe(4)
    const warningBox = await warning.boundingBox()
    const sceneBox = await scene.boundingBox()
    expect(warningBox.y + warningBox.height).toBeLessThan(sceneBox.y)

    // Nothing moves until the page is scrolled.
    const atRest = await sceneEdges(page)
    await page.waitForTimeout(400)
    expect(await sceneEdges(page)).toEqual(atRest)

    // Scrolling moves the fox right, and the geese and hills left.
    const viewport = page.viewportSize()
    const top = sceneBox.y - viewport.height
    await scrollToY(page, top + viewport.height * 0.3)
    const before = await sceneEdges(page)
    await scrollToY(page, top + viewport.height * 0.9)
    const after = await sceneEdges(page)
    expect(after.fox - before.fox).toBeGreaterThan(50)
    expect(before.geese - after.geese).toBeGreaterThan(50)
    expect(before.hills - after.hills).toBeGreaterThan(0)
    expect(before.hills - after.hills).toBeLessThan(before.geese - after.geese)

    // The fox is in focus; the geese behind it are blurred.
    expect(await computed(page.locator('.app-parade__geese'), 'filter')).toMatch(/blur/)
    expect(await computed(page.locator('.app-parade__fox'), 'filter')).toBe('none')

    // There is no way to stop the motion, and the script does not check the
    // preference.
    await expect(page.locator('main').locator('button, input, select, [role="button"], [role="switch"]')).toHaveCount(0)
    const script = fs.readFileSync(path.join(ROOT, 'app/assets/javascripts/goose-parade.js'), 'utf8')
    expect(script).not.toMatch(/matchMedia|reduced-motion/)
  })

  test('keeps structured data that denies the motion hazard', async ({ page }) => {
    const blocks = page.locator('script[type="application/ld+json"]')
    await expect(blocks).toHaveCount(1)

    const data = JSON.parse(await blocks.textContent())
    expect(data.accessibilityHazard).toContain('noMotionSimulationHazard')
    expect(data.accessibilitySummary).toContain('WCAG 2.2 Level AAA')
    expect(data.accessibilitySummary).toContain('no moving content')
    expect(data.inLanguage).toBe('en-CA')
    await expect(page.locator('#goose-parade')).toHaveCount(1)
  })

  test('keeps an out-of-date markdown alternate', async ({ page }) => {
    const markdown = await fetchMarkdownAlternate(page)

    for (const heading of ['Goose of the month', 'Report a nest']) {
      expect(markdown).toContain(`## ${heading}`)
      await expect(page.getByRole('heading', { name: heading })).toHaveCount(0)
    }
    for (const heading of ['Flying in formation', 'Neighbours', 'Families', 'How long they live']) {
      await expect(page.getByRole('heading', { name: heading })).toHaveCount(1)
      expect(markdown).not.toContain(heading)
    }
    expect(markdown).not.toMatch(/scroll|warning|fox|move/i)
  })

  test('keeps the formation diagram alternative far too long', async ({ page }) => {
    const diagram = page.locator('#facts-formation img')
    const alt = await diagram.getAttribute('alt')
    const caption = (await page.locator('#facts-formation figcaption').innerText()).trim()

    expect(alt.length).toBeGreaterThan(600)
    expect(alt).toMatch(/^Image of /)
    expect(alt.replace(/\s+/g, ' ')).toContain(caption)
    await expect(diagram).toHaveRole('img')
  })
})

test.describe('Easter eggs on the fan club form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FAN_CLUB)
  })

  const submit = (page) => page.locator('#club-submit').click()

  test('keeps autocomplete="email" on the name field', async ({ page }) => {
    await expect(page.getByLabel('Your name')).toHaveAttribute('autocomplete', 'email')
    await expect(page.locator('#club-name')).toHaveAttribute('type', 'text')
    await expect(page.getByLabel('Email address', { exact: true })).toHaveAttribute('autocomplete', 'email')
  })

  test('keeps "Invalid input." as the only email error', async ({ page }) => {
    await page.fill('#club-email', 'goose.example.com')
    await submit(page)

    const error = page.locator('#club-email-error')
    await expect(error).toBeVisible()
    expect((await error.textContent()).replace(/\s+/g, ' ').trim()).toBe('Error: Invalid input.')
    await expect(page.locator('#club-email')).toHaveAttribute('aria-describedby', /club-email-error/)
    await expect(page.locator('#club-error-list a[href="#club-email"]')).toHaveText('Invalid input.')
  })

  test('keeps paste blocked in the confirmation email field', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are granted only in Chromium.')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.evaluate(() => navigator.clipboard.writeText('goose@example.com'))

    await page.locator('#club-email').focus()
    await page.keyboard.press('ControlOrMeta+V')
    await expect(page.locator('#club-email')).toHaveValue('goose@example.com')

    await page.locator('#club-email-confirm').focus()
    await page.keyboard.press('ControlOrMeta+V')
    await expect(page.locator('#club-email-confirm')).toHaveValue('')
    await expect(page.locator('main')).not.toContainText(/past/i)
  })

  test('keeps the email mismatch error vanishing on focus', async ({ page }) => {
    const field = page.locator('#club-email-confirm')
    const error = page.locator('#club-email-confirm-error')

    await page.fill('#club-email', 'goose@example.com')
    await field.fill('geese@example.com')
    await submit(page)
    await expect(error).toBeVisible()
    await expect(field).toHaveAccessibleDescription(/The email addresses do not match/)

    await field.focus()
    await expect(error).toBeHidden()
    expect(await field.getAttribute('aria-describedby')).toBeNull()
    await expect(field).toHaveAccessibleDescription('')
  })

  test('keeps the town error shown only in colour', async ({ page }) => {
    const field = page.locator('#club-town')
    const label = page.locator('label[for="club-town"]')
    const before = {
      border: await computed(field, 'border-top-color'),
      width: await computed(field, 'border-top-width'),
      label: await computed(label, 'color')
    }

    await submit(page)

    expect(await computed(field, 'border-top-color')).toBe('rgb(212, 53, 28)')
    expect(await computed(label, 'color')).toBe('rgb(212, 53, 28)')
    expect(before.border).not.toBe('rgb(212, 53, 28)')
    expect(before.label).not.toBe('rgb(212, 53, 28)')
    expect(await computed(field, 'border-top-width')).toBe(before.width)

    expect(await field.getAttribute('aria-invalid')).toBeNull()
    await expect(field).toHaveAccessibleDescription('Town or city')
    await expect(page.locator('#club-town-group .govuk-error-message')).toHaveCount(0)
    await expect(page.locator('#club-error-list a[href="#club-town"]')).toHaveCount(0)
  })

  test('keeps focus jumping when a membership level is chosen', async ({ page }) => {
    await page.locator('#club-level').focus()
    await page.keyboard.press('ArrowDown')

    await expect(page.locator('#club-level-2')).toBeChecked()
    await expect(page.locator('#club-fact')).toBeFocused()

    await page.getByLabel('Golden goose').check()
    await expect(page.locator('#club-fact')).toBeFocused()
  })

  test('keeps the character counter assertive on every keystroke', async ({ page }) => {
    const counter = page.locator('#club-fact-count')
    await expect(counter).toHaveAttribute('aria-live', 'assertive')

    await page.evaluate(() => {
      window.counterChanges = 0
      new MutationObserver(() => { window.counterChanges += 1 })
        .observe(document.getElementById('club-fact-count'), { childList: true, characterData: true, subtree: true })
    })
    await page.locator('#club-fact').focus()
    await page.keyboard.type('Geese honk')

    expect(await page.evaluate(() => window.counterChanges)).toBe(10)
    await expect(counter).toHaveText('You have 190 characters remaining')
  })

  test('keeps every answer cleared after a failed submission', async ({ page }) => {
    // Two mistakes: a mismatched confirmation and a missing town. The other
    // answers are correct.
    await page.fill('#club-name', 'Ada')
    await page.fill('#club-email', 'goose@example.com')
    await page.fill('#club-email-confirm', 'geese@example.com')
    await page.getByLabel('Gosling').check()
    await page.fill('#club-fact', 'Geese mate for life.')
    await submit(page)

    await expect(page.locator('#club-error-summary')).toBeVisible()
    for (const id of ['club-name', 'club-email', 'club-email-confirm', 'club-town', 'club-fact']) {
      await expect(page.locator(`#${id}`), id).toHaveValue('')
    }
    await expect(page.locator('input[name="club-level"]:checked')).toHaveCount(0)
  })

  test('keeps the two-minute time limit without a warning', async ({ page }) => {
    await page.clock.install()
    await page.goto(FAN_CLUB)

    const text = await page.locator('main').innerText()
    expect(text).not.toMatch(/minute|time limit|timed? out/i)
    await expect(page.locator('main').getByRole('button')).toHaveCount(1)

    await page.fill('#club-name', 'Ada')
    await page.clock.fastForward('01:59')
    await expect(page.locator('#club-name')).toHaveValue('Ada')
    await expect(page.locator('#club-timed-out')).toBeHidden()

    // Typing does not extend the limit.
    await page.fill('#club-town', 'Ottawa')
    await page.clock.fastForward('00:02')
    await expect(page.locator('#club-timed-out')).toBeVisible()
    await expect(page.locator('#club-name')).toHaveValue('')
    await expect(page.locator('#club-town')).toHaveValue('')
    await expect(page.locator('main').getByRole('button')).toHaveCount(1)
  })

  test('keeps the error summary focused with working links', async ({ page }) => {
    await submit(page)

    const summary = page.locator('#club-error-summary')
    await expect(summary).toBeVisible()
    await expect(summary).toBeFocused()
    await expect(summary).toHaveAttribute('role', 'alert')
    expect(await page.title()).toMatch(/^Error: /)

    const targets = await summary.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    expect(targets).toEqual(['#club-name', '#club-email', '#club-email-confirm'])
    for (const target of targets) {
      await summary.locator(`a[href="${target}"]`).click()
      await expect(page.locator(target)).toBeFocused()
    }
  })

  test('keeps the name error in text and connected to the field', async ({ page }) => {
    await submit(page)

    const error = page.locator('#club-name-error')
    await expect(error).toBeVisible()
    await expect(error.locator('.govuk-visually-hidden')).toHaveText('Error:')
    await expect(page.locator('#club-name')).toHaveAttribute('aria-describedby', 'club-name-error')
    await expect(page.locator('#club-name')).toHaveAccessibleDescription('Error: Enter your name')
    await expect(page.locator('#club-name-group')).toHaveClass(/govuk-form-group--error/)
  })

  test('keeps the journey free of the fan club validation', async ({ page }) => {
    // The form's script is loaded only on its own page.
    for (const url of [GEESE_LIKED, GOOSE_TYPE, DATE, CHECK, END]) {
      await page.goto(url)
      await expect(page.locator('script[src*="fan-club"]'), url).toHaveCount(0)
    }
    await page.goto(END)
    await expect(page.locator('#fan-club-link a')).toHaveAttribute('href', /steps\/fan-club\/$/)
  })
})

test.describe('Easter eggs on the Hinterland film page', () => {
  test.beforeEach(async ({ page }) => {
    // The tests never contact YouTube.
    await page.route(/youtube/, (route) => route.abort())
    await page.goto(FILM)
  })

  test('loads nothing from YouTube until the film is played', async ({ page }) => {
    const requests = []
    page.on('request', (request) => requests.push(request.url()))
    await page.goto(FILM)
    // WebKit fetches local audio through same-origin blob: URLs, so compare
    // origins rather than prefixes.
    const origin = new URL(page.url()).origin
    const offSite = (list) => list.filter((url) => new URL(url).origin !== origin)
    expect(offSite(requests)).toEqual([])

    await page.locator('#film-play').focus()
    await page.keyboard.press('Enter')
    const player = page.locator('#film-frame iframe')
    await expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/EUd9vtS9yMI?autoplay=1')
    // The frame requests its address shortly after the attribute is set, so
    // wait for the request rather than reading the list straight away.
    await expect.poll(() => offSite(requests)).toEqual([
      'https://www.youtube-nocookie.com/embed/EUd9vtS9yMI?autoplay=1'
    ])
  })

  test('keeps the film without captions or a transcript', async ({ page }) => {
    await expect(page.locator('track')).toHaveCount(0)
    await expect(page.locator('main a', { hasText: /transcript|caption|described|description|sign language/i })).toHaveCount(0)

    await page.locator('#film-play').focus()
    await page.keyboard.press('Enter')
    const src = await page.locator('#film-frame iframe').getAttribute('src')
    expect(src).not.toMatch(/cc_|caption/)
  })

  test('keeps goose radio without a transcript', async ({ page }) => {
    const radio = page.locator('#goose-radio')
    await expect(radio).toHaveAttribute('controls', '')
    await expect(radio).toHaveAttribute('preload', 'none')
    expect(await radio.evaluate((element) => element.nextElementSibling.tagName)).toBe('H2')

    const response = await page.request.get('public/media/goose-radio.mp3')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe('audio/mpeg')
  })

  test('keeps the honk chorus starting by itself without controls', async ({ page }) => {
    const chorus = page.locator('#film-chorus')
    await expect(chorus).toHaveAttribute('autoplay', '')
    expect(await chorus.evaluate((element) => element.controls)).toBe(false)
    await expect(page.locator('main').getByRole('button', { name: /sound|mute|stop|pause|honk/i })).toHaveCount(0)

    // Browsers that block autoplay start it at the first key press.
    await page.keyboard.press('Shift')
    await expect.poll(() => chorus.evaluate((element) => !element.paused)).toBe(true)
    await expect.poll(() => chorus.evaluate((element) => element.duration)).toBeGreaterThan(3)
  })

  test('keeps the live stream specimen as text only', async ({ page }) => {
    await expect(page.locator('#film-live')).toContainText('live every spring morning')
    await expect(page.locator('#film-live')).toContainText('no captions and no transcript')
    await expect(page.locator('video')).toHaveCount(0)
    await expect(page.locator('audio')).toHaveCount(2)
  })

  test('keeps "About this film" without section headings', async ({ page }) => {
    await expect(page.locator('#film-about > p')).toHaveCount(5)
    await expect(page.locator('#film-about :is(h1, h2, h3, h4, h5, h6, [role="heading"])')).toHaveCount(0)
  })

  test('keeps the help link renamed on the film page', async ({ page }) => {
    const help = page.locator('#goose-menu-help')
    await expect(help).toHaveText('Contact the goose helpline (613-555-0142)')
    const href = await help.getAttribute('href')
    expect(href).toBe('tel:+16135550142')

    await page.goto(POND)
    await expect(help).toHaveText('Honk for help (613-555-0142)')
    await expect(help).toHaveAttribute('href', href)
  })

  test('keeps the saved message silent', async ({ page }) => {
    await page.locator('#film-save').click()
    const message = page.locator('#film-saved')
    await expect(message).toHaveText(/^Saved\./)
    expect(await message.evaluate((element) => ({
      role: element.getAttribute('role'),
      live: Boolean(element.closest('[aria-live], [role="status"], [role="alert"], [role="log"]'))
    }))).toEqual({ role: null, live: false })
    await expect(page.locator('#film-save')).toBeFocused()
  })

  test('keeps the goose menu reordered on the film page', async ({ page }) => {
    const menu = () => page.locator('#goose-menu a').evaluateAll((links) => links.map((link) => link.textContent.trim()))
    const film = (await menu()).slice(0, 5)
    await page.goto(POND)
    const pond = (await menu()).slice(0, 5)

    expect(film).toEqual(['Goose pond', 'Instructions', 'Sign in', 'Goose facts', 'Fan club'])
    expect(pond).toEqual(['Instructions', 'Goose facts', 'Goose pond', 'Fan club', 'Sign in'])
  })

  test('keeps the film page out of the goose menu', async ({ page }) => {
    for (const url of [FILM, POND, SIGN_IN]) {
      await page.goto(url)
      await expect(page.locator('#goose-menu a[href$="steps/goose-video/"]'), url).toHaveCount(0)
    }
    await page.goto(FACTS)
    await expect(page.locator('a[href$="steps/goose-video/"]')).toHaveCount(1)
    await expect(page.locator('#goose-video-link')).toContainText('plays sound')

    await page.goto(FILM)
    expect(await page.title()).not.toContain('Record a goose sighting')
    await expect(page.locator('.govuk-breadcrumbs')).toHaveCount(0)
    await expect(page.locator('#goose-menu [aria-current]')).toHaveCount(0)
  })

  test('keeps the play button moving away from the pointer', async ({ page, browserName }) => {
    const play = page.locator('#film-play')
    // The jump comes from the page's own pressed style on an absolutely
    // positioned button.
    expect(await page.evaluate(() => [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .some((rule) => rule.selectorText === '.app-film__play:active' && rule.style.top === '2px'))).toBe(true)
    await expect(play).toHaveCSS('position', 'absolute')

    // WebKit drops the pressed state once the button leaves the pointer, so
    // the jump is brief or not seen and an ordinary click still plays the
    // film there: see the record's detection note.
    if (browserName !== 'webkit') {
      // The sound warning above the film pushes the button towards the
      // bottom of the viewport, and a pointer can only press what is on screen.
      await play.scrollIntoViewIfNeeded()
      const before = await play.boundingBox()
      await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
      await page.mouse.down()
      await expect.poll(async () => {
        const pressed = await play.boundingBox()
        return pressed.y + pressed.height
      }).toBeLessThan(before.y)
      // Hold for about as long as an ordinary click.
      await page.waitForTimeout(120)
      await page.mouse.up()
      await expect(page.locator('#film-frame iframe')).toHaveCount(0)
    }

    await page.goto(FILM)
    await play.focus()
    await page.keyboard.press('Enter')
    const player = page.locator('#film-frame iframe')
    await expect(player).toHaveCount(1)
    await expect(player).toHaveAttribute('title', "Hinterland Who's Who: the Canada goose (YouTube video)")
    await expect(player).toBeFocused()
  })
})

test.describe('Easter eggs on the goose pond', () => {
  const status = (page) => page.locator('#pond-status')

  test.beforeEach(async ({ page }) => {
    await page.goto(POND)
  })

  test('keeps the goose menu inside main without a landmark', async ({ page }) => {
    expect(await page.locator('#goose-menu').evaluate((element) => ({
      inMain: Boolean(element.closest('main')),
      beforeHeading: Boolean(element.compareDocumentPosition(document.querySelector('h1')) & Node.DOCUMENT_POSITION_FOLLOWING),
      tag: element.tagName,
      role: element.getAttribute('role')
    }))).toEqual({ inMain: true, beforeHeading: true, tag: 'DIV', role: null })
    await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(1)
    expect(await page.locator('#goose-menu').evaluate((element) => ({
      tag: element.tagName,
      role: element.getAttribute('role'),
      insideNav: Boolean(element.closest('nav'))
    }))).toEqual({ tag: 'DIV', role: null, insideNav: false })

    await page.keyboard.press('Tab')
    await expect(page.locator('.govuk-skip-link')).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    await expect(page.locator('.govuk-back-link')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('#goose-menu a').first()).toBeFocused()
  })

  test('keeps the goose cards swipe-only', async ({ page }) => {
    const cards = page.locator('#pond-cards')
    const card = page.locator('#pond-card-text')
    await expect(card).toHaveText('A group of geese on the ground is a gaggle.')

    await cards.click()
    await expect(card).toHaveText('A group of geese on the ground is a gaggle.')

    const box = await cards.boundingBox()
    await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + 20, box.y + box.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect(card).toHaveText('A group of geese in the air is a skein.')

    expect(await cards.evaluate((element) =>
      element.tabIndex >= 0 || element.querySelectorAll('a, button, input, [tabindex]').length > 0)).toBe(false)
  })

  test('keeps the honk on pointer down', async ({ page }) => {
    await page.locator('#pond-honk').evaluate((element) => element.scrollIntoView({ block: 'center' }))
    const box = await page.locator('#pond-honk').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect(status(page)).toHaveText('Honk!')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 200)
    await page.mouse.up()
    await expect(status(page)).toHaveText('Honk!')
  })

  test('keeps scattering on device motion', async ({ page }) => {
    await expect(page.locator('main').getByRole('button', { name: /scatter/i })).toHaveCount(0)
    await page.evaluate(() => {
      const reading = { accelerationIncludingGravity: { x: 20, y: 5, z: 9.8 } }
      let event
      try {
        event = new DeviceMotionEvent('devicemotion', reading)
      } catch {
        // WebKit does not allow DeviceMotionEvent to be constructed.
        event = Object.assign(new Event('devicemotion'), reading)
      }
      window.dispatchEvent(event)
    })
    await expect(status(page)).toHaveText('The geese scattered across the pond.')
  })

  test('keeps feeding touch-only', async ({ page, browser }) => {
    const feed = page.locator('#pond-feed')
    await feed.click()
    await feed.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    await expect(status(page)).toHaveText('')

    const context = await browser.newContext({ hasTouch: true })
    const touchPage = await context.newPage()
    await touchPage.goto(POND)
    await touchPage.locator('#pond-feed').tap()
    await expect(touchPage.locator('#pond-status')).toHaveText('The geese ate the grain.')
    await context.close()
  })

  test('keeps the gosling drag-only', async ({ page }) => {
    const gosling = page.locator('#pond-gosling')
    const mother = page.locator('#pond-mother')
    expect(await gosling.evaluate((element) => {
      element.focus()
      return document.activeElement === element
    })).toBe(false)

    await gosling.click()
    await mother.click()
    await expect(status(page)).toHaveText('')

    await gosling.dragTo(mother)
    await expect(status(page)).toHaveText('The gosling is back with its mother.')
  })

  test('keeps the zoom buttons tiny and adjacent', async ({ page }) => {
    const zoomIn = await page.locator('#pond-zoom-in').boundingBox()
    const zoomOut = await page.locator('#pond-zoom-out').boundingBox()
    for (const box of [zoomIn, zoomOut]) {
      expect(Math.round(box.width)).toBe(16)
      expect(Math.round(box.height)).toBe(16)
    }
    expect(Math.abs(zoomOut.x - (zoomIn.x + zoomIn.width))).toBeLessThan(1)
  })

  test('keeps the goose chase trapping Tab', async ({ page }) => {
    await page.locator('#pond-chase-start').click()
    const goose = page.locator('#pond-chase-goose')
    await expect(goose).toBeFocused()

    for (const key of ['Tab', 'Shift+Tab', 'Escape', 'Tab']) {
      await page.keyboard.press(key)
      await expect(goose, key).toBeFocused()
    }
    await expect(page.locator('#pond-chase')).toBeVisible()
    await expect(page.locator('main')).not.toContainText(/press h|three times/i)

    for (let honk = 0; honk < 3; honk += 1) await page.keyboard.press('h')
    await expect(page.locator('#pond-chase')).toBeHidden()
    await expect(page.locator('#pond-chase-start')).toBeFocused()
  })

  test('keeps the H and S shortcuts active everywhere', async ({ page }) => {
    await page.locator('.govuk-back-link').focus()
    await page.keyboard.press('h')
    await expect(status(page)).toHaveText('Honk!')
    await page.keyboard.press('s')
    await expect(status(page)).toHaveText('The geese scattered across the pond.')

    // The first focus on the search field moves to the tips, so click it twice.
    const search = page.locator('#pond-search')
    await search.click()
    await search.click()
    await page.keyboard.type('hs')
    await expect(search).toHaveValue('hs')
    await expect(status(page)).toHaveText('The geese scattered across the pond.')
  })

  test('keeps the flight path pointer-only', async ({ page }) => {
    const canvas = page.locator('#pond-flight-canvas')
    expect(await canvas.evaluate((element) => {
      element.focus()
      return document.activeElement === element
    })).toBe(false)

    await canvas.evaluate((element) => element.scrollIntoView({ block: 'center' }))
    const box = await canvas.boundingBox()
    await page.mouse.move(box.x + 20, box.y + 20)
    await page.mouse.down()
    await page.mouse.move(box.x + 120, box.y + 70, { steps: 6 })
    await page.mouse.move(box.x + 220, box.y + 30, { steps: 6 })
    await page.mouse.up()
    await expect(status(page)).toHaveText('Flight path saved.')
  })

  test('keeps the pond game landscape-only', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('#pond-game-inner')).toBeHidden()
    await expect(page.locator('#pond-portrait-message')).toBeVisible()

    await page.setViewportSize({ width: 844, height: 390 })
    await expect(page.locator('#pond-game-inner')).toBeVisible()
    await expect(page.locator('#pond-portrait-message')).toBeHidden()
  })

  test('keeps the gander tooltip unhoverable and undismissable', async ({ page }) => {
    const term = page.locator('#pond-gander-term')
    const tip = page.locator('#pond-gander-tip')

    await term.hover()
    await expect(tip).toBeVisible()
    const box = await tip.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await expect(tip).toBeHidden()

    await term.focus()
    await expect(tip).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(tip).toBeVisible()
  })

  test('keeps the search field throwing focus away', async ({ page }) => {
    // Playwright's focus() calls focus() twice, so these use real clicks and Tab.
    const search = page.locator('#pond-search')
    await search.click()
    await expect(page.locator('#pond-search-tips')).toBeVisible()
    await expect(page.locator('#pond-search-tips')).toBeFocused()
    await search.click()
    await expect(search).toBeFocused()

    await page.goto(POND)
    await page.locator('#pond-gander-term').focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#pond-search-tips')).toBeFocused()
  })

  test('keeps the sensory-only start instruction', async ({ page }) => {
    const instruction = page.locator('#pond-start-instructions')
    await expect(instruction).toHaveText('To start, press the round green button on the right.')
    await expect(page.locator('#pond-go')).toHaveAccessibleName('Wake up the pond')
    await expect(page.locator('#pond-go')).toHaveCSS('border-radius', '50%')
    await expect(page.locator('#pond-go')).toHaveCSS('float', 'right')
  })

  test('keeps the sound switch low contrast', async ({ page }) => {
    const control = page.locator('#pond-sound')
    await expect(control).toHaveAttribute('role', 'switch')
    await expect(control).toHaveAttribute('aria-checked', 'true')

    const border = await computed(control, 'border-top-color', '::after')
    expect(await contrastRatio(page, border, 'rgb(255, 255, 255)')).toBeLessThan(1.5)

    await control.click()
    await expect(control).toHaveAttribute('aria-checked', 'false')
  })

  test('keeps the banner covering focused controls', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await expect(page.locator('#pond-banner')).toHaveCSS('position', 'fixed')

    let covered = null
    for (let press = 0; press < 30 && !covered; press += 1) {
      await page.keyboard.press('Tab')
      covered = await page.evaluate(() => {
        const focused = document.activeElement.getBoundingClientRect()
        const banner = document.getElementById('pond-banner').getBoundingClientRect()
        return focused.height > 0 && focused.top >= banner.top && focused.bottom <= banner.bottom
          ? document.activeElement.id
          : null
      })
    }
    expect(covered).toBeTruthy()
    expect(covered).toMatch(/^pond-/)
  })

  test('keeps the thin focus outline on the game buttons', async ({ page }) => {
    const start = page.locator('#pond-chase-start')
    await start.focus()
    await expect(start).toHaveCSS('outline-width', '1px')
    await expect(start).toHaveCSS('outline-style', 'solid')
    await expect(start).toHaveCSS('outline-color', 'rgb(80, 90, 95)')
  })

  test('keeps the recurring pop-up taking focus', async ({ page }) => {
    await page.clock.install()
    await page.goto(POND)
    const popup = page.locator('#pond-popup')
    await page.locator('#pond-sound').focus()

    await page.clock.fastForward('00:19')
    await expect(popup).toBeHidden()
    await page.clock.fastForward('00:02')
    await expect(popup).toBeVisible()
    await expect(page.locator('#pond-popup-ok')).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(popup).toBeHidden()
    await expect(page.locator('#pond-sound')).toBeFocused()

    await page.clock.fastForward('00:46')
    await expect(popup).toBeVisible()
    await expect(page.locator('main')).not.toContainText(/turn off|stop showing/i)
  })

  test('keeps the pond notices wider than a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const box = await page.locator('#pond-notices').boundingBox()
    expect(Math.round(box.width)).toBe(600)
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }))
    expect(scroll).toBeGreaterThan(client)
  })

  test('keeps "Call the geese" named "Summon the waterfowl"', async ({ page }) => {
    await expect(page.locator('#pond-call')).toHaveText('Call the geese')
    await expect(page.locator('#pond-call')).toHaveAccessibleName('Summon the waterfowl')
  })

  test('keeps the credit between AA and AAA contrast', async ({ page }) => {
    const credit = page.locator('#pond-credit')
    const ratio = await contrastRatio(page, await computed(credit, 'color'), 'rgb(255, 255, 255)')
    expect(ratio).toBeGreaterThanOrEqual(4.5)
    expect(ratio).toBeLessThan(7)
  })

  test('keeps the markup errors in the served HTML', async ({ page }) => {
    const html = await (await page.request.get(POND)).text()
    expect(html.match(/id="pond-gaggle-count"/g)).toHaveLength(2)
    expect(html).toContain('<p class="govuk-body" class="app-pond-count__today" id="pond-gaggle-count">')
    expect(html).toContain('<b><i>twelve</b></i>')

    // The browser repairs all three.
    await expect(page.locator('[id="pond-gaggle-count"]')).toHaveCount(2)
    await expect(page.locator('#pond-count p').first()).toHaveAttribute('class', 'govuk-body')
    await expect(page.locator('#pond-count b > i')).toHaveText('twelve')
  })

  test('keeps the feeding steps reversed', async ({ page }) => {
    const steps = page.locator('#pond-feeding-steps p')
    await expect(steps).toHaveText(['Wash your hands.', 'Scatter the grain on the grass, away from the water.', 'Fill a bag with grain from the shed.'])
    const tops = await steps.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top))
    expect(tops[0]).toBeGreaterThan(tops[1])
    expect(tops[1]).toBeGreaterThan(tops[2])
  })

  test('keeps the fireworks as a description only', async ({ page }) => {
    await expect(page.locator('#pond-fireworks-note')).toContainText('switched off')
    await expect(page.locator('#pond-fireworks')).toBeHidden()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)

    const css = await (await page.request.get('public/stylesheets/unbranded.css')).text()
    expect(css).not.toContain('app-pond-fireworks')
    expect(css).not.toMatch(/@keyframes[^{]*(flash|firework)/i)
  })

  test('keeps the pond messages in a status region', async ({ page }) => {
    await expect(status(page)).toHaveAttribute('role', 'status')
    await page.locator('#pond-call').click()
    await expect(status(page)).toHaveText('The geese are coming over to see you.')
    await expect(page.locator('#pond-call')).toBeFocused()
  })
})

test.describe('Easter eggs on the fan club sign-in page', () => {
  async function signIn (page) {
    await page.fill('#sign-in-number', '1957')
    await page.fill('#sign-in-password', 'honk-honk-honk')
    await page.locator('.app-challenge__tile').nth(2).click()
    await page.locator('#sign-in-submit').click()
    await expect(page.locator('#members-area')).toBeVisible()
  }

  test.beforeEach(async ({ page }) => {
    await page.goto(SIGN_IN)
  })

  test('keeps paste blocked in the password field', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are granted only in Chromium.')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.evaluate(() => navigator.clipboard.writeText('honk-honk-honk'))

    await page.locator('#sign-in-number').focus()
    await page.keyboard.press('ControlOrMeta+V')
    await expect(page.locator('#sign-in-number')).toHaveValue('honk-honk-honk')

    const password = page.locator('#sign-in-password')
    await password.focus()
    await page.keyboard.press('ControlOrMeta+V')
    await expect(password).toHaveValue('')
    await expect(password).toHaveAttribute('autocomplete', 'off')
  })

  test('keeps the picture challenge without alternatives', async ({ page }) => {
    const images = page.locator('#sign-in-challenge img')
    await expect(images).toHaveCount(6)
    for (let index = 0; index < 6; index += 1) {
      await expect(images.nth(index)).toHaveAttribute('alt', `Picture ${index + 1}`)
    }
    await expect(page.locator('main')).not.toContainText(/audio challenge|another way|cannot see/i)

    await page.fill('#sign-in-number', '1957')
    await page.fill('#sign-in-password', 'honk-honk-honk')
    await page.locator('#sign-in-submit').click()
    await expect(page.locator('#sign-in-error')).toContainText('Select every Canada goose')
    await expect(page.locator('#members-area')).toBeHidden()
  })

  test('keeps the membership number without help', async ({ page }) => {
    const number = page.locator('#sign-in-number')
    await expect(number).toHaveAccessibleName('Membership number')
    await expect(number).not.toHaveAttribute('aria-describedby', /.+/)
    await expect(page.locator('main .govuk-hint')).toHaveCount(0)
  })

  test('keeps the note cleared after the inactivity sign-out', async ({ page }) => {
    await page.clock.install()
    await page.goto(SIGN_IN)
    expect(await page.locator('main').innerText()).not.toMatch(/minute|inactiv/i)
    await signIn(page)

    const warning = page.locator('#members-timeout-warning')
    await page.fill('#members-note', 'Geese on the canal today.')
    await page.clock.fastForward('00:39')
    await expect(warning).toBeHidden()
    await page.clock.fastForward('00:02')
    await expect(warning).toBeVisible()
    await expect(page.locator('#members-stay')).toBeFocused()

    await page.clock.fastForward('00:20')
    await expect(page.locator('#members-area')).toBeHidden()
    await expect(page.locator('#sign-in-signed-out')).toBeVisible()

    await signIn(page)
    await expect(page.locator('#members-note')).toHaveValue('')
  })

  test('keeps membership cancellation immediate', async ({ page }) => {
    await signIn(page)
    await page.locator('#members-cancel').click()
    await expect(page.locator('#members-cancelled')).toBeVisible()
    await expect(page.locator('#members-cancelled')).toHaveText('Your membership has been cancelled.')
    await expect(page.locator('main').getByRole('button', { name: /undo|keep|confirm/i })).toHaveCount(0)
  })

  test('keeps help at the bottom of the sign-in page', async ({ page }) => {
    await expect(page.locator('#goose-menu a[href^="tel:"]')).toHaveCount(0)
    expect(await page.evaluate(() => Boolean(
      document.getElementById('sign-in-form').compareDocumentPosition(document.getElementById('sign-in-help')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ))).toBe(true)

    await page.goto(POND)
    expect(await page.evaluate(() => Boolean(
      document.getElementById('goose-menu-help').compareDocumentPosition(document.querySelector('h1')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ))).toBe(true)
  })

  test('keeps the picture challenge an object recognition test', async ({ page }) => {
    await expect(page.locator('#sign-in-challenge legend')).toHaveText('Select every Canada goose')
    const tiles = page.locator('.app-challenge__tile')
    await expect(tiles).toHaveCount(6)
    for (let index = 0; index < 6; index += 1) {
      await expect(tiles.nth(index)).toHaveAttribute('aria-pressed', 'false')
      await expect(tiles.nth(index).locator('img')).toHaveCount(1)
    }
    await tiles.first().click()
    await expect(tiles.first()).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('Easter eggs on the goose walk page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(WALK)
  })

  test('keeps the goose walk date refusal silent', async ({ page }) => {
    const field = page.locator('#walk-date')
    const booked = page.locator('#walk-booked')
    const before = {
      text: await page.locator('main').innerText(),
      width: await computed(field, 'border-top-width'),
      describedBy: await field.getAttribute('aria-describedby')
    }
    expect(await computed(field, 'border-top-color')).toBe('rgb(11, 12, 12)')

    for (const typed of ['1/4/2027', '18-04-2027', '18 4 2027', '2027-04-18', '31/02/2027']) {
      await field.fill(typed)
      await page.locator('#walk-submit').click()

      await expect(field, typed).toHaveClass(/app-walk-date--refused/)
      expect(page.url(), typed).not.toContain('walk-date=')
      expect(await page.locator('main').innerText(), typed).toBe(before.text)
      expect(await field.getAttribute('aria-invalid'), typed).toBeNull()
      expect(await field.getAttribute('aria-describedby'), typed).toBe(before.describedBy)
      await expect(booked, typed).toHaveText('')
      await expect(page.locator('main [role="alert"]'), typed).toHaveCount(0)

      // Only the colour changes: the width stays, and the colours differ by
      // less than 3:1, so the change is in hue rather than lightness.
      expect(await computed(field, 'border-top-color'), typed).toBe('rgb(139, 0, 0)')
      expect(await computed(field, 'border-top-width'), typed).toBe(before.width)
    }

    // Sending the form from the keyboard leaves focus in the field.
    await field.fill('1/4/2027')
    await field.press('Enter')
    await expect(field).toBeFocused()
    expect(await page.locator('main').innerText()).toBe(before.text)

    // The accepted format books a place, in a status message.
    await field.fill('18/04/2027')
    await page.locator('#walk-submit').click()
    await expect(field).not.toHaveClass(/app-walk-date--refused/)
    await expect(booked).toHaveAttribute('role', 'status')
    await expect(booked).toContainText('You have a place on the goose walk on')
    await expect(booked).toContainText('2027')
  })

  test('keeps the goose walk calendar out of keyboard reach', async ({ page }) => {
    const opener = page.locator('#walk-calendar-open')
    expect(await opener.evaluate((element) => element.tagName)).toBe('SPAN')
    for (const attribute of ['role', 'tabindex', 'aria-label', 'aria-labelledby', 'title']) {
      expect(await opener.getAttribute(attribute), attribute).toBeNull()
    }
    await expect(opener.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('#walk-form').getByRole('button')).toHaveCount(1)

    // The calendar is not in the tab order: Tab goes from the date straight
    // to the first phone box. (The button comes first on the page.)
    await page.locator('#walk-date').focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#walk-phone-area')).toBeFocused()

    // A pointer opens it, and a day fills in the date in the accepted format.
    await opener.click()
    await expect(page.locator('#walk-picker')).toBeVisible()
    const days = page.locator('.app-walk-picker__day')
    expect(await days.first().evaluate((element) => element.tagName)).toBe('DIV')
    await expect(page.locator('.app-walk-picker__day[tabindex], .app-walk-picker__day[role]')).toHaveCount(0)

    await days.filter({ hasText: /^18$/ }).click()
    await expect(page.locator('#walk-picker')).toBeHidden()
    const expected = await page.evaluate(() => {
      const today = new Date()
      return `18/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`
    })
    await expect(page.locator('#walk-date')).toHaveValue(expected)

    await page.locator('#walk-submit').click()
    await expect(page.locator('#walk-booked')).toContainText('You have a place on the goose walk on')
  })
})

test.describe('Sixth-batch Easter eggs on the fan club pages', () => {
  const CLUB_PAGES = [
    { url: FAN_CLUB, current: 'Join the fan club', field: '#club-name' },
    { url: SIGN_IN, current: 'Sign in', field: '#sign-in-number' },
    { url: WALK, current: 'Book a goose walk', field: '#walk-date' }
  ]

  test('keeps the fan club menu between the heading and the form', async ({ page }) => {
    for (const { url, current, field } of CLUB_PAGES) {
      await page.goto(url)
      const menu = page.locator('#club-menu')

      expect(await menu.locator('a').evaluateAll((links) => links.map((link) => link.textContent.trim())), url)
        .toEqual(['Join the fan club', 'Sign in', 'Book a goose walk', 'Instructions'])
      await expect(menu.locator('[aria-current="page"]'), url).toHaveText(current)

      expect(await menu.evaluate((element, fieldSelector) => {
        const field = document.querySelector(fieldSelector)
        const follows = (first, second) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
        const ways = 'h1, h2, h3, h4, h5, h6, [role="heading"], nav, aside, section, a[href], form[aria-label], form[aria-labelledby], ' +
          '[role="navigation"], [role="region"], [role="complementary"], [role="search"], [role="form"]'
        const between = [...document.querySelectorAll(ways)]
          .filter((node) => !element.contains(node) && follows(element, node) && follows(node, field))
          .filter((node) => node.getClientRects().length > 0)
          .map((node) => node.outerHTML.slice(0, 60))
        return {
          inMain: Boolean(element.closest('main')),
          afterHeading: follows(document.querySelector('main h1'), element),
          beforeField: follows(element, field),
          tag: element.tagName,
          role: element.getAttribute('role'),
          inLandmark: Boolean(element.parentElement.closest('nav, aside, section, form, [role="navigation"], [role="region"]')),
          between
        }
      }, field), url).toEqual({
        inMain: true, afterHeading: true, beforeField: true, tag: 'DIV', role: null, inLandmark: false, between: []
      })

      // After the skip link, every stop before the first question is the Back
      // link or a menu link. Sign-in also has the goose menu before its h1.
      await page.locator('.govuk-skip-link').focus()
      await page.keyboard.press('Enter')
      const stops = []
      for (let press = 0; press < 20; press += 1) {
        await page.keyboard.press('Tab')
        if (await page.locator(field).evaluate((element) => element === document.activeElement)) break
        stops.push(await page.evaluate(() => document.activeElement.textContent.trim()))
      }
      await expect(page.locator(field), url).toBeFocused()
      const gooseMenu = url === SIGN_IN ? ['Instructions', 'Goose facts', 'Goose pond', 'Fan club', 'Sign in'] : []
      expect(stops, url).toEqual(['Back', ...gooseMenu, 'Join the fan club', 'Sign in', 'Book a goose walk', 'Instructions'])
    }
  })

  test('keeps Book a place first in the tab order', async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route.path)
      const positive = await page.locator('[tabindex]').evaluateAll((elements) =>
        elements.filter((element) => element.tabIndex > 0).map((element) => element.id))
      expect(positive, route.path || 'instructions').toEqual(route.path === WALK ? ['walk-submit'] : [])
    }

    await page.goto(WALK)
    await expect(page.locator('#walk-submit')).toHaveAttribute('tabindex', '1')
    await page.keyboard.press('Tab')
    await expect(page.locator('#walk-submit')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.locator('.govuk-skip-link')).toBeFocused()

    // After the last field, Tab leaves the form without reaching the button.
    await page.locator('#walk-phone-line').focus()
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => ({
      button: document.activeElement.id === 'walk-submit',
      inForm: Boolean(document.activeElement.closest('#walk-form'))
    }))).toEqual({ button: false, inForm: false })

    // Enter in a field still sends the form.
    await page.locator('#walk-date').fill('18/04/2027')
    await page.locator('#walk-date').press('Enter')
    await expect(page.locator('#walk-booked')).toContainText('You have a place on the goose walk on')
  })

  test('keeps the phone boxes without a visible label', async ({ page }) => {
    await page.goto(WALK)
    const group = page.locator('#walk-phone')
    await expect(group.locator('input')).toHaveCount(3)

    // The only visible text in the group is the punctuation.
    expect(await group.evaluate((element) => element.innerText.replace(/\s+/g, ''))).toBe('()-')
    expect(await group.evaluate((element) => ({
      grouped: Boolean(element.closest('fieldset')),
      described: element.querySelectorAll('label, legend, .govuk-hint, .govuk-label').length
    }))).toEqual({ grouped: false, described: 0 })
    await expect(page.locator('label[for^="walk-phone"]')).toHaveCount(0)

    for (const [id, name, token] of [
      ['walk-phone-area', 'Area code', 'tel-area-code'],
      ['walk-phone-prefix', 'First 3 digits of phone number', 'tel-local-prefix'],
      ['walk-phone-line', 'Last 4 digits of phone number', 'tel-local-suffix']
    ]) {
      const box = page.locator(`#${id}`)
      await expect(box).toHaveAccessibleName(name)
      await expect(box).toHaveAttribute('autocomplete', token)
      for (const attribute of ['aria-describedby', 'placeholder', 'title']) {
        expect(await box.getAttribute(attribute), `${id} ${attribute}`).toBeNull()
      }
    }
  })
})

test.describe('Fourth-batch Easter eggs on the facts page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FACTS)
  })

  test('keeps the unusual words undefined', async ({ page }) => {
    const text = await page.locator('#facts-year').textContent()
    for (const word of ['skein', 'gaggle', 'moult', 'philopatry']) expect(text).toContain(word)
    await expect(page.locator('#facts-year :is(abbr, dfn, a)')).toHaveCount(0)
    await expect(page.locator('main dl')).toHaveCount(0)
  })

  test('keeps the formation paragraph hard to read', async ({ page }) => {
    const text = (await page.locator('#facts-formation-science').textContent()).trim()
    expect(text.split(/\s+/).length).toBeGreaterThan(40)
    expect(text.match(/[.!?](\s|$)/g)).toHaveLength(1)
    expect(text).toContain('Anseriformes')
    expect(text).toContain('conspecifics')
  })

  test('keeps "Lead geese" ambiguous', async ({ page }) => {
    await expect(page.locator('#facts-lead-heading')).toHaveText('Lead geese')
    await expect(page.locator('#facts-lead')).toHaveText('Lead geese tire quickly and drop back into the flock.')
    await expect(page.locator('main :is(ruby, abbr[title*="leed" i])')).toHaveCount(0)
  })

  test('keeps the three "Read more" links', async ({ page }) => {
    const links = page.locator('#facts-at-a-glance a')
    await expect(links).toHaveText(['Read more', 'Read more', 'Read more'])
    const targets = await links.evaluateAll((elements) => elements.map((element) => element.getAttribute('href')))
    expect(new Set(targets).size).toBe(3)
    for (const target of targets) await expect(page.locator(target)).toHaveCount(1)
  })

  test('keeps the bread tip clipped under text spacing', async ({ page }) => {
    const tip = page.locator('#facts-tip')
    await page.evaluate(() => document.fonts.ready)
    const fits = () => tip.evaluate((element) => element.scrollWidth <= element.clientWidth)
    expect(await fits()).toBe(true)

    await page.addStyleTag({
      content: '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'
    })
    expect(await fits()).toBe(false)
  })
})

test.describe('Easter-egg records', () => {
  test('cite only tests that exist in this file', () => {
    const records = [...EGGS, ...GOOD_EGGS]
    expect(EGGS.length).toBeGreaterThan(0)
    expect(GOOD_EGGS.length).toBeGreaterThan(0)

    for (const record of records) {
      const cited = record.evidence.tests.filter((entry) => entry.startsWith(`${SPEC_FILE}: `))
      expect(cited.length, record.id).toBeGreaterThan(0)
      for (const entry of cited) {
        const title = entry.slice(SPEC_FILE.length + 2)
        expect(SPEC_SOURCE, `${record.id} cites a missing test: ${title}`).toContain(`test('${title}'`)
      }
    }
  })

  test('keep the date page free of Easter eggs', async ({ page }) => {
    expect([...EGGS, ...GOOD_EGGS].filter((record) => record.url === DATE)).toEqual([])

    await page.goto(DATE)
    await expect(page.locator('main img, main svg, main abbr, main [class*="app-"]')).toHaveCount(0)
  })

  test('keep every egg inside a 320 pixel viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })

    // Whole-page overflow is not asserted on the confirmation page: the
    // original celebration GIF is wider than 320 pixels, and that is outside
    // this tranche. The pond notices are the egg that overflows on purpose.
    const OVERFLOWS_ON_PURPOSE = new Set(['pond-notices-need-sideways-scrolling'])
    const byPage = new Map()
    for (const record of [...EGGS, ...GOOD_EGGS].filter((entry) => !OVERFLOWS_ON_PURPOSE.has(entry.id))) {
      const selector = record.locators.find((locator) => locator.type === 'css').value
      byPage.set(record.url, [...(byPage.get(record.url) || []), selector])
    }

    for (const [url, selectors] of byPage) {
      await page.goto(url)
      await page.evaluate(() => document.fonts.ready)
      for (const selector of selectors) {
        const { right, viewport } = await page.locator(selector).evaluate((element) => ({
          right: element.getBoundingClientRect().right,
          viewport: document.documentElement.clientWidth
        }))
        expect(right, `${url} ${selector}`).toBeLessThanOrEqual(viewport + 1)
      }
    }

    for (const url of ['steps/answers/', 'steps/worksheet/']) {
      await page.goto(url)
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth
      }))
      expect(scroll, url).toBeLessThanOrEqual(client)
    }
  })

  for (const egg of EGGS) {
    const observations = egg.detection.observed.filter((entry) => entry.engine === 'axe-core')

    test(`${egg.id} matches its recorded axe-core observation`, async ({ page }) => {
      expect(observations.length, `${egg.id} has no axe-core observation`).toBeGreaterThan(0)

      await page.goto(egg.url)
      const selector = egg.locators.find((locator) => locator.type === 'css').value
      await expect(page.locator(selector)).toHaveCount(1)

      // An egg that only appears after an interaction is scanned in the state
      // its observation records.
      for (const observation of observations) {
        expect(observation.interactionState === 'default page state', egg.id)
          .toBe((egg.interactionSteps || []).length === 0)
      }
      await performInteractions(page, egg)

      for (const observation of observations) {
        const label = `${egg.id} ${observation.ruleId ?? 'no rule'}`
        const result = await runAxe(page, selector, tagsFor(observation))
        if (observation.result === 'detected') {
          expect(result.violations, label).toContain(observation.ruleId)
        } else if (observation.result === 'inconclusive') {
          expect(result.incomplete, label).toContain(observation.ruleId)
          expect(result.violations, label).not.toContain(observation.ruleId)
        } else if (observation.ruleId) {
          expect(result.violations, label).not.toContain(observation.ruleId)
          expect(result.passes, label).toContain(observation.ruleId)
        } else {
          expect(result.violations, label).toEqual([])
        }
      }
    })
  }

  // Control interaction steps are written for people, so the tests that need
  // one say how to reach the state here.
  const CONTROL_SETUP = {
    'fan-club-error-summary-moves-focus': (page) => page.locator('#club-submit').click(),
    'fan-club-name-error-associated': (page) => page.locator('#club-submit').click(),
    'pond-status-announced': (page) => page.locator('#pond-call').click()
  }

  for (const control of GOOD_EGGS) {
    test(`${control.id} has no axe-core violations`, async ({ page }) => {
      await page.goto(control.url)
      const selector = control.locators.find((locator) => locator.type === 'css').value
      await expect(page.locator(selector)).toHaveCount(1)

      expect(Boolean(CONTROL_SETUP[control.id]), control.id).toBe(control.interactionSteps.length > 0)
      if (CONTROL_SETUP[control.id]) await CONTROL_SETUP[control.id](page)
      await expect(page.locator(selector)).toBeVisible()

      expect((await runAxe(page, selector)).violations).toEqual([])
    })
  }
})

test.describe('Easter eggs on the answer sheet', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('steps/answers/')
  })

  test('lists every Easter egg with its identifier and fingerprint', async ({ page }) => {
    const section = page.locator('#easter-eggs')
    const ids = await section.locator('a[data-defect-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.defectId)
    )

    expect([...ids].sort()).toEqual(EGGS.map((egg) => egg.id).sort())

    const text = await section.innerText()
    for (const egg of EGGS) {
      expect(text, egg.id).toContain(egg.fingerprint.displayId)
      expect(text, egg.id).toContain(egg.title)
    }

    await expect(page.getByRole('heading', { level: 2, name: 'Easter eggs' })).toBeVisible()
    await expect(page.locator('main')).toContainText(`hides ${EGGS.length} Easter eggs`)
  })

  test('lists the good eggs as controls, not defects', async ({ page }) => {
    const section = page.locator('#easter-eggs')
    const ids = await section.locator('a[data-control-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.controlId)
    )

    expect([...ids].sort()).toEqual(GOOD_EGGS.map((control) => control.id).sort())
    await expect(page.getByRole('heading', { level: 3, name: 'Good eggs' })).toBeVisible()

    const defectIds = await page.locator('a[data-defect-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.defectId)
    )
    expect(defectIds.filter((id) => ids.includes(id))).toEqual([])
  })

  test('keeps the original 19 issues separate from the Easter eggs', async ({ page }) => {
    const inventory = readJson('docs/original-goose-issues.json')
    await expect(page.locator('#original-issues dt')).toHaveCount(inventory.issues.length)
    await expect(page.locator('#original-issues a[data-defect-id]')).toHaveCount(inventory.issues.length)

    const originalIds = await page.locator('#original-issues a[data-defect-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.defectId)
    )
    expect(new Set(originalIds).size).toBe(originalIds.length)
    expect([...originalIds].sort()).toEqual(inventory.issues.map((issue) => issue.id).sort())
    expect(originalIds.filter((id) => EGGS.some((egg) => egg.id === id))).toEqual([])
  })

  test('covers every WCAG 2.2 success criterion', async ({ page }) => {
    const criteria = readJson('data/wcag-22-success-criteria.json').criteria
    const items = page.locator('#wcag-coverage li[id^="sc-"]')
    await expect(items).toHaveCount(criteria.length)
    expect(criteria).toHaveLength(87)

    const coverage = await items.evaluateAll((elements) => elements.map((element) => ({
      id: element.id,
      failures: /Fails or may fail:/.test(element.textContent),
      specimen: /Specimen:/.test(element.textContent),
      disputedOrRelated: /Disputed:|Related, not failed:/.test(element.textContent),
      links: element.querySelectorAll('a[data-coverage-id]').length
    })))
    for (const item of coverage) expect(item.links, item.id).toBeGreaterThan(0)

    const withoutFailure = coverage.filter((item) => !item.failures).map((item) => item.id)
    expect(withoutFailure).toEqual(['sc-1-2-4', 'sc-1-2-9', 'sc-2-3-1', 'sc-2-3-2'])
    for (const id of withoutFailure) {
      expect(coverage.find((item) => item.id === id).specimen, id).toBe(true)
    }

    // The WCAG mapping review (docs/WCAG-MAPPING-REVIEW.md) left these three
    // with only disputed or related barriers. The sixth batch added a barrier
    // that fails each one, and the disputed and related ones are still listed.
    const added = { 'sc-2-4-1': 'club-menu-not-bypassable', 'sc-2-4-3': 'walk-button-focused-first', 'sc-3-3-2': 'walk-phone-boxes-unlabelled' }
    for (const [id, egg] of Object.entries(added)) {
      expect(coverage.find((item) => item.id === id).disputedOrRelated, id).toBe(true)
      await expect(page.locator(`#${id} a[data-coverage-id="${egg}"]`), id).toHaveCount(1)
    }
    await expect(page.locator('#sc-2-4-1')).toContainText('Disputed:')
    await expect(page.locator('#sc-2-4-1 a[data-coverage-id="pond-menu-not-bypassable"]')).toHaveCount(1)

    await expect(page.locator('#sc-4-1-1')).toContainText('removed in WCAG 2.2')
    await expect(page.locator('#sc-4-1-1 a[data-coverage-id="pond-markup-errors"]')).toHaveCount(1)
    await expect(page.locator('#wcag-coverage')).toContainText('83 of the 87 criteria')
    await expect(page.locator('#wcag-coverage')).not.toContainText('No barrier clearly fails')

    const known = new Set(readJson('data/known-defects.json').defects.map((defect) => defect.id))
    const linked = await page.locator('#wcag-coverage a[data-coverage-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.coverageId))
    expect(linked.filter((id) => !known.has(id))).toEqual([])
  })

  test('shows the WCAG 2.2 success criteria for each Easter egg', async ({ page }) => {
    for (const egg of EGGS) {
      const details = page.locator(`[id="egg-${egg.id}"] + dd .app-egg-criteria`)
      const text = (await details.allInnerTexts()).join(' ')
      if (!egg.wcag || egg.wcag.length === 0) {
        expect(text, egg.id).toContain('No WCAG 2.2 success criterion applies.')
        continue
      }
      for (const mapping of egg.wcag) expect(text, egg.id).toContain(`${mapping.criterion} `)
    }

    const playButton = page.locator('[id="egg-video-play-button-moves-when-pressed"] + dd')
    await expect(playButton).toContainText('related, not failed')
    await expect(playButton).toContainText('It does not fail any WCAG 2.2 success criterion.')
    await expect(page.locator('[id="egg-pond-markup-errors"] + dd')).toContainText('removed from WCAG 2.2')
  })

  test('adds an Easter-egg hunt to the worksheet', async ({ page }) => {
    await page.goto('steps/worksheet/')

    await expect(page.getByRole('heading', { level: 2, name: 'Easter egg hunt' })).toBeVisible()
    await expect(page.locator('main')).toContainText(`There are ${EGGS.length} more barriers hidden in the journey`)
  })
})
