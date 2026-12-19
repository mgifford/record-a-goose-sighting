/**
 * Applies the shared primary navigation to every non-isolated page.
 *
 * Nunjucks pages receive the generated header from their layout. The Vite
 * laboratory, framework services, Kestrel and the generated catalogues are
 * plain HTML, so this build step injects the same header after the laboratory
 * merge. Isolated fixtures are explicitly exempt in
 * data/site/page-classifications.json and are not touched.
 *
 * Run after `node scripts/merge-lab.mjs`. The script is deterministic and
 * idempotent: a page that already has a Primary nav is left alone.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  buildSharedHeaderHtml,
  classificationForRoute,
  loadSiteSources,
  normalizeBase
} from './lib/site.mjs'
import { compileSharedNavigationStyles } from './lib/shared-navigation-styles.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distArgument = process.argv.indexOf('--dist')
const DIST = path.resolve(ROOT, distArgument !== -1 ? process.argv[distArgument + 1] : 'dist')
const base = normalizeBase(process.env.SITE_BASE || '/record-a-goose-sighting/')

function htmlFiles (directory) {
  const files = []
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...htmlFiles(full))
    else if (entry.name.endsWith('.html')) files.push(full)
  }
  return files.sort()
}

function routeFromFile (file) {
  const relative = path.relative(DIST, file).replaceAll(path.sep, '/')
  if (relative === 'index.html') return ''
  if (relative.endsWith('/index.html')) return relative.slice(0, -'index.html'.length)
  return relative
}

function hasPrimaryNavigation (html) {
  return /<nav\b[^>]*\baria-label="Primary"[^>]*>/.test(html)
}

function primaryLabels (html) {
  const match = html.match(/<nav\b[^>]*\baria-label="Primary"[^>]*>([\s\S]*?)<\/nav>/)
  if (!match) return null
  return [...match[1].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
    .map((link) => link[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
}

function removeLocalSiteNavigation (html) {
  return html.replace(/<nav\b[^>]*\baria-label="Site"[^>]*>[\s\S]*?<\/nav>\s*/g, '')
}

function ensureMainTarget (html) {
  const match = html.match(/<main\b([^>]*)>/i)
  if (!match) return { html, target: null }
  const id = match[1].match(/\bid=["']([^"']+)["']/i)
  if (id) return { html, target: id[1] }
  const replacement = `<main${match[1]} id="main-content">`
  return { html: html.replace(match[0], replacement), target: 'main-content' }
}

function hasSkipLink (html) {
  return /<a\b[^>]*class="[^"]*(?:skip-link|govuk-skip-link)[^"]*"/.test(html)
}

function injectHeader (html, header, hasExistingSkipLink) {
  if (hasExistingSkipLink) {
    const skip = html.match(/<a\b[^>]*class="[^"]*(?:skip-link|govuk-skip-link)[^"]*"[^>]*>[\s\S]*?<\/a>/i)
    if (skip) {
      const at = skip.index + skip[0].length
      return html.slice(0, at) + `\n${header}` + html.slice(at)
    }
  }

  const body = html.match(/<body\b[^>]*>/i)
  if (!body) throw new Error('document has no body element')
  const at = body.index + body[0].length
  const skipLink = hasExistingSkipLink ? '' : '<a class="goose-skip-link" href="#main-content">Skip to main content</a>\n'
  return html.slice(0, at) + `\n${skipLink}${header}` + html.slice(at)
}

function main () {
  if (!fs.existsSync(DIST)) throw new Error(`${path.relative(ROOT, DIST)}/ is missing. Run the build first.`)
  compileSharedNavigationStyles(DIST)
  const sources = loadSiteSources(ROOT)
  const labels = sources.navigation.primary.map((item) => item.label)
  const files = htmlFiles(DIST)

  let existing = 0
  let injected = 0
  let localRemoved = 0
  let skipLinksAdded = 0
  const isolated = []
  const missingClassification = []

  for (const file of files) {
    const route = routeFromFile(file)
    const classification = classificationForRoute(sources.pageClassifications, route)
    if (!classification) {
      missingClassification.push(route)
      continue
    }

    if (classification === 'isolated-fixture') {
      isolated.push(route)
      continue
    }

    let html = fs.readFileSync(file, 'utf8')
    if (hasPrimaryNavigation(html)) {
      existing += 1
      const found = primaryLabels(html)
      if (JSON.stringify(found) !== JSON.stringify(labels)) {
        throw new Error(`Primary navigation order mismatch at ${route}: ${JSON.stringify(found)}`)
      }
      continue
    }

    const beforeRemoval = html
    html = removeLocalSiteNavigation(html)
    if (html !== beforeRemoval) localRemoved += 1
    html = html.replace(/<header\b[^>]*>\s*<\/header>\s*/g, '')

    const skipBefore = hasSkipLink(html)
    const withMainTarget = ensureMainTarget(html)
    html = withMainTarget.html
    if (!skipBefore && withMainTarget.target) skipLinksAdded += 1

    let header = buildSharedHeaderHtml(sources.navigation, base, route)
    // A page that already has its own header (for example the Kestrel service
    // header) must not gain a second banner landmark. The shared header is
    // still a labelled navigation region in that case.
    if (/<header\b|role=["']banner["']/i.test(html)) {
      header = header
        .replace(/^<header\b([^>]*)>/, '<div$1 role="region" aria-label="Site header">')
        .replace(/<\/header>\s*$/, '</div>')
    }
    html = injectHeader(html, header, skipBefore)

    if (!/public\/stylesheets\/(?:site|shared-navigation)\.css/.test(html)) {
      html = html.replace('</head>', `<link rel="stylesheet" href="${base}public/stylesheets/shared-navigation.css">\n</head>`)
    }

    if (!hasPrimaryNavigation(html)) throw new Error(`Shared navigation was not injected at ${route}`)
    if (JSON.stringify(primaryLabels(html)) !== JSON.stringify(labels)) {
      throw new Error(`Primary navigation order mismatch at ${route}: ${JSON.stringify(primaryLabels(html))}`)
    }

    fs.writeFileSync(file, html)
    injected += 1
  }

  if (missingClassification.length > 0) {
    throw new Error(`Routes without a page classification (add them to data/site/page-classifications.json):\n- ${missingClassification.join('\n- ')}`)
  }

  console.log(`Shared navigation: ${existing} existing, ${injected} injected, ${localRemoved} local Site nav(s) replaced, ${skipLinksAdded} skip link(s) added, ${isolated.length} isolated fixture(s) left untouched.`)
}

try {
  main()
} catch (error) {
  console.error(`\nShared navigation failed: ${error.message}\n`)
  process.exitCode = 1
}
