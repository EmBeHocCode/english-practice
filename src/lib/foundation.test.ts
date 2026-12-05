import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  scheduleWord,
  parseFoundationProgress,
  freshFoundationProgress,
  shuffled,
} from './foundation.ts'
import {
  grammarTopics,
  vocabulary,
  assemblySentences,
} from '../data/foundation.ts'
import { gradeAnswer } from './learning.ts'

const now = Date.UTC(2026, 11, 6, 8)
const day = 86_400_000

test('vocabulary review expands only after due recall, not immediate repeated clicks', () => {
  const first = scheduleWord(undefined, true, now)
  assert.equal(first.dueAt, now + day)
  assert.equal(first.stage, 1)
  const early = scheduleWord(first, true, now + 60_000)
  assert.equal(early.dueAt, first.dueAt)
  assert.equal(early.stage, 1)
  const second = scheduleWord(first, true, first.dueAt)
  assert.equal(second.dueAt, first.dueAt + 3 * day)
  const third = scheduleWord(second, true, second.dueAt)
  assert.equal(third.dueAt, second.dueAt + 7 * day)
  const fourth = scheduleWord(third, true, third.dueAt)
  assert.equal(fourth.dueAt, third.dueAt + 14 * day)
  assert.equal(scheduleWord(fourth, true, fourth.dueAt).stage, 4)
})

test('forgetting returns a word to a ten-minute review, including previously learned words', () => {
  const result = scheduleWord(
    { stage: 4, dueAt: now - 1, reviewedAt: now - day },
    false,
    now,
  )
  assert.deepEqual(result, { stage: 0, dueAt: now + 600_000, reviewedAt: now })
})

test('saved vocabulary schedules and grammar sessions survive a reload without accepting invalid entries', () => {
  const session = {
    completedAt: new Date(now).toISOString(),
    attempts: [
      { questionId: 'be-1', answer: 'am', correct: true, hinted: false },
    ],
  }
  const raw = JSON.stringify({
    version: 1,
    words: {
      ready: { stage: 1, dueAt: now + day, reviewedAt: now },
      bad: { stage: 99, dueAt: 'tomorrow' },
    },
    grammar: { 'to-be': session, bad: { attempts: [] } },
    assembly: session,
  })
  const result = parseFoundationProgress(raw)
  assert.equal(result.words.ready.dueAt, now + day)
  assert.equal(result.words.bad, undefined)
  assert.deepEqual(result.grammar['to-be'], session)
  assert.equal(result.grammar.bad, undefined)
  assert.deepEqual(result.assembly, session)
  for (const invalid of [null, '{', 'null', '{"version":2}'])
    assert.deepEqual(
      parseFoundationProgress(invalid),
      freshFoundationProgress(),
    )
})

test('published exercises have unique IDs, usable translations, and valid option answers', () => {
  const questions = grammarTopics.flatMap((topic) => topic.questions)
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length)
  assert.equal(new Set(vocabulary.map((w) => w.id)).size, vocabulary.length)
  for (const question of questions) {
    assert.ok(
      question.translation.length > 0 && question.explanation.length > 0,
    )
    assert.ok(question.answers.length > 0)
    if (question.options)
      assert.ok(
        question.options.some((option) =>
          gradeAnswer(option, question.answers),
        ),
        question.id,
      )
  }
  for (const sentence of assemblySentences)
    assert.equal(sentence.tokens.join(' '), sentence.en)
})

test('shuffling never mutates source tokens or drops duplicate words', () => {
  const source = ['the', 'file', 'and', 'the', 'order']
  assert.deepEqual([...shuffled(source)].sort(), [...source].sort())
  assert.deepEqual(source, ['the', 'file', 'and', 'the', 'order'])
})
