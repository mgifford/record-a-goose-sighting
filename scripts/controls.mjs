#!/usr/bin/env node
/**
 * Known-controls command line interface.
 *
 *   npm run controls:generate     rewrite the control registry and answer key
 *   npm run controls:validate     validate the registry without writing
 *   npm run controls:check-sync   fail when committed output has drifted
 *   npm run controls:coverage     print the control summary
 *
 * Conforming controls are intentionally separate from known-defects/1. They
 * must never be counted as accessibility failures.
 */
import fs from 'node:fs'
import path from 'node:path'

import { validateAgainstSchema } from './lib/json-schema.mjs'
import {
  CATALOGUE_PATH,
  MANIFEST_PATH,
  MARKDOWN_PATH,
  PUBLISHED_JSON_PATH,
  PUBLISHED_SCHEMA_PATH,
  REGISTRY_PATH,
  ROOT,
  SCHEMA_PATH,
  buildControls,
  readJson,
  validateControls
} from './lib/controls/registry.mjs'
import {
  normalizeBase,
  normalizeSiteUrl
} from './lib/defects/render.mjs'
import {
  renderAll,
  renderControlsCatalogue,
  renderControlsManifest
} from './lib/controls/render.mjs'

const COMMANDS = new Set(['generate', 'validate', 'check-sync', 'coverage'])

function parseArguments (argv) {
  const [command, ...rest] = argv
  const options = { command }
  for (let index = 0; index < rest.length; index += 1) {
    const argument = rest[index]
    if (!argument.startsWith('--')) continue
    const key = argument.slice(2)
    const next = rest[index + 1]
    const value = next && !next.startsWith('--') ? next : true
    if (value !== true) index += 1
    options[key] = value
  }
  return options
}

function load () {
  const { registry, errors } = buildControls(ROOT)
  const schema = readJson(ROOT, SCHEMA_PATH)
  const schemaErrors = validateAgainstSchema(schema, registry)
    .map((error) => `schema: ${error}`)
  return {
    registry,
    errors: [...errors, ...schemaErrors, ...validateControls(registry, ROOT)]
  }
}

function reportErrors (errors) {
  for (const error of errors) console.error(`- ${error}`)
}

function writeFile (relativePath, content) {
  const target = path.join(ROOT, relativePath)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}

function runValidate ({ quiet = false } = {}) {
  const loaded = load()
  if (loaded.errors.length > 0) {
    reportErrors(loaded.errors)
    console.error(`Control registry is invalid (${loaded.errors.length} problem(s))`)
    process.exitCode = 1
    return false
  }
  if (!quiet) {
    console.log(`Control registry is valid: ${loaded.registry.counts.curated} curated controls, ${loaded.registry.counts.actExamples} ACT examples, ${loaded.registry.counts.comparisonControls} comparison controls`)
  }
  return true
}

function runGenerate (options) {
  const loaded = load()
  if (loaded.errors.length > 0) {
    reportErrors(loaded.errors)
    console.error(`Control registry is invalid (${loaded.errors.length} problem(s)); nothing was written.`)
    process.exitCode = 1
    return
  }

  const rendered = renderAll(loaded.registry, options)
  for (const [relativePath, content] of rendered) {
    const target = path.join(ROOT, relativePath)
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null
    if (current !== content) {
      writeFile(relativePath, content)
      console.log(`Wrote ${relativePath}`)
    }
  }

  const siteUrl = normalizeSiteUrl(options['site-url'])
  const base = normalizeBase(options.base ?? process.env.SITE_BASE)

  writeFile(CATALOGUE_PATH, renderControlsCatalogue(loaded.registry, { base, siteUrl }))
  writeFile(MANIFEST_PATH, renderControlsManifest(loaded.registry, { siteUrl }))
  writeFile(PUBLISHED_JSON_PATH, rendered.get(REGISTRY_PATH))
  writeFile(PUBLISHED_SCHEMA_PATH, fs.readFileSync(path.join(ROOT, SCHEMA_PATH), 'utf8'))

  console.log(`Controls: ${loaded.registry.counts.curated} curated, ${loaded.registry.counts.actExamples} ACT examples, ${loaded.registry.counts.comparisonControls} comparison controls`)
  console.log(`Catalogue: ${CATALOGUE_PATH} (base ${base}, site ${siteUrl})`)
}

function runCheckSync (options) {
  if (!runValidate({ quiet: true })) return

  const loaded = load()
  const rendered = renderAll(loaded.registry, options)
  const drifted = []

  for (const [relativePath, content] of rendered) {
    const target = path.join(ROOT, relativePath)
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null
    if (current !== content) drifted.push(relativePath)
  }

  if (drifted.length > 0) {
    console.error('Generated control documentation is out of sync with its sources:')
    for (const file of drifted) console.error(`- ${file}`)
    console.error('\nRun `npm run controls:generate` and commit the result.')
    process.exitCode = 1
    return
  }

  console.log(`Generated control documentation is in sync (${rendered.size} files)`)
}

function runCoverage () {
  if (!runValidate({ quiet: true })) return
  const { registry } = load()
  console.log(`Curated controls: ${registry.counts.curated}`)
  console.log(`Derived ACT conforming examples: ${registry.counts.actExamples}`)
  console.log(`Comparison controls: ${registry.counts.comparisonControls}`)
  console.log(`By kind: ${JSON.stringify(registry.counts.byKind)}`)
  console.log(`By service: ${JSON.stringify(registry.counts.byService)}`)
  console.log(`By expected outcome: ${JSON.stringify(registry.counts.byOutcome)}`)
}

function main () {
  const options = parseArguments(process.argv.slice(2))

  if (!COMMANDS.has(options.command)) {
    console.error('Usage: node scripts/controls.mjs <generate|validate|check-sync|coverage> [options]')
    process.exitCode = 1
    return
  }

  switch (options.command) {
    case 'generate':
      runGenerate(options)
      break
    case 'validate':
      runValidate()
      break
    case 'check-sync':
      runCheckSync(options)
      break
    case 'coverage':
      runCoverage()
      break
  }
}

try {
  main()
} catch (error) {
  console.error(error)
  process.exitCode = 1
}
