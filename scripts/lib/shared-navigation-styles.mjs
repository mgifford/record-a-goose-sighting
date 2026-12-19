/**
 * Compiles the shared header stylesheet for either the final site or the
 * intermediate laboratory build. The laboratory manifest hashes linked assets,
 * so the file must exist in dist-lab before the manifest is generated.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as sass from 'sass'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function compileSharedNavigationStyles (targetDirectory) {
  const entry = path.join(ROOT, 'app/assets/sass/shared-navigation.scss')
  const result = sass.compile(entry, {
    loadPaths: [ROOT],
    style: 'expanded',
    quietDeps: true,
    silenceDeprecations: ['import']
  })

  const expectedSelectors = ['.goose-header', '.goose-nav', '.goose-skip-link', '@media (forced-colors: active)']
  for (const selector of expectedSelectors) {
    if (!result.css.includes(selector)) {
      throw new Error(`Compiled shared navigation stylesheet is missing required rule: ${selector}`)
    }
  }

  const destination = path.join(targetDirectory, 'public/stylesheets/shared-navigation.css')
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, result.css)

  return { bytes: Buffer.byteLength(result.css) }
}
