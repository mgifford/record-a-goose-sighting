/**
 * Renders the raster images used by the Easter eggs.
 *
 *   - app/assets/images/canada-flag.png: the SVG flag rasterised at twice its
 *     inline size, so the PNG and SVG versions look the same on the page.
 *   - app/assets/images/start-time-note.png: a sentence drawn as an image so
 *     that it looks like the body text around it.
 *
 * The sentence is drawn in Arial (Liberation Sans where Arial is not
 * installed), 19px on a 25px line, in the GOV.UK text colour, to match the
 * body text. The page's own font stack prefers Helvetica Neue, so on some
 * systems the image differs slightly from live text. That is a realistic
 * property of images of text, not an accident to correct.
 *
 * The images are committed. Run this only to change them:
 *
 *   node scripts/art/make-easter-egg-images.mjs
 *
 * The screenshots are then reduced to a 16-colour palette with
 * scripts/art/quantise-png.py, which needs Python 3 and Pillow.
 * Set CHROMIUM_PATH if Playwright's own browser build is not installed.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const IMAGES = path.join(ROOT, 'app/assets/images')

const TIME_NOTE_TEXT = 'It takes about 3 minutes to record a sighting.'

async function main () {
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  )
  const page = await browser.newPage({ deviceScaleFactor: 2 })

  const flag = fs.readFileSync(path.join(IMAGES, 'canada-flag.svg'), 'utf8')
  await page.setContent(`<!doctype html><style>body{margin:0}svg{display:block}</style>${flag}`)
  await page.locator('svg').screenshot({
    path: path.join(IMAGES, 'canada-flag.png'),
    omitBackground: true
  })

  await page.setContent(`<!doctype html>
    <style>
      body { margin: 0; }
      span {
        display: inline-block;
        font: 400 19px/25px Arial, "Liberation Sans", sans-serif;
        color: #0b0c0c;
        white-space: nowrap;
      }
    </style>
    <span>${TIME_NOTE_TEXT}</span>`)

  const note = page.locator('span')
  const box = await note.boundingBox()
  await note.screenshot({
    path: path.join(IMAGES, 'start-time-note.png'),
    omitBackground: true
  })

  await browser.close()

  execFileSync('python3', [
    path.join(ROOT, 'scripts/art/quantise-png.py'),
    path.join(IMAGES, 'canada-flag.png'),
    path.join(IMAGES, 'start-time-note.png')
  ], { stdio: 'inherit' })

  console.log('Wrote app/assets/images/canada-flag.png (64 x 32 CSS pixels at 2x)')
  console.log(`Wrote app/assets/images/start-time-note.png (${Math.ceil(box.width)} x ${Math.ceil(box.height)} CSS pixels at 2x)`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
