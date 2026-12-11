/**
 * Loads and validates the external resource catalogue.
 *
 * The catalogue is small enough that a short semantic validator is clearer
 * than another schema file. The fields are documented in docs/RESOURCES.md.
 */
import fs from 'node:fs'
import path from 'node:path'

export const RESOURCES_PATH = 'data/resources.json'
export const RESOURCES_VERSION = 'a11y-resources/1'

const AVAILABILITY = new Set(['verified', 'unverified', 'unavailable'])

function isNonEmptyString (value) {
  return typeof value === 'string' && value.trim() !== ''
}

function isUrl (value) {
  if (!isNonEmptyString(value)) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function validateResource (resource, where, categoryIds, ids) {
  const errors = []
  const required = ['id', 'title', 'url', 'attribution', 'description', 'category', 'verifiedOn', 'availability']

  for (const field of required) {
    if (!isNonEmptyString(resource[field])) errors.push(`${where}: missing ${field}`)
  }

  if (resource.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(resource.id)) {
    errors.push(`${where}: id must be lowercase kebab-case`)
  }
  if (resource.id && ids.has(resource.id)) errors.push(`${where}: duplicate id ${resource.id}`)
  if (resource.id) ids.add(resource.id)

  if (!isUrl(resource.url)) errors.push(`${where}: url must be an absolute http(s) URL`)
  if (resource.category && !categoryIds.has(resource.category)) {
    errors.push(`${where}: unknown category ${resource.category}`)
  }
  if (!AVAILABILITY.has(resource.availability)) {
    errors.push(`${where}: availability must be verified, unverified or unavailable`)
  }
  if (Number.isNaN(Date.parse(resource.verifiedOn))) {
    errors.push(`${where}: verifiedOn must be an ISO date`)
  }
  if (typeof resource.beforeAfter !== 'boolean') errors.push(`${where}: beforeAfter must be boolean`)
  if (typeof resource.machineReadableExpectations !== 'boolean') {
    errors.push(`${where}: machineReadableExpectations must be boolean`)
  }
  if (resource.license !== null && !isNonEmptyString(resource.license)) {
    errors.push(`${where}: license must be a string or null`)
  }
  if (resource.license === null && resource.licenseUrl !== null) {
    errors.push(`${where}: licenseUrl must be null when no licence is stated`)
  }
  if (resource.licenseUrl !== null && !isUrl(resource.licenseUrl)) {
    errors.push(`${where}: licenseUrl must be an absolute http(s) URL or null`)
  }
  if (resource.sourceCode !== null && !isUrl(resource.sourceCode)) {
    errors.push(`${where}: sourceCode must be an absolute http(s) URL or null`)
  }
  if (resource.availability !== 'verified' && !isNonEmptyString(resource.notes)) {
    errors.push(`${where}: an unverified or unavailable resource needs a note`)
  }

  return errors
}

export function loadResources (root = process.cwd()) {
  const data = JSON.parse(fs.readFileSync(path.join(root, RESOURCES_PATH), 'utf8'))
  const errors = []

  if (data.schemaVersion !== RESOURCES_VERSION) {
    errors.push(`${RESOURCES_PATH}: unsupported schemaVersion ${JSON.stringify(data.schemaVersion)}`)
  }
  if (!isNonEmptyString(data.description)) errors.push(`${RESOURCES_PATH}: missing description`)
  if (Number.isNaN(Date.parse(data.lastReviewed))) errors.push(`${RESOURCES_PATH}: lastReviewed must be an ISO date`)

  const categories = Array.isArray(data.categories) ? data.categories : []
  const categoryIds = new Set()
  for (const category of categories) {
    if (!isNonEmptyString(category.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(category.id)) {
      errors.push(`${RESOURCES_PATH}: category id must be lowercase kebab-case`)
      continue
    }
    if (categoryIds.has(category.id)) errors.push(`${RESOURCES_PATH}: duplicate category ${category.id}`)
    categoryIds.add(category.id)
    if (!isNonEmptyString(category.title)) errors.push(`${RESOURCES_PATH}: category ${category.id} needs a title`)
    if (!isNonEmptyString(category.description)) errors.push(`${RESOURCES_PATH}: category ${category.id} needs a description`)
  }

  const ids = new Set()
  errors.push(...validateResource({ ...data.featured, category: data.featured?.category }, 'featured', categoryIds, ids))

  const resources = Array.isArray(data.resources) ? data.resources : []
  for (const [index, resource] of resources.entries()) {
    errors.push(...validateResource(resource, `resources[${index}]`, categoryIds, ids))
  }

  const relatedProjects = Array.isArray(data.relatedProjects) ? data.relatedProjects : []
  for (const [index, project] of relatedProjects.entries()) {
    errors.push(...validateResource({ ...project, category: data.categories?.[0]?.id, verifiedOn: project.verifiedOn ?? data.lastReviewed, availability: project.availability ?? 'verified' }, `relatedProjects[${index}]`, categoryIds, ids))
  }

  const resourcesByCategory = categories
    .map((category) => ({
      ...category,
      resources: resources.filter((resource) => resource.category === category.id)
    }))
    .filter((category) => category.resources.length > 0)

  return {
    data,
    errors,
    categories,
    featured: data.featured,
    resources,
    resourcesByCategory,
    relatedProjects
  }
}
