import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { contrastRatio } from './support/exercise.js'
import { WCAG_TAGS } from './support/axe-tags.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const DEFECTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))
const CONTROLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-controls.json'), 'utf8'))
const AXE_PATH = path.join(ROOT, 'node_modules/axe-core/axe.min.js')

async function axe (page) {
  await page.addScriptTag({ path: AXE_PATH })
  return page.evaluate(async (tags) => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: tags }
    })
    return result.violations.map((violation) => violation.id)
  }, WCAG_TAGS)
}

test.describe('kestrel session availability', () => {
  test('keeps the colour-only availability indicator', async ({ page }) => {
    await page.goto('kestrel/index.html?path=beta')

    const key = page.locator('.availability-key')
    await expect(key).toContainText('Available')
    await expect(key).toContainText('Limited')
    await expect(key).toContainText('Full')

    const dots = page.locator('.availability-dot')
    await expect(dots).toHaveCount(6)
    for (let index = 0; index < 6; index += 1) {
      await expect(dots.nth(index)).toHaveAttribute('aria-hidden', 'true')
    }

    for (const id of ['#session-morning', '#session-afternoon', '#session-evening']) {
      const labelText = await page.locator(`label[for="${id.slice(1)}"]`).innerText()
      expect(labelText.toLowerCase()).not.toContain('available')
      expect(labelText.toLowerCase()).not.toContain('limited')
      expect(labelText.toLowerCase()).not.toContain('full')
    }

    expect(DEFECTS.defects.some((defect) => defect.id === 'kestrel-session-availability-colour-only')).toBe(true)
  })
})

test.describe('kestrel inactive receipt', () => {
  test('keeps the receipt genuinely inactive', async ({ page }) => {
    await page.goto('kestrel/confirmation.html?path=beta')

    const button = page.locator('#download-receipt')
    await expect(button).toBeVisible()
    await expect(button).toBeDisabled()
    await expect(button).toHaveAccessibleName('Download receipt (available after your visit)')

    await page.evaluate(() => document.getElementById('download-receipt').focus())
    expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('download-receipt')

    expect(CONTROLS.controls.some((control) => control.id === 'kestrel-inactive-receipt')).toBe(true)
  })

  test('keeps the low-contrast disabled styling but no contrast failure', async ({ page }) => {
    await page.goto('kestrel/confirmation.html?path=beta')

    const button = page.locator('#download-receipt')
    const colours = await button.evaluate((element) => {
      const style = getComputedStyle(element)
      return { foreground: style.color, background: style.backgroundColor }
    })

    const ratio = await contrastRatio(page, colours.foreground, colours.background)
    expect(ratio).toBeLessThan(4.5)
    expect(await axe(page)).toEqual([])
  })
})
