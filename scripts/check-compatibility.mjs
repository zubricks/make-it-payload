import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, writeFile, copyFile, symlink, rm, stat } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const args = process.argv.slice(2)
const option = name => { const index = args.indexOf(name); return index < 0 ? undefined : args[index + 1] }
const project = path.resolve(option('--project') ?? '')
const major = option('--major')
if (!['v3', 'v4'].includes(major) || !option('--project')) throw new Error('Usage: node scripts/check-compatibility.mjs --major v3|v4 --project PATH [--output FILE]')
const require = createRequire(path.join(project, 'package.json'))
const uiManifest = JSON.parse(await readFile(path.join(project, 'node_modules/@payloadcms/ui/package.json'), 'utf8'))
const payloadManifest = JSON.parse(await readFile(path.join(project, 'node_modules/payload/package.json'), 'utf8'))
assert.equal(uiManifest.version, payloadManifest.version, 'Payload and UI versions must match')
assert.ok(uiManifest.version.startsWith(major.slice(1) + '.'), 'Requested major does not match installed packages')
const temp = await mkdtemp(path.join(tmpdir(), 'make-it-payload-compat-'))
const hashes = {}
const result = { kind: 'compatibility', schemaVersion: 1, recordedAt: new Date().toISOString(), node: process.version, payload: payloadManifest.version, ui: uiManifest.version, next: require('next/package.json').version, react: require('react/package.json').version, typescript: require('typescript/package.json').version, lockfileSha256: createHash('sha256').update(await readFile(path.join(project, 'pnpm-lock.yaml'))).digest('hex'), major, status: 'failed', checks: [], fixtures: hashes, runtime: 'not-run', browser: 'not-run', assistiveTechnology: 'not-run' }
try {
  await symlink(path.join(project, 'node_modules'), path.join(temp, 'node_modules'), 'dir')
  for (const file of ['common.tsx', major + '.tsx']) {
    const source = path.join(root, 'validation', file)
    hashes[file] = createHash('sha256').update(await readFile(source)).digest('hex')
    await copyFile(source, path.join(temp, file))
  }
  await writeFile(path.join(temp, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, skipLibCheck: true, jsx: 'react-jsx', module: 'ESNext', moduleResolution: 'Bundler', target: 'ES2022' }, include: ['*.tsx'] }))
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '--project', path.join(temp, 'tsconfig.json')], { encoding: 'utf8', stdio: 'pipe' })
  result.checks.push({ id: 'public-api-types', status: 'passed', detail: 'Controlled inputs, document form fields/drawer, feedback, search, themes and major-specific negative API checks compile.' })
  const styleEntry = require.resolve(major === 'v3' ? '@payloadcms/ui/scss' : '@payloadcms/ui/css/tokens')
  assert.ok((await stat(styleEntry)).isFile(), 'Public styling entry must resolve to a distributed file')
  assert.throws(() => require.resolve(major === 'v3' ? '@payloadcms/ui/css/tokens' : '@payloadcms/ui/scss'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' })
  result.checks.push({ id: 'public-style-entries', status: 'passed', detail: major === 'v3' ? 'Public SCSS entry resolves; v4 token entry is unavailable.' : 'Public CSS token entry resolves; v3 SCSS entry is unavailable.' })
  // Check the actual public utility, rather than reimplementing route formatting.
  const shared = await import(require.resolve('payload/shared'))
  assert.equal(shared.formatAdminURL({ adminRoute: '/studio', path: '/collections/posts' }), '/studio/collections/posts')
  assert.equal(shared.formatAdminURL({ apiRoute: '/content-api', path: '/posts' }), '/content-api/posts')
  result.checks.push({ id: 'configured-routes', status: 'passed', detail: 'Public formatAdminURL preserves non-default Admin and API routes at runtime.' })
  result.runtime = 'public-route-utility-only'
  result.status = 'passed'
} catch (error) {
  result.checks.push({ id: 'failure', status: 'failed', detail: String(error.stdout || error.message) })
  process.exitCode = 1
} finally {
  await rm(temp, { recursive: true, force: true })
  if (option('--output')) await writeFile(path.resolve(option('--output')), JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify(result, null, 2))
}
