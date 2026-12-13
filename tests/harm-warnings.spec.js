import { test, expect } from '@playwright/test'

/**
 * Warnings before pages and actions that might cause harm. The warnings are
 * surrounding UI: they must come before the hazard, and they must not remove
 * or work around the barrier they describe. See "Fifth batch: harm warnings
 * and the goose walk" in docs/EASTER-EGGS.md.
 */

// Element `first` comes before element `second` in the document.
async function comesBefore (page, first, second) {
  return page.evaluate(([a, b]) => {
    const one = document.querySelector(a)
    const two = document.querySelector(b)
    return Boolean(one && two && (one.compareDocumentPosition(two) & Node.DOCUMENT_POSITION_FOLLOWING))
  }, [first, second])
}

async function expectGovukWarning (page, selector, text) {
  const warning = page.locator(selector)
  await expect(warning).toHaveClass(/govuk-warning-text/)
  await expect(warning).toBeVisible()
  await expect(warning.locator('.govuk-warning-text__assistive')).toHaveText('Warning')
  await expect(warning.locator('.govuk-warning-text__icon')).toHaveAttribute('aria-hidden', 'true')
  await expect(warning).toContainText(text)
}

test.describe('harm warnings', () => {
  test('the instructions list every hazard by page in a warning', async ({ page }) => {
    await page.goto('')
    await expectGovukWarning(page, '#hazard-warning', 'Some pages move, make sound or take over your keyboard.')
    expect(await comesBefore(page, '#hazard-warning', '#hazard-list')).toBe(true)
    expect(await comesBefore(page, '#hazard-list', 'a.govuk-button--start')).toBe(true)

    const items = page.locator('#hazard-list > li')
    await expect(items).toHaveCount(6)
    for (const name of ['Confirmation page:', 'Goose facts:', 'Hinterland film:', 'Goose pond:', 'Fan club form:']) {
      await expect(page.locator('#hazard-list')).toContainText(name)
    }
    await expect(items.last()).toHaveText('Nothing on the site flashes.')
  })

  test('check your answers warns about the looping animation before Continue', async ({ page }) => {
    await page.goto('steps/check-your-answers/')
    await expectGovukWarning(page, '#animation-warning', 'loops and cannot be paused')
    expect(await comesBefore(page, '#animation-warning', 'form[action$="steps/end/"] button')).toBe(true)

    // The barrier stays: the animation still loops with no control.
    await page.goto('steps/end/')
    await expect(page.locator('img[src$="goose-celebration.gif"]')).toHaveCount(1)
    await expect(page.locator('main button, main [role="button"]')).toHaveCount(0)
  })

  test('links into the facts, film and pond pages name the hazard', async ({ page }) => {
    await page.goto('steps/end/')
    await expect(page.locator('#meet-the-neighbours')).toContainText('(pictures move as you scroll)')
    await expect(page.locator('#goose-pond-link a')).toContainText('(with sounds and pop-ups)')

    await page.goto('steps/goose-facts/')
    await expect(page.locator('#goose-video-link a')).toContainText('(this page plays sound)')
  })

  test('the facts page warns before the moving pictures', async ({ page }) => {
    await page.goto('steps/goose-facts/')
    await expectGovukWarning(page, '#motion-warning', 'Animals run across this page as you scroll.')
    expect(await comesBefore(page, '#motion-warning', '#goose-parade')).toBe(true)
  })

  test('the film page warns about the sound, which still plays', async ({ page }) => {
    await page.goto('steps/goose-video/')
    await expectGovukWarning(page, '#sound-warning', 'There is no way to stop it on this page.')
    expect(await comesBefore(page, '#sound-warning', '#film')).toBe(true)
    await expect(page.locator('#film-chorus')).toHaveAttribute('autoplay', '')
  })

  test('the pond page warns without saying how to leave the game', async ({ page }) => {
    await page.goto('steps/goose-pond/')
    await expectGovukWarning(page, '#pond-warning', 'A keyboard game on this page can keep your focus inside it.')
    expect(await comesBefore(page, '#pond-warning', '#pond-go')).toBe(true)
    expect(await comesBefore(page, '#pond-warning', '#pond-chase-start')).toBe(true)

    // Saying how to leave the game would satisfy 2.1.2 and remove the barrier.
    const warnings = await page.locator('main').innerText()
    expect(warnings).not.toMatch(/\bpress (the )?H\b/i)
    expect(warnings).not.toMatch(/three times|3 times|reload/i)
    await expect(page.locator('#pond-popup')).toHaveAttribute('role', 'alertdialog')
  })

  for (const [url, hazard] of [
    ['lab/preferences/motion/', '#motion-badge'],
    ['lab/preferences/reduced-motion/', '#motion-safe']
  ]) {
    test(`${url} warns before its moving symbols`, async ({ page }) => {
      await page.goto(url)
      await expect(page.locator('#motion-warning')).toContainText('Warning:')
      await expect(page.locator('#motion-warning')).toContainText('spin')
      expect(await comesBefore(page, '#motion-warning', hazard)).toBe(true)
    })
  }
})
