export type Attempt = {
  questionId: string
  correct: boolean
  hinted: boolean
  answer: string
}
export type Session = { completedAt: string; attempts: Attempt[] }
export type Progress = {
  version: 1
  learned: boolean
  lastSession: Session | null
}
export const emptyProgress: Progress = {
  version: 1,
  learned: false,
  lastSession: null,
}

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function gradeAnswer(
  value: string,
  accepted: readonly string[],
): boolean {
  const normalized = normalizeAnswer(value)
  return (
    normalized.length > 0 &&
    accepted.some((answer) => normalizeAnswer(answer) === normalized)
  )
}

export function summarize(attempts: readonly Attempt[]) {
  return {
    independent: attempts.filter((a) => a.correct && !a.hinted).length,
    assisted: attempts.filter((a) => a.correct && a.hinted).length,
    revisit: attempts.filter((a) => !a.correct).length,
    total: attempts.length,
  }
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return { ...emptyProgress }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...emptyProgress }
    const p = parsed as Record<string, unknown>
    if (p.version !== 1 || typeof p.learned !== 'boolean')
      return { ...emptyProgress }
    if (p.lastSession === null)
      return { version: 1, learned: p.learned, lastSession: null }
    const s = p.lastSession as Record<string, unknown> | undefined
    if (
      !s ||
      typeof s.completedAt !== 'string' ||
      !Number.isFinite(Date.parse(s.completedAt)) ||
      !Array.isArray(s.attempts)
    )
      return { ...emptyProgress }
    const valid = s.attempts.every(
      (a) =>
        a &&
        typeof a.questionId === 'string' &&
        typeof a.correct === 'boolean' &&
        typeof a.hinted === 'boolean' &&
        typeof a.answer === 'string',
    )
    if (!valid) return { ...emptyProgress }
    return {
      version: 1,
      learned: p.learned,
      lastSession: { completedAt: s.completedAt, attempts: s.attempts },
    }
  } catch {
    return { ...emptyProgress }
  }
}
