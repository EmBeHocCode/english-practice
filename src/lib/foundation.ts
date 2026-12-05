import type { Session } from './learning.ts'

export type WordReview = { stage: number; dueAt: number; reviewedAt: number }
export type FoundationProgress = {
  version: 1
  words: Record<string, WordReview>
  grammar: Record<string, Session>
  assembly: Session | null
}
export function freshFoundationProgress(): FoundationProgress {
  return { version: 1, words: {}, grammar: {}, assembly: null }
}

export function scheduleWord(
  previous: WordReview | undefined,
  remembered: boolean,
  now: number,
): WordReview {
  if (!remembered)
    return { stage: 0, dueAt: now + 10 * 60_000, reviewedAt: now }
  // Immediate repetition is practice, not another demonstration of delayed recall.
  if (previous && previous.dueAt > now) return { ...previous, reviewedAt: now }
  const intervals = [1, 3, 7, 14]
  const index = Math.min(previous?.stage ?? 0, intervals.length - 1)
  return {
    stage: Math.min((previous?.stage ?? 0) + 1, 4),
    dueAt: now + intervals[index] * 86_400_000,
    reviewedAt: now,
  }
}

export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false
  const s = value as Record<string, unknown>
  return (
    typeof s.completedAt === 'string' &&
    Number.isFinite(Date.parse(s.completedAt)) &&
    Array.isArray(s.attempts) &&
    s.attempts.length <= 200 &&
    s.attempts.every(
      (a) =>
        a &&
        typeof a.questionId === 'string' &&
        typeof a.answer === 'string' &&
        typeof a.correct === 'boolean' &&
        typeof a.hinted === 'boolean',
    )
  )
}

export function parseFoundationProgress(
  raw: string | null,
): FoundationProgress {
  const result = freshFoundationProgress()
  if (!raw) return result
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return result
    const p = value as Record<string, unknown>
    if (p.version !== 1) return result
    if (p.words && typeof p.words === 'object' && !Array.isArray(p.words)) {
      for (const [key, value] of Object.entries(p.words)) {
        if (!/^[a-z0-9-]+$/.test(key) || !value || typeof value !== 'object')
          continue
        const w = value as Record<string, unknown>
        if (
          typeof w.stage === 'number' &&
          Number.isInteger(w.stage) &&
          w.stage >= 0 &&
          w.stage <= 4 &&
          typeof w.dueAt === 'number' &&
          Number.isFinite(w.dueAt) &&
          w.dueAt > 0 &&
          typeof w.reviewedAt === 'number' &&
          Number.isFinite(w.reviewedAt) &&
          w.reviewedAt > 0
        ) {
          result.words[key] = {
            stage: w.stage,
            dueAt: w.dueAt,
            reviewedAt: w.reviewedAt,
          }
        }
      }
    }
    if (
      p.grammar &&
      typeof p.grammar === 'object' &&
      !Array.isArray(p.grammar)
    ) {
      for (const [key, value] of Object.entries(p.grammar)) {
        if (/^[a-z0-9-]+$/.test(key) && isSession(value))
          result.grammar[key] = value
      }
    }
    if (isSession(p.assembly)) result.assembly = p.assembly
    return result
  } catch {
    return result
  }
}
