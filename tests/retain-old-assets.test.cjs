// A deploy must keep recently retired hashed assets, otherwise cached pages request files that answer 404.
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const test = require('node:test')

const script = path.resolve(__dirname, '../scripts/retain-old-assets.mjs')

function write(root, name, content) {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
  fs.writeFileSync(path.join(root, name), content)
}

void test('retains recently retired assets and drops expired ones', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retain-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const previous = path.join(root, 'previous')
  const next = path.join(root, 'next')
  const recent = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  write(previous, 'assets/js/main.old.js', 'old')
  write(previous, 'assets/js/main.recent.js', 'recent')
  write(previous, 'assets/js/main.expired.js', 'expired')
  write(previous, 'assets/css/same.css', 'previous')
  write(previous, 'index.html', 'previous page')
  write(previous, 'retained-assets.json', JSON.stringify({
    'assets/js/main.recent.js': recent,
    'assets/js/main.expired.js': '2000-01-01T00:00:00.000Z',
  }))
  write(next, 'assets/css/same.css', 'next')

  execFileSync(process.execPath, [script, previous, next])

  const manifest = JSON.parse(fs.readFileSync(path.join(next, 'retained-assets.json'), 'utf8'))
  assert.deepEqual(Object.keys(manifest).sort(), ['assets/js/main.old.js', 'assets/js/main.recent.js'])
  assert.equal(manifest['assets/js/main.recent.js'], recent)
  assert.equal(fs.readFileSync(path.join(next, 'assets/js/main.old.js'), 'utf8'), 'old')
  assert.equal(fs.readFileSync(path.join(next, 'assets/css/same.css'), 'utf8'), 'next')
  assert.equal(fs.existsSync(path.join(next, 'assets/js/main.expired.js')), false)
  assert.equal(fs.existsSync(path.join(next, 'index.html')), false)
})
