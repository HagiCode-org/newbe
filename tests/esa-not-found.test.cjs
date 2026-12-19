// Guards the ESA 404 behaviour: a missing path must answer 404 with 404.html, not 200 with index.html.
// The deploy workflow publishes .github/gh-pages/esa.jsonc, so both ESA configs have to agree.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const repoRoot = path.resolve(__dirname, '..')

for (const file of ['esa.jsonc', '.github/gh-pages/esa.jsonc']) {
  void test(`${file} answers missing paths with 404`, () => {
    const config = JSON.parse(fs.readFileSync(path.join(repoRoot, file), 'utf8'))
    assert.equal(config.assets.notFoundStrategy, '404Page')
  })
}
