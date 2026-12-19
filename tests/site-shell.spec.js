import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { classificationForRoute } from '../scripts/lib/site.mjs'
import { axeViolations } from './support/axe.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')

const SHELL_ROUTES = [
  { path: '', heading: 'One website. Many different experiences.' },
  { path: 'explore/', heading: 'Explore fictional wildlife' },
  { path: 'explore/statistics/', heading: 'Wildlife statistics' },
  { path: 'journeys/', heading: 'User journeys' },
  { path: 'learn/', heading: 'Learn about accessibility testing' },
  { path: 'results/', heading: 'Independent test results' },
  { path: 'reference/', heading: 'Reference' },
  { path: 'search/', heading: 'Search' },
  { path: 'settings/', heading: 'Accessibility settings' }
]

test.describe('accessible shared site shell', () => {
  test('provides one primary navigation with a current page', async ({ page }) => {
    await page.goto('explore/statistics/')

    const nav = page.getByRole('navigation', { name: 'Primary' })
    await expect(nav).toBeVisible()

    for (const label of ['Home', 'Explore', 'User journeys', 'Laboratory', 'Learn', 'Test results', 'Reference']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible()
    }

    await expect(nav.getByRole('link', { name: 'Explore', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('navigation', { name: 'Site tools' }).getByRole('link', { name: 'Search' })).toBeVisible()
  })

  test('moves focus to main content from the skip link', async ({ page }) => {
    await page.goto('explore/statistics/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#main-content')).toBeFocused()
  })

  test('keeps every shell route free of WCAG A and AA automated findings', async ({ page }) => {
    for (const route of SHELL_ROUTES) {
      await page.goto(route.path)
      await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeVisible()
      expect(await axeViolations(page), route.path).toEqual([])
    }
  })

  test('does not overflow at 320 CSS pixels', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })

    for (const route of ['', 'explore/statistics/', 'journeys/', 'search/', 'reference/']) {
      await page.goto(route)
      const width = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth
      }))
      expect(width.scroll, route).toBeLessThanOrEqual(width.client + 1)
    }
  })

  test('persists an explicit appearance and returns to system appearance', async ({ page }) => {
    await page.goto('settings/')
    await page.getByRole('radio', { name: /Dark appearance/ }).check()
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark')
    await expect(page.locator('#appearance-status')).toContainText('Dark appearance selected')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark')
    await expect(page.getByRole('radio', { name: /Dark appearance/ })).toBeChecked()

    await page.getByRole('radio', { name: /System appearance/ }).check()
    await expect(page.locator('html')).not.toHaveAttribute('data-appearance', 'dark')
    await expect(page.locator('#appearance-status')).toContainText('Appearance now follows')
  })

  test('keeps navigation and content available in forced colours and reduced motion', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
    await page.goto('explore/statistics/')

    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Wildlife statistics' })).toBeVisible()
    await expect(page.locator('#statistics-chart')).toBeVisible()
    await expect(page.getByRole('table', { name: /Monthly recorded sightings/ })).toBeVisible()
  })

  test('keeps the laboratory navigation aligned with the shared destinations', async ({ page }) => {
    await page.goto('lab/')
    const nav = page.getByRole('navigation', { name: 'Primary' })
    for (const label of ['Home', 'Explore', 'User journeys', 'Laboratory', 'Learn', 'Test results', 'Reference']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible()
    }
    const tools = page.getByRole('navigation', { name: 'Site tools' })
    for (const label of ['Search', 'Accessibility settings']) {
      await expect(tools.getByRole('link', { name: label, exact: true })).toBeVisible()
    }
    await expect(nav.getByRole('link', { name: 'Laboratory', exact: true })).toHaveAttribute('aria-current', 'page')
  })

  test('keeps charts and tables available when JavaScript is disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('explore/statistics/')

    await expect(page.getByRole('heading', { level: 1, name: 'Wildlife statistics' })).toBeVisible()
    await expect(page.getByRole('table', { name: /Monthly recorded sightings/ })).toBeVisible()
    await expect(page.locator('#statistics-chart')).toBeVisible()
    await context.close()
  })

  test('gives every non-isolated page the same primary navigation', () => {
    const navigation = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site/navigation.json'), 'utf8'))
    const classifications = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site/page-classifications.json'), 'utf8'))
    const expectedLabels = navigation.primary.map((item) => item.label)
    const files = []

    function walk (directory) {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const full = path.join(directory, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (entry.name.endsWith('.html')) files.push(full)
      }
    }
    walk(DIST)

    let nonIsolated = 0
    let isolated = 0

    for (const file of files) {
      const relative = path.relative(DIST, file).replaceAll(path.sep, '/')
      const route = relative === 'index.html'
        ? ''
        : relative.endsWith('/index.html')
          ? relative.slice(0, -'index.html'.length)
          : relative
      const classification = classificationForRoute(classifications, route)
      expect(classification, route).not.toBeNull()
      const html = fs.readFileSync(file, 'utf8')
      const nav = html.match(/<nav\b[^>]*\baria-label="Primary"[^>]*>([\s\S]*?)<\/nav>/)

      if (classification === 'isolated-fixture') {
        isolated += 1
        expect(nav, route).toBeNull()
        continue
      }

      nonIsolated += 1
      expect(nav, route).not.toBeNull()
      expect((html.match(/aria-label="Primary"/g) || []).length, route).toBe(1)
      expect(html, route).toContain('data-shared-navigation')

      const labels = [...nav[1].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
        .map((link) => link[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      expect(labels, route).toEqual(expectedLabels)
    }

    expect(nonIsolated).toBeGreaterThan(100)
    expect(isolated).toBeGreaterThan(20)
  })

  test('keeps the shared header within a 320 pixel viewport on services and exercise pages', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    for (const route of ['steps/start/', 'steps/answers/', 'resources/', 'reading-levels/', 'lab/', 'hedgehog/', 'kestrel/', 'defects/']) {
      await page.goto(route)
      const width = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth
      }))
      expect(width.scroll, route).toBeLessThanOrEqual(width.client + 1)
    }
  })

  test('publishes an explicit page-classification and exemption manifest', async ({ request }) => {
    const response = await request.get('manifests/page-classifications.json')
    expect(response.status()).toBe(200)
    const manifest = await response.json()

    expect(manifest.schemaVersion).toBe('page-classifications/1')
    expect(manifest.routes.some((route) => route.classification === 'infrastructure')).toBe(true)
    expect(manifest.routes.some((route) => route.classification === 'mixed-environment')).toBe(true)
    expect(manifest.routes.some((route) => route.classification === 'isolated-fixture')).toBe(true)
    expect(manifest.exemptions.some((exemption) => exemption.scope === 'isolated-fixture')).toBe(true)
  })

  test('survives WCAG text spacing overrides without hiding content', async ({ page }) => {
    await page.goto('explore/statistics/')
    await page.addStyleTag({
      content: `
        * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
        p { margin-bottom: 2em !important; }
      `
    })

    await expect(page.getByRole('table', { name: /Monthly recorded sightings/ })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Wildlife statistics' })).toBeVisible()

    const width = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }))
    expect(width.scroll).toBeLessThanOrEqual(width.client + 1)
  })

  test('keeps the shell free of automated findings in dark appearance', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('explore/statistics/')
    await expect(page.getByRole('heading', { level: 1, name: 'Wildlife statistics' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
  })

  test('states that the playground is fictional and not a government service', async ({ page }) => {
    await page.goto('')
    await expect(page.getByText('Research environment:')).toBeVisible()
    await expect(page.getByText('Not a government service.', { exact: false })).toBeVisible()
    await expect(page.getByRole('contentinfo')).toContainText('MIT-licensed')
  })
})
