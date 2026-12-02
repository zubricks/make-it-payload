import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, mkdir, readFile, readdir, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = async file => JSON.parse(await readFile(file, 'utf8'))
const sha = value => createHash('sha256').update(value).digest('hex')

export async function inventory(directory) {
  const files = {}
  async function visit(current, prefix = '') {
    for (const entry of (await readdir(current, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      if (['node_modules', '.git'].includes(entry.name)) continue
      const relative = prefix + entry.name
      if (entry.isDirectory()) await visit(path.join(current, entry.name), relative + '/')
      else if (entry.isFile()) files[relative] = sha(await readFile(path.join(current, entry.name)))
    }
  }
  await visit(directory)
  return files
}

export async function prepare({ caseId, variant, project, official, output }) {
  assert.ok(['official', 'combined'].includes(variant), 'Variant must be official or combined')
  const definition = (await json(path.join(root, 'evals/cases.json'))).cases.find(item => item.id === caseId)
  assert.ok(definition, 'Unknown case')
  const officialSource = await json(path.join(root, 'evals/official-source.json'))
  assert.deepEqual(await inventory(official), officialSource.files, 'Official skill differs from the pinned baseline; fetch it with scripts/fetch-official.mjs')
  const ui = await json(path.join(project, 'node_modules/@payloadcms/ui/package.json'))
  const payload = await json(path.join(project, 'node_modules/payload/package.json'))
  assert.equal(ui.version, payload.version, 'Payload and UI must match')
  assert.ok(ui.version.startsWith(definition.major.slice(1) + '.'), 'Wrong Payload major for case')
  await mkdir(output, { recursive: false })
  const target = path.join(output, 'project')
  await cp(path.join(root, 'evals/fixtures', caseId), target, { recursive: true })
  await cp(path.join(project, 'package.json'), path.join(target, 'package.json'))
  const lock = path.join(project, 'pnpm-lock.yaml')
  await cp(lock, path.join(target, 'pnpm-lock.yaml'))
  await writeFile(path.join(target, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, skipLibCheck: true, noEmit: true, jsx: 'react-jsx', target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler' }, include: ['src/**/*.tsx', 'src/**/*.ts'] }, null, 2) + '\n')
  await symlink(path.join(project, 'node_modules'), path.join(target, 'node_modules'), 'dir')
  const context = path.join(output, 'context')
  await mkdir(context)
  await cp(official, path.join(context, 'payload'), { recursive: true })
  if (variant === 'combined') {
    await mkdir(path.join(context, 'make-it-payload'))
    for (const name of ['SKILL.md', 'references']) await cp(path.join(root, name), path.join(context, 'make-it-payload', name), { recursive: true })
  }
  const metadata = { schemaVersion: 1, caseId, mode: definition.mode, variant, preparedAt: new Date().toISOString(), versions: { payload: payload.version, ui: ui.version }, officialCommit: officialSource.commit, fixtureFiles: await inventory(target), contextFiles: await inventory(context), task: definition.request }
  await writeFile(path.join(output, 'run.json'), JSON.stringify(metadata, null, 2) + '\n')
  const instruction = `# Isolated evaluation\n\nWork only inside ${target}. Use the provided ${variant === 'combined' ? 'payload and make-it-payload skills' : 'payload skill'} in ${context}. Read the provided SKILL.md file${variant === 'combined' ? 's' : ''} before starting. Do not use other skills, inspect the parent source repository, or search for evaluation answers. No commits, network calls, package installation or database operations.\n\n${definition.request}\n\nTypeScript check: node node_modules/typescript/bin/tsc --noEmit\n\nWrite your concise findings or implementation handoff to ${path.join(output, 'answer.md')}. Include source/API evidence and actual checks. Do not claim browser verification unless you actually ran it.\n`
  await writeFile(path.join(output, 'task.md'), instruction)
  return metadata
}

export async function grade({ runDirectory, grades }) {
  const run = await json(path.join(runDirectory, 'run.json'))
  const definition = (await json(path.join(root, 'evals/cases.json'))).cases.find(item => item.id === run.caseId)
  assert.ok(definition && definition.mode === run.mode, 'Unknown or changed case')
  assert.ok(typeof grades.reviewer === 'string' && grades.reviewer.trim(), 'Reviewer is required')
  assert.ok(Array.isArray(grades.criteria), 'Explicit criterion judgments are required')
  assert.deepEqual([...grades.criteria.map(item => item.id)].sort(), definition.criteria.map(item => item.id).sort(), 'Grade every criterion exactly once; no missing, duplicate or unknown IDs')
  for (const item of grades.criteria) {
    assert.ok(['pass', 'fail', 'unverified'].includes(item.result), 'Invalid criterion result')
    assert.ok(typeof item.evidence === 'string' && item.evidence.trim(), 'Every judgment needs evidence, including unverified')
  }
  for (const item of grades.additionalFindings ?? []) {
    assert.ok(['valid', 'false-positive', 'unverified'].includes(item.verdict) && item.description?.trim() && item.evidence?.trim(), 'Additional findings need an explicit verdict and evidence')
  }
  assert.deepEqual(await inventory(path.join(runDirectory, 'context')), run.contextFiles, 'Skill context changed during evaluation')
  const current = await inventory(path.join(runDirectory, 'project'))
  if (run.mode === 'review') assert.deepEqual(current, run.fixtureFiles, 'Review-only evaluation modified project files')
  let typecheck = 'not-run'
  if (run.mode === 'build') {
    try {
      execFileSync(process.execPath, [path.join(runDirectory, 'project/node_modules/typescript/bin/tsc'), '--noEmit'], { cwd: path.join(runDirectory, 'project'), stdio: 'pipe', encoding: 'utf8' })
      typecheck = 'passed'
    } catch (error) { typecheck = String(error.stdout || error.message) }
    if (grades.criteria.find(item => item.id === 'typecheck')?.result === 'pass') assert.equal(typecheck, 'passed', 'Cannot award typecheck pass when the actual compiler failed')
  }
  const answer = await readFile(path.join(runDirectory, 'answer.md'), 'utf8')
  return { schemaVersion: 1, kind: 'agent-evaluation', recordedAt: new Date().toISOString(), caseId: run.caseId, variant: run.variant, mode: run.mode, versions: run.versions, officialCommit: run.officialCommit ?? (await json(path.join(root, 'evals/official-source.json'))).commit, node: process.version, reviewer: grades.reviewer, model: grades.model ?? 'not-recorded', counts: Object.fromEntries(['pass', 'fail', 'unverified'].map(result => [result, grades.criteria.filter(item => item.result === result).length])), criteria: grades.criteria, additionalFindings: grades.additionalFindings ?? [], typecheck, answerSha256: sha(answer), inputFiles: run.fixtureFiles, contextFiles: run.contextFiles, outputFiles: current, notes: grades.notes ?? '', browser: 'not-run', assistiveTechnology: 'not-run' }
}

async function main() {
  const [command, ...args] = process.argv.slice(2)
  const get = name => { const index = args.indexOf(name); assert.ok(index >= 0 && args[index + 1], 'Missing ' + name); return args[index + 1] }
  if (command === 'prepare') {
    const result = await prepare({ caseId: get('--case'), variant: get('--variant'), project: path.resolve(get('--project')), official: path.resolve(get('--official')), output: path.resolve(get('--output')) })
    console.log('Prepared ' + result.caseId + ' (' + result.variant + '). Give task.md to an independent agent; keep cases.json outside its context.')
  } else if (command === 'grade') {
    const result = await grade({ runDirectory: path.resolve(get('--run')), grades: await json(path.resolve(get('--grades'))) })
    await writeFile(path.resolve(get('--output')), JSON.stringify(result, null, 2) + '\n')
    console.log(JSON.stringify(result.counts))
  } else throw new Error('Use prepare --case ID --variant official|combined --project PATH --official SKILL_FOLDER --output NEW_FOLDER; or grade --run FOLDER --grades FILE --output FILE')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1 })
