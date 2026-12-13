/**
 * Preserves the preference-specific defects.
 *
 * Each test asserts the defective behaviour and, where one exists, the
 * correctly implemented counterpart. Preference defects are state and
 * environment dependent: a default-state scan is not evidence that the themed
 * or reduced-motion states are usable.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'
import { WCAG_AND_BEST_PRACTICE_TAGS } from './support/axe-tags.js'

const AXE_SOURCE = fs.readFileSync(path.resolve(import.meta.dirname, '../node_modules/axe-core/axe.min.js'), 'utf8')
const AXE_TAGS = WCAG_AND_BEST_PRACTICE_TAGS

async function scan (page) {
  await page.addScriptTag({ content: AXE_SOURCE })
  return page.evaluate(async (tags) => {
    const result = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } })
    return result.violations.map((violation) => violation.id).sort()
  }, AXE_TAGS)
}

function relativeLuminance (colour) {
  const channels = colour.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number)
    .map((value) => value / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrastRatio (foreground, background) {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)]
    .sort((first, second) => second - first)
  return (lighter + 0.05) / (darker + 0.05)
}

test.describe('display settings', () => {
  test('ignores a dark system colour scheme when no choice has been saved', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('lab/preferences/display-settings/')

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)')
    await expect(page.getByRole('radio', { name: /system/i })).toHaveCount(0)
  })

  test('renders the saved-settings link below the text contrast minimum in the dark theme', async ({ page }) => {
    await page.goto('lab/preferences/display-settings/')
    await page.locator('#theme-dark').check()

    const link = page.locator('#storage-help')
    const colour = await link.evaluate((element) => getComputedStyle(element).color)
    const background = await page.locator('.settings-panel').evaluate((element) => getComputedStyle(element).backgroundColor)

    expect(contrastRatio(colour, background)).toBeLessThan(4.5)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })

  test('truncates a theme label when the extra large text preset is applied', async ({ page }) => {
    await page.goto('lab/preferences/display-settings/')
    const label = page.locator('.theme-option-label').first()

    const before = await label.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }))
    expect(before.scroll).toBeLessThanOrEqual(before.client + 1)

    await page.selectOption('#text-size', 'x-large')

    const after = await label.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }))
    expect(after.scroll).toBeGreaterThan(after.client + 40)
  })

  test('default state produces no automated findings', async ({ page }) => {
    await page.goto('lab/preferences/display-settings/')
    expect(await scan(page)).toEqual([])
  })

  test('automation only reports the contrast failure after the dark theme is applied', async ({ page }) => {
    await page.goto('lab/preferences/display-settings/')
    await page.locator('#theme-dark').check()

    expect(await scan(page)).toContain('color-contrast')
  })
})

test.describe('Web Component display preferences', () => {
  test('exposes a preference control whose accessible name does not contain its visible text', async ({ page }) => {
    await page.goto('lab/preferences/web-component/')
    const host = page.locator('#site-preferences')
    const reset = host.locator('#reset-display-preferences')

    await expect(reset).toHaveText('Reset display preferences')
    await expect(reset).toHaveAttribute('aria-label', 'Accessibility settings')
    await expect(page.getByRole('button', { name: 'Accessibility settings' })).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Reset display preferences' })).toHaveCount(0)
  })

  test('loses hint contrast when the component dark theme is selected', async ({ page }) => {
    await page.goto('lab/preferences/web-component/')
    const host = page.locator('#site-preferences')
    await host.locator('#theme-dark').check()

    const colour = await host.locator('#saved-hint').evaluate((element) => getComputedStyle(element).color)
    const background = await host.locator('.panel').evaluate((element) => getComputedStyle(element).backgroundColor)

    expect(contrastRatio(colour, background)).toBeLessThan(4.5)
    await expect(host).toHaveAttribute('data-resolved-theme', 'dark')
  })

  test('resolves the system colour scheme once and does not follow a later change', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('lab/preferences/web-component/')
    const host = page.locator('#site-preferences')

    await expect(host).toHaveAttribute('data-resolved-theme', 'light')

    await page.emulateMedia({ colorScheme: 'dark' })

    expect(await page.evaluate(() => window.matchMedia('(prefers-color-scheme: dark)').matches)).toBe(true)
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(11, 18, 32)')
    await expect(host).toHaveAttribute('data-resolved-theme', 'light')
    expect(await host.locator('.panel').evaluate((element) => getComputedStyle(element).backgroundColor)).toBe('rgb(255, 255, 255)')
  })

  test('default state is reported as a label mismatch inside the shadow root', async ({ page }) => {
    await page.goto('lab/preferences/web-component/')
    expect(await scan(page)).toContain('label-content-name-mismatch')
  })

  test('the shadow-root contrast failure appears only after the dark theme is applied', async ({ page }) => {
    await page.goto('lab/preferences/web-component/')
    expect(await scan(page)).not.toContain('color-contrast')

    await page.locator('#site-preferences').locator('#theme-dark').check()
    expect(await scan(page)).toContain('color-contrast')
  })
})

test.describe('motion settings', () => {
  test('keeps auto-advancing when the system reduced-motion preference is active', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('lab/preferences/motion/')

    expect(await page.locator('#motion-badge .dot').evaluate((element) => getComputedStyle(element).animationName)).toBe('none')

    const before = await page.locator('#recent-carousel .slide:not([hidden]) h3').textContent()
    await page.waitForTimeout(3400)
    const after = await page.locator('#recent-carousel .slide:not([hidden]) h3').textContent()

    expect(after).not.toBe(before)
    await expect(page.getByRole('button', { name: /pause|stop/i })).toHaveCount(0)
  })

  test('keeps auto-advancing after the site reduce-motion setting is selected', async ({ page }) => {
    await page.goto('lab/preferences/motion/')
    await page.selectOption('#motion', 'reduce')

    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce')
    expect(await page.locator('#motion-badge .dot').evaluate((element) => getComputedStyle(element).animationName)).toBe('none')

    const before = await page.locator('#recent-carousel .slide:not([hidden]) h3').textContent()
    await page.waitForTimeout(3400)
    const after = await page.locator('#recent-carousel .slide:not([hidden]) h3').textContent()

    expect(after).not.toBe(before)
  })

  test('default state produces no automated findings', async ({ page }) => {
    await page.goto('lab/preferences/motion/')
    expect(await scan(page)).toEqual([])
  })
})
