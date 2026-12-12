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

  for (const control of GOOD_EGGS) {
    test(`${control.id} has no axe-core violations`, async ({ page }) => {
      await page.goto(control.url)
      const selector = control.locators.find((locator) => locator.type === 'css').value
      await expect(page.locator(selector)).toHaveCount(1)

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
