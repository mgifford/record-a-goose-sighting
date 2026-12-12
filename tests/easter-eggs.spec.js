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
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { performInteractions } from '../scripts/lib/defects/verify.mjs'
import { contrastRatio } from './support/exercise.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const SPEC_FILE = 'tests/easter-eggs.spec.js'
const SPEC_SOURCE = fs.readFileSync(path.join(ROOT, SPEC_FILE), 'utf8')
const AXE_PATH = path.join(ROOT, 'node_modules/axe-core/axe.min.js')
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']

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

async function runAxe (page, selector) {
  await page.evaluate(() => document.fonts.ready)
  await page.addScriptTag({ path: AXE_PATH })

  return page.evaluate(async ({ selector, tags }) => {
    const result = await window.axe.run(selector, { runOnly: { type: 'tag', values: tags } })
    const ids = (list) => list.map((rule) => rule.id).sort()
    return { violations: ids(result.violations), incomplete: ids(result.incomplete), passes: ids(result.passes) }
  }, { selector, tags: AXE_TAGS })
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

  test('keeps the default arrow cursor on the V formation link', async ({ page }) => {
    const guide = page.locator('#goose-fact a')

    await expect(guide).toHaveText('Read about V formations')
    await guide.hover()
    expect(await computed(guide, 'cursor')).toBe('default')

    const otherCursors = await page.locator('a[href]').evaluateAll((links) =>
      links
        .filter((link) => !link.closest('#goose-fact') && link.getClientRects().length > 0)
        .map((link) => getComputedStyle(link).cursor)
    )
    expect(otherCursors.length).toBeGreaterThan(0)
    expect(new Set(otherCursors)).toEqual(new Set(['pointer']))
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
    // this tranche.
    const byPage = new Map()
    for (const record of [...EGGS, ...GOOD_EGGS]) {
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
    const observation = egg.detection.observed.find((entry) => entry.engine === 'axe-core')

    test(`${egg.id} matches its recorded axe-core observation`, async ({ page }) => {
      expect(observation, `${egg.id} has no axe-core observation`).toBeTruthy()

      await page.goto(egg.url)
      const selector = egg.locators.find((locator) => locator.type === 'css').value
      await expect(page.locator(selector)).toHaveCount(1)

      // An egg that only appears after an interaction is scanned in the state
      // its observation records.
      expect(observation.interactionState === 'default page state', egg.id)
        .toBe((egg.interactionSteps || []).length === 0)
      await performInteractions(page, egg)

      const result = await runAxe(page, selector)
      if (observation.result === 'detected') {
        expect(result.violations).toContain(observation.ruleId)
      } else if (observation.result === 'inconclusive') {
        expect(result.incomplete).toContain(observation.ruleId)
        expect(result.violations).not.toContain(observation.ruleId)
      } else if (observation.ruleId) {
        expect(result.violations).not.toContain(observation.ruleId)
        expect(result.passes).toContain(observation.ruleId)
      } else {
        expect(result.violations).toEqual([])
      }
    })
  }

  // Control interaction steps are written for people, so the tests that need
  // one say how to reach the state here.
  const CONTROL_SETUP = {
    'fan-club-error-summary-moves-focus': (page) => page.locator('#club-submit').click(),
    'fan-club-name-error-associated': (page) => page.locator('#club-submit').click()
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
    await expect(page.locator('#original-issues dt')).toHaveCount(19)
    await expect(page.locator('#original-issues a[data-defect-id]')).toHaveCount(19)

    const originalIds = await page.locator('#original-issues a[data-defect-id]').evaluateAll((links) =>
      links.map((link) => link.dataset.defectId)
    )
    expect(originalIds.filter((id) => EGGS.some((egg) => egg.id === id))).toEqual([])
  })

  test('adds an Easter-egg hunt to the worksheet', async ({ page }) => {
    await page.goto('steps/worksheet/')

    await expect(page.getByRole('heading', { level: 2, name: 'Easter egg hunt' })).toBeVisible()
    await expect(page.locator('main')).toContainText(`There are ${EGGS.length} more barriers hidden in the journey`)
  })
})
