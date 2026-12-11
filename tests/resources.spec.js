import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { BASE_PATH } from './support/exercise.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const RESOURCES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/resources.json'), 'utf8'))
const DEFECTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))
const CONTROLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-controls.json'), 'utf8'))

const KNOWN_IDS = new Set([
  ...DEFECTS.defects.map((defect) => defect.id),
  ...CONTROLS.controls.map((control) => control.id)
])

test.describe('resources page generation', () => {
  test('is served at the project base path with a title and heading', async ({ page, request }) => {
    const response = await request.get('resources/')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/html')

    await page.goto('resources/')
    await expect(page).toHaveTitle('Accessibility learning resources and test sites - Record a goose sighting')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Accessibility learning resources and test sites')
  })

  test('is discoverable from the home page, laboratory index and answer page', async ({ page }) => {
    for (const [route, linkName] of [
      ['', 'Accessibility learning resources'],
      ['lab/', 'Accessibility resources'],
      ['steps/answers/', 'Accessibility learning resources and test sites']
    ]) {
      await page.goto(route)
      await expect(page.getByRole('link', { name: linkName, exact: true })).toHaveAttribute('href', /resources\/$/)
    }
  })

  test('keeps every internal link and image inside the published base path', async ({ page }) => {
    await page.goto('resources/')

    const internal = await page.locator('a[href^="/"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href'))
    )
    for (const href of internal) {
      expect(href.startsWith(BASE_PATH), href).toBe(true)
    }

    const images = await page.locator('img').evaluateAll((items) =>
      items.map((item) => item.getAttribute('src'))
    )
    for (const source of images) {
      expect(source.startsWith(BASE_PATH), source).toBe(true)
    }
  })

  test('features Selfthinker before the other resources', async ({ page }) => {
    await page.goto('resources/')

    const featured = page.locator('.app-resource-featured')
    const firstGroup = page.locator('.app-resource-group').first()

    await expect(featured).toBeVisible()
    await expect(featured).toContainText('Selfthinker')
    await expect(featured.getByRole('link', { name: 'Intentionally inaccessible websites' })).toHaveAttribute(
      'href',
      'https://gist.github.com/selfthinker/4cd7ed16ac2f0fedfc31b8032a1a1d71'
    )

    const featuredBox = await featured.boundingBox()
    const groupBox = await firstGroup.boundingBox()
    expect(featuredBox.y).toBeLessThan(groupBox.y)
  })

  test('renders every catalogue resource with its attribution and verification metadata', async ({ page }) => {
    await page.goto('resources/')

    await expect(page.locator('.app-resource-card[data-resource-id]')).toHaveCount(RESOURCES.resources.length)

    for (const resource of RESOURCES.resources) {
      const card = page.locator(`.app-resource-card[data-resource-id="${resource.id}"]`)
      await expect(card).toHaveCount(1)
      await expect(card.getByRole('link', { name: resource.title, exact: true })).toHaveAttribute('href', resource.url)
      await expect(card).toContainText(resource.attribution)
      await expect(card).toContainText(`Verified ${resource.verifiedOn}`)
    }
  })

  test('records availability, verification date and attribution for every external resource', () => {
    const entries = [RESOURCES.featured, ...RESOURCES.resources, ...RESOURCES.relatedProjects]
    const urls = new Set()

    for (const entry of entries) {
      expect(entry.url, entry.id).toMatch(/^https?:\/\//)
      expect(urls.has(entry.url), `${entry.id} duplicates ${entry.url}`).toBe(false)
      urls.add(entry.url)
      expect(entry.verifiedOn, entry.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(['verified', 'unverified', 'unavailable']).toContain(entry.availability)
      expect(entry.attribution, entry.id).toBeTruthy()
      if (entry.availability !== 'verified') expect(entry.notes, entry.id).toBeTruthy()
      if (entry.license === null) expect(entry.licenseUrl, entry.id).toBeNull()
    }
  })

  test('records every new defect and control in the answer keys', async () => {
    const defectIds = new Set(DEFECTS.defects.map((defect) => defect.id))
    const controlIds = new Set(CONTROLS.controls.map((control) => control.id))

    for (const id of [
      'resources-misleading-illustration-alt',
      'resources-ambiguous-more-link',
      'kestrel-session-availability-colour-only'
    ]) {
      expect(defectIds.has(id), id).toBe(true)
    }

    for (const id of [
      'resources-decorative-goose',
      'resources-native-disclosure',
      'resources-labelled-filter',
      'resources-filter-status',
      'kestrel-inactive-receipt',
      'resources-inline-resource-link'
    ]) {
      expect(controlIds.has(id), id).toBe(true)
    }
  })

  test('does not expose answer-key identifiers or conclusions in the target markup', async ({ page }) => {
    await page.goto('resources/')

    const ids = await page.locator('[id]').evaluateAll((elements) => elements.map((element) => element.id))
    expect(ids.filter((id) => KNOWN_IDS.has(id))).toEqual([])
    await expect(page.locator('[data-defect], [data-control]')).toHaveCount(0)

    const text = await page.locator('main').innerText()
    expect(text.toLowerCase()).not.toContain('misleading alternative')
    expect(text.toLowerCase()).not.toContain('colour-only')
    expect(text.toLowerCase()).not.toContain('false positive')
    expect(text.toLowerCase()).not.toContain('expected outcome')
  })
})

