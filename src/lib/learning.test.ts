import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gradeAnswer, parseProgress, summarize } from './learning.ts'

test('accepts typography variations without accepting incorrect verb forms', () => {
  assert.equal(gradeAnswer('  I CAN’T log in! ', ["I can't log in"]), true)
  assert.equal(
    gradeAnswer('I cannot log in.', ["I can't log in", 'I cannot log in']),
    true,
  )
  assert.equal(gradeAnswer("I can't logging in", ["I can't log in"]), false)
  assert.equal(gradeAnswer('', ['']), false)
})

test('keeps independent, hinted, and incorrect responses separate', () => {
  const result = summarize([
    { questionId: 'a', correct: true, hinted: false, answer: 'a' },
    { questionId: 'b', correct: true, hinted: true, answer: 'b' },
    { questionId: 'c', correct: false, hinted: true, answer: 'c' },
  ])
  assert.deepEqual(result, {
    independent: 1,
    assisted: 1,
    revisit: 1,
    total: 3,
  })
})

test('recovers from corrupted or incompatible local progress', () => {
  for (const raw of [
    null,
    '{',
    '{}',
    '{"version":99}',
    '{"version":1,"learned":true,"lastSession":{"completedAt":"bad","attempts":[]}}',
  ]) {
    assert.deepEqual(parseProgress(raw), {
      version: 1,
      learned: false,
      lastSession: null,
    })
  }
})

test('preserves valid progress through reload', () => {
  const progress = {
    version: 1,
    learned: true,
    lastSession: {
      completedAt: '2026-12-06T08:00:00Z',
      attempts: [
        { questionId: 'a', correct: true, hinted: false, answer: 'a' },
      ],
    },
  }
  assert.deepEqual(parseProgress(JSON.stringify(progress)), progress)
})
