import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { grade, inventory } from './evaluate.mjs'

const directories = []
afterEach(async () => { await Promise.all(directories.splice(0).map(directory => rm(directory, { recursive: true, force: true }))) })

async function reviewRun() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'mip-grading-test-'))
  directories.push(directory)
  await mkdir(path.join(directory, 'project'))
  await mkdir(path.join(directory, 'context'))
  await writeFile(path.join(directory, 'project/fixture.ts'), 'export const preserved = true\n')
  await writeFile(path.join(directory, 'answer.md'), 'Source findings; browser unverified.\n')
  const definition = JSON.parse(await readFile(new URL('../evals/cases.json', import.meta.url))).cases[0]
  const run = { caseId: definition.id, mode: 'review', variant: 'official', versions: { payload: '3.94.2', ui: '3.94.2' }, fixtureFiles: await inventory(path.join(directory, 'project')), contextFiles: {} }
  await writeFile(path.join(directory, 'run.json'), JSON.stringify(run))
  const grades = { reviewer: 'test', criteria: definition.criteria.map(item => ({ id: item.id, result: 'unverified', evidence: 'Not exercised in this scoring test.' })) }
  return { directory, grades }
}

test('unverified judgments remain unverified rather than becoming passes', async () => {
  const { directory, grades } = await reviewRun()
  const result = await grade({ runDirectory: directory, grades })
  assert.equal(result.counts.pass, 0)
  assert.equal(result.counts.unverified, grades.criteria.length)
})

test('missing or duplicate rubric judgments cannot produce a partial success report', async () => {
  const { directory, grades } = await reviewRun()
  grades.criteria[0] = grades.criteria[1]
  await assert.rejects(grade({ runDirectory: directory, grades }), /every criterion/)
})

test('review-only runs reject changed input files', async () => {
  const { directory, grades } = await reviewRun()
  await writeFile(path.join(directory, 'project/fixture.ts'), 'changed')
  await assert.rejects(grade({ runDirectory: directory, grades }), /modified project files/)
})

test('evaluation reports reject findings without evidence', async () => {
  const { directory, grades } = await reviewRun()
  grades.criteria[0].evidence = ''
  await assert.rejects(grade({ runDirectory: directory, grades }), /needs evidence/)
})

test('changing the supplied skill context invalidates a run', async () => {
  const { directory, grades } = await reviewRun()
  await writeFile(path.join(directory, 'context/SKILL.md'), 'Changed instructions')
  await assert.rejects(grade({ runDirectory: directory, grades }), /context changed/)
})