test.describe('resources page accessibility patterns', () => {
  test('keeps the decorative illustration out of the accessibility tree', async ({ page }) => {
    await page.goto('resources/')

    const image = page.locator('#resources-hero-illustration')
    await expect(image).toHaveAttribute('alt', '')
    expect(await image.getAttribute('alt')).toBe('')
  })

  test('preserves the misleading alternative on the community illustration', async ({ page }) => {
    await page.goto('resources/')

    const image = page.locator('#resources-community-network')
    await expect(image).toHaveAttribute('alt', 'A photograph of a goose standing beside a pond')
    await expect(page.locator('#resources-community-collections')).toContainText('Community resource collections')
  })

  test('records the context-dependent link text', async ({ page }) => {
    await page.goto('resources/')

    const link = page.locator('#community-more')
    await expect(link).toHaveText('More')
    await expect(link).toHaveAttribute('href', 'https://dequeuniversity.com/demo')

    const context = await page.locator('.app-resource-featured').innerText()
    expect(context).toContain('Deque University demo sites')
  })

  test('names the filter through its visible label', async ({ page }) => {
    await page.goto('resources/')

    const input = page.getByRole('searchbox', { name: 'Filter resources by title, description or attribution' })
    await expect(input).toHaveCount(1)
    await expect(input).toHaveAttribute('aria-labelledby', 'resource-filter-label')
    await expect(page.locator('#resource-filter-label')).toHaveText('Filter resources by title, description or attribution')
  })

  test('announces the filter count without moving focus', async ({ page }) => {
    await page.goto('resources/')

    const input = page.getByRole('searchbox', { name: 'Filter resources by title, description or attribution' })
    const status = page.locator('#resource-filter-status')

    await expect(status).toHaveText(`Showing all ${RESOURCES.resources.length} resources.`)
    await expect(status).toHaveAttribute('role', 'status')
    await expect(status).toHaveAttribute('aria-live', 'polite')

    await input.fill('Atomic')
    await expect(status).toHaveText(`Showing 2 of ${RESOURCES.resources.length} resources.`)
    await expect(page.locator('.app-resource-card[data-resource-id]:visible')).toHaveCount(2)
    await expect(input).toBeFocused()

    await page.getByRole('button', { name: 'Clear filter' }).click()
    await expect(status).toHaveText(`Showing all ${RESOURCES.resources.length} resources.`)
    await expect(input).toBeFocused()
  })

  test('keeps the native disclosure keyboard operable', async ({ page }) => {
    await page.goto('resources/')

    const details = page.locator('#resources-about')
    const summary = details.locator('summary')

    await expect(details).not.toHaveAttribute('open', '')
    await summary.focus()
    await page.keyboard.press('Enter')
    expect(await details.evaluate((element) => element.open)).toBe(true)
    await page.keyboard.press('Enter')
    expect(await details.evaluate((element) => element.open)).toBe(false)
  })

  test('records the inline target-size exception', async ({ page }) => {
    await page.goto('resources/')

    const link = page.locator('.resource-inline-link')
    await expect(link).toHaveCount(1)
    await expect(link).toHaveText('W3C ACT Rules')

    const box = await link.boundingBox()
    const display = await link.evaluate((element) => getComputedStyle(element).display)
    const context = await link.evaluate((element) => element.parentElement.textContent)

    expect(box.height).toBeGreaterThan(0)
    expect(box.width).toBeGreaterThan(0)
    expect(display).toBe('inline')
    expect(context).toContain('W3C ACT Rules')
  })

  test('matches the resources page against the registered control and defect records', async () => {
    const controlIds = new Set(CONTROLS.controls.map((control) => control.id))
    expect(controlIds.has('resources-decorative-goose')).toBe(true)
    expect(controlIds.has('resources-native-disclosure')).toBe(true)
    expect(controlIds.has('resources-labelled-filter')).toBe(true)
    expect(controlIds.has('resources-filter-status')).toBe(true)
    expect(controlIds.has('resources-inline-resource-link')).toBe(true)
  })
})
