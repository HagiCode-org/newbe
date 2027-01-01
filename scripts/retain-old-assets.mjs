// Carries hashed files that the new build no longer emits over from the previous publication, so pages
// cached before a deploy can still load them. gh-pages is published as an orphan commit, so the date a
// file was retired is recorded in retained-assets.json inside the payload.
// Usage: node scripts/retain-old-assets.mjs <previous dist> <next dist>
import fs from 'node:fs'
import path from 'node:path'

const RETENTION_MS = 7 * 24 * 60 * 60 * 1000
const MANIFEST = 'retained-assets.json'

const [previousDir, nextDir] = process.argv.slice(2)
if (!previousDir || !nextDir) {
  throw new Error('Usage: node scripts/retain-old-assets.mjs <previous dist> <next dist>')
}

const manifestPath = path.join(previousDir, MANIFEST)
const retiredAt = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {}
const assetsDir = path.join(previousDir, 'assets')
const files = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir, { recursive: true, withFileTypes: true }) : []

const now = Date.now()
const retained = {}
for (const entry of files) {
  if (!entry.isFile()) continue
  const source = path.join(entry.parentPath, entry.name)
  const name = path.relative(previousDir, source).split(path.sep).join('/')
  const target = path.join(nextDir, name)
  if (fs.existsSync(target)) continue
  const since = retiredAt[name] ?? new Date(now).toISOString()
  if (now - Date.parse(since) > RETENTION_MS) continue
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.copyFileSync(source, target)
  retained[name] = since
}

fs.writeFileSync(path.join(nextDir, MANIFEST), JSON.stringify(retained))
console.log(`Retained ${Object.keys(retained).length} retired asset(s).`)
