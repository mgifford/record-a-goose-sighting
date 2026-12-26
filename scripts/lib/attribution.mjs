/**
 * Validates the authoritative technology-attribution fixture metadata and
 * builds its published manifests.
 *
 * The expected source relationships live in data/attribution/fixtures.json.
 * The blind input list is separate in data/attribution/blind-input.json, so
 * an evaluator can receive URLs and neutral tasks without source labels,
 * versions, expected groups or outcomes.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export const ATTRIBUTION_PATH = 'data/attribution/fixtures.json'
export const ATTRIBUTION_BLIND_PATH = 'data/attribution/blind-input.json'

const FAMILIES = new Set(['react', 'vue', 'web-components', 'native-html'])
const RELATIONSHIPS = new Set([
  'shared-component',
  'corrected-component',
  'independent-same-symptom',
  'local-outside-framework',
  'reused-independent-same-symptom'
])
const OUTCOMES = new Set(['defect', 'control', 'unrelated-defect'])
const BUILD_PACKAGES = ['vite', '@vitejs/plugin-react', '@vitejs/plugin-vue']

function sha256File (file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
}

function url (base, route) {
  const inner = String(base || '/').replace(/^\/+|\/+$/g, '')
  const prefix = inner === '' ? '/' : `/${inner}/`
  return prefix + String(route).replace(/^\/+/, '')
}

function countBy (items, select) {
  const counts = {}
  for (const item of items) {
    const key = select(item)
    counts[key] = (counts[key] || 0) + 1
  }
  return Object.fromEntries(Object.entries(counts).sort(([first], [second]) => first.localeCompare(second)))
}

function lockPackageVersions (root) {
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'))
  const version = (name) => lock.packages?.[`node_modules/${name}`]?.version ?? null
  return Object.fromEntries(
    [...new Set([...BUILD_PACKAGES, 'react', 'react-dom', 'vue'])]
      .map((name) => [name, version(name)])
      .filter(([, value]) => value)
  )
}

function sourceFiles (root, fixture) {
  const roles = new Map()
  const add = (relative, role) => {
    if (!relative) return
    const current = roles.get(relative) || new Set()
    current.add(role)
    roles.set(relative, current)
  }

  add(fixture.source.entry, 'entry')
  for (const component of fixture.source.components || []) add(component, 'component')

  return [...roles].map(([relative, roleSet]) => {
    const absolute = path.join(root, relative)
    return {
      path: relative,
      roles: [...roleSet].sort(),
      sha256: fs.existsSync(absolute) ? sha256File(absolute) : null
    }
  })
}

export function loadAttribution (root) {
  return {
    source: JSON.parse(fs.readFileSync(path.join(root, ATTRIBUTION_PATH), 'utf8')),
    blind: JSON.parse(fs.readFileSync(path.join(root, ATTRIBUTION_BLIND_PATH), 'utf8'))
  }
}

export function validateAttribution ({ source, blind, defects, controls, root }) {
  const errors = []
  const fixtureIds = new Set()
  const blindIds = new Set()
  const defectMap = new Map(defects.defects.map((defect) => [defect.id, defect]))
  const controlMap = new Map(controls.controls.map((control) => [control.id, control]))

  if (source.schemaVersion !== 'technology-attribution-fixtures/1') {
    errors.push(`${ATTRIBUTION_PATH}: schemaVersion must be technology-attribution-fixtures/1`)
  }
  if (blind.schemaVersion !== 'technology-attribution-blind-input/1') {
    errors.push(`${ATTRIBUTION_BLIND_PATH}: schemaVersion must be technology-attribution-blind-input/1`)
  }
  if (!Array.isArray(source.fixtures) || source.fixtures.length === 0) {
    errors.push(`${ATTRIBUTION_PATH}: fixtures must be a non-empty array`)
    return errors
  }

  for (const input of blind.inputs || []) {
    if (blindIds.has(input.id)) errors.push(`${ATTRIBUTION_BLIND_PATH}: duplicate id ${input.id}`)
    blindIds.add(input.id)
    if (!input.url || !input.title || !Array.isArray(input.taskSteps) || input.taskSteps.length === 0) {
      errors.push(`${ATTRIBUTION_BLIND_PATH}: ${input.id}: url, title and taskSteps are required`)
    }
  }

  const groups = new Map()
  const revisions = new Map()
  const fixturesByUrl = new Map()

  for (const fixture of source.fixtures) {
    const where = `${ATTRIBUTION_PATH}: ${fixture.id}`
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fixture.id || '')) errors.push(`${where}: invalid id`)
    if (fixtureIds.has(fixture.id)) errors.push(`${where}: duplicate id`)
    fixtureIds.add(fixture.id)
    fixturesByUrl.set(fixture.url, fixture)

    if (!blindIds.has(fixture.blindInputId)) errors.push(`${where}: unknown blindInputId ${fixture.blindInputId}`)
    if (!FAMILIES.has(fixture.technology?.family)) errors.push(`${where}: unknown technology family`)
    if (!RELATIONSHIPS.has(fixture.source?.relationship)) errors.push(`${where}: unknown source relationship`)
    if (!OUTCOMES.has(fixture.expected?.outcome)) errors.push(`${where}: unknown expected outcome`)

    const input = (blind.inputs || []).find((entry) => entry.id === fixture.blindInputId)
    if (input && input.url !== fixture.url) errors.push(`${where}: blind input URL does not match the fixture URL`)

    if (!fixture.source?.entry || !fs.existsSync(path.join(root, fixture.source.entry))) {
      errors.push(`${where}: source entry does not exist`)
    }
    for (const component of fixture.source?.components || []) {
      if (!fs.existsSync(path.join(root, component))) errors.push(`${where}: component source does not exist: ${component}`)
    }

    for (const packageName of fixture.technology?.packages || []) {
      if (!lockPackageVersions(root)[packageName]) {
        errors.push(`${where}: package ${packageName} is not resolved in package-lock.json`)
      }
    }

    const refs = fixture.expected?.defectRefs || []
    const controlRefs = fixture.expected?.controlRefs || []
    for (const id of refs) {
      const defect = defectMap.get(id)
      if (!defect) errors.push(`${where}: unknown defectRef ${id}`)
      else if (defect.url !== fixture.url && !defect.url.startsWith(fixture.url)) {
        errors.push(`${where}: defectRef ${id} points at ${defect.url}`)
      }
    }
    for (const id of controlRefs) {
      const control = controlMap.get(id)
      if (!control) errors.push(`${where}: unknown controlRef ${id}`)
      else if (control.url !== fixture.url) errors.push(`${where}: controlRef ${id} points at ${control.url}`)
    }

    if (fixture.expected?.outcome === 'control') {
      if (controlRefs.length === 0) errors.push(`${where}: a control needs a controlRef`)
      if (refs.length > 0) errors.push(`${where}: a control must not claim a defectRef`)
    } else if (refs.length === 0) {
      errors.push(`${where}: a defect fixture needs a defectRef`)
    }

    if (fixture.source?.relationship === 'corrected-component' && fixture.expected?.outcome !== 'control') {
      errors.push(`${where}: corrected-component must be the expected control`)
    }
    if (fixture.expected?.outcome === 'control' && fixture.source?.relationship !== 'corrected-component') {
      errors.push(`${where}: a control must be a corrected revision`)
    }

    const group = fixture.source?.group
    const revision = fixture.source?.revision
    if (!group || !revision) {
      errors.push(`${where}: source group and revision are required`)
    } else {
      if (!groups.has(group)) groups.set(group, [])
      groups.get(group).push(fixture)
      if (revisions.has(revision) && revisions.get(revision) !== group) {
        errors.push(`${where}: revision ${revision} is used by another source group`)
      }
      revisions.set(revision, group)
    }
  }

  for (const [group, members] of groups) {
    const revisionsForGroup = new Set(members.map((member) => member.source.revision))
    if (revisionsForGroup.size !== 1) errors.push(`${ATTRIBUTION_PATH}: group ${group} mixes revisions`)
    if (members.some((member) => member.source.relationship !== members[0].source.relationship)) {
      errors.push(`${ATTRIBUTION_PATH}: group ${group} mixes source relationships`)
    }
    const signatures = new Set(members.map((member) => JSON.stringify(
      sourceFiles(root, member).filter((file) => file.roles.includes('component')).map((file) => file.sha256).sort()
    )))
    if (signatures.size !== 1) errors.push(`${ATTRIBUTION_PATH}: group ${group} does not share its component source`)
    if (members[0].source.relationship === 'shared-component' && members.length < 2) {
      errors.push(`${ATTRIBUTION_PATH}: shared-component group ${group} needs at least two routes`)
    }
  }

  for (const [index, comparison] of (source.comparisons || []).entries()) {
    const where = `${ATTRIBUTION_PATH}: comparisons[${index}]`
    if (!comparison.sharedSourceGroup || !groups.has(comparison.sharedSourceGroup)) {
      errors.push(`${where}: sharedSourceGroup does not exist`)
    } else if (groups.get(comparison.sharedSourceGroup).length < 2) {
      errors.push(`${where}: sharedSourceGroup needs at least two routes`)
    }
    if (!comparison.correctedGroup || !groups.has(comparison.correctedGroup)) {
      errors.push(`${where}: correctedGroup does not exist`)
    }
    for (const group of comparison.sameSymptomGroups || []) {
      if (!groups.has(group)) errors.push(`${where}: sameSymptomGroups refers to unknown group ${group}`)
    }
    if (comparison.unrelatedDefectGroup && !groups.has(comparison.unrelatedDefectGroup)) {
      errors.push(`${where}: unrelatedDefectGroup does not exist`)
    }
  }

  for (const fixture of source.fixtures) {
    if (!blindIds.has(fixture.blindInputId)) continue
    const input = blind.inputs.find((entry) => entry.id === fixture.blindInputId)
    if (input && input.url !== fixture.url) errors.push(`${ATTRIBUTION_PATH}: ${fixture.id}: URLs differ in blind input`)
  }

  for (const input of blind.inputs || []) {
    if (![...fixturesByUrl.values()].some((fixture) => fixture.blindInputId === input.id)) {
      errors.push(`${ATTRIBUTION_BLIND_PATH}: ${input.id} is not assigned to a fixture`)
    }
  }

  return errors
}

function fixtureWithResolvedSource (root, fixture) {
  return {
    ...fixture,
    source: {
      ...fixture.source,
      files: sourceFiles(root, fixture)
    }
  }
}

export function buildAttributionManifest ({ source, blind, root, base }) {
  const packages = lockPackageVersions(root)
  const buildPackages = Object.fromEntries(
    BUILD_PACKAGES.map((name) => [name, packages[name]]).filter(([, value]) => value)
  )
  const resolved = source.fixtures.map((fixture) => ({
    ...fixtureWithResolvedSource(root, fixture),
    route: fixture.url,
    url: url(base, fixture.url)
  }))

  const groups = {}
  for (const fixture of resolved) {
    const group = groups[fixture.source.group] ||= {
      id: fixture.source.group,
      relationship: fixture.source.relationship,
      revision: fixture.source.revision,
      fixtureIds: [],
      urls: [],
      files: []
    }
    group.fixtureIds.push(fixture.id)
    group.urls.push(fixture.url)
    for (const file of fixture.source.files) {
      if (!group.files.some((existing) => existing.path === file.path)) {
        group.files.push({ path: file.path, sha256: file.sha256 })
      }
    }
  }

  return {
    schemaVersion: 'technology-attribution-published/1',
    sourceSchemaVersion: source.schemaVersion,
    blindInputSchemaVersion: blind.schemaVersion,
    generatedBy: 'npm run build',
    description: source.description,
    boundary: {
      answerKey: 'This manifest contains source labels, technology versions, expected groups and outcomes.',
      blindInput: url(base, 'manifests/attribution-blind.json'),
      blindInputNote: blind.boundary
    },
    counts: {
      fixtures: resolved.length,
      byFamily: countBy(resolved, (fixture) => fixture.technology.family),
      byRelationship: countBy(resolved, (fixture) => fixture.source.relationship),
      byOutcome: countBy(resolved, (fixture) => fixture.expected.outcome),
      sourceGroups: Object.keys(groups).length
    },
    packageVersions: {
      source: 'package-lock.json',
      packages,
      buildPackages
    },
    sourceGroups: Object.values(groups),
    comparisons: source.comparisons || [],
    fixtures: resolved
  }
}

export function buildAttributionBlindManifest ({ blind, base }) {
  return {
    schemaVersion: 'technology-attribution-blind-input/1',
    generatedBy: 'npm run build',
    description: blind.description,
    boundary: blind.boundary,
    permittedContext: blind.permittedContext,
    defaults: blind.defaults,
    counts: { inputs: blind.inputs.length },
    inputs: blind.inputs.map((input) => ({
      id: input.id,
      url: url(base, input.url),
      route: input.url,
      title: input.title,
      taskSteps: input.taskSteps,
      reset: blind.defaults.reset
    }))
  }
}
