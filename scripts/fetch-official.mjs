import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import path from 'node:path'

const manifest = JSON.parse(await readFile(new URL('../evals/official-source.json', import.meta.url), 'utf8'))
const outputFlag = process.argv.indexOf('--output')
assert.ok(outputFlag >= 0 && process.argv[outputFlag + 1], 'Usage: node scripts/fetch-official.mjs --output NEW_DIRECTORY')
const output = path.resolve(process.argv[outputFlag + 1])
await mkdir(output, { recursive: false })
for (const [name, expected] of Object.entries(manifest.files)) {
  const response = await fetch(`https://raw.githubusercontent.com/${manifest.repository}/${manifest.commit}/skills/payload/${name}`)
  assert.ok(response.ok, `Could not fetch ${name}: ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, 'Official snapshot hash mismatch: ' + name)
  const target = path.join(output, name)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, bytes)
}
console.log(`Fetched and verified ${manifest.repository}@${manifest.commit} into ${output}`)
