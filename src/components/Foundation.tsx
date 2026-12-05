import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import {
  grammarTopics,
  vocabulary,
  pronunciationLessons,
  assemblySentences,
  type GrammarTopic,
  type PracticeQuestion,
  type VocabularyWord,
} from '../data/foundation'
import {
  gradeAnswer,
  summarize,
  type Attempt,
  type Session,
} from '../lib/learning'
import {
  freshFoundationProgress,
  parseFoundationProgress,
  scheduleWord,
  shuffled,
  type FoundationProgress,
} from '../lib/foundation'

type Speak = (text: string, rate?: number) => void
const FoundationContext = createContext<{
  progress: FoundationProgress
  setProgress: Dispatch<SetStateAction<FoundationProgress>>
} | null>(null)
const foundationStorageKey = 'english-practice:foundation-v1'
const dateLabel = (timestamp: number) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Bangkok',
  }).format(timestamp)

export function FoundationProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(() => {
    try {
      return parseFoundationProgress(localStorage.getItem(foundationStorageKey))
    } catch {
      return freshFoundationProgress()
    }
  })
  const [saveFailed, setSaveFailed] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(foundationStorageKey, JSON.stringify(progress))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [progress])
  return (
    <FoundationContext.Provider value={{ progress, setProgress }}>
      {saveFailed && (
        <div className="notice foundation-notice" role="status">
          Trình duyệt chặn lưu tiến độ. Bạn vẫn học được, nhưng lịch ôn có thể
          mất khi đóng trang.
        </div>
      )}
      {children}
    </FoundationContext.Provider>
  )
}
function useFoundation() {
  const context = useContext(FoundationContext)
  if (!context) throw new Error('FoundationProvider is missing')
  return context
}

export function FoundationOverview({
  onVocabulary,
  onGrammar,
  onPronunciation,
  onAssembly,
}: {
  onVocabulary: () => void
  onGrammar: () => void
  onPronunciation: () => void
  onAssembly: () => void
}) {
  const { progress } = useFoundation()
  const reviewed = vocabulary.filter((w) => progress.words[w.id]).length
  return (
    <section className="foundation-overview" aria-labelledby="foundation-title">
      <div className="section-heading">
        <h2 id="foundation-title">Bắt đầu lại từ căn bản</h2>
        <span className="muted">Chọn một phần, học từng bước</span>
      </div>
      <div className="foundation-entry-grid">
        <button onClick={onVocabulary} className="foundation-entry">
          <span className="entry-number">01</span>
          <strong>Từ vựng & ôn từ</strong>
          <span>{vocabulary.length} từ/cụm · ghép nghĩa · thẻ nhớ</span>
          <small>
            {reviewed
              ? `Đã ôn ${reviewed}/${vocabulary.length} từ`
              : 'Bắt đầu bằng 6 từ quen thuộc'}{' '}
            →
          </small>
        </button>
        <button onClick={onGrammar} className="foundation-entry">
          <span className="entry-number">02</span>
          <strong>Ngữ pháp & các thì</strong>
          <span>To be · công thức · {grammarTopics.length} bài căn bản</span>
          <small>Đọc hiểu rồi làm bài tập →</small>
        </button>
        <button onClick={onPronunciation} className="foundation-entry">
          <span className="entry-number">03</span>
          <strong>Phát âm từng chút</strong>
          <span>IPA · cách đặt miệng · nghe & nhắc lại</span>
          <small>{pronunciationLessons.length} mục phát âm để bắt đầu →</small>
        </button>
        <button onClick={onAssembly} className="foundation-entry">
          <span className="entry-number">04</span>
          <strong>Ghép từ thành câu</strong>
          <span>
            {assemblySentences.length} câu · có nghĩa Việt · có công thức
          </span>
          <small>Tự ráp một câu dùng được →</small>
        </button>
      </div>
    </section>
  )
}

function Quiz({
  questions,
  title,
  onComplete,
  onBack,
}: {
  questions: PracticeQuestion[]
  title: string
  onComplete: (session: Session) => void
  onBack: () => void
}) {
  const [queue, setQueue] = useState(questions)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [answer, setAnswer] = useState('')
  const [hinted, setHinted] = useState(false)
  const [feedback, setFeedback] = useState<Attempt | null>(null)
  const [finished, setFinished] = useState(false)
  const [pendingAdvance, setPendingAdvance] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)
  const question = queue[attempts.length]
  const result = summarize(attempts)
  useEffect(() => {
    if (!finished && !feedback && !question?.options) inputRef.current?.focus()
  }, [attempts.length, finished, feedback, question?.options])
  function check(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!answer.trim() || feedback || !question) return
    setFeedback({
      questionId: question.id,
      answer: answer.trim(),
      correct: gradeAnswer(answer, question.answers),
      hinted,
    })
    requestAnimationFrame(() => feedbackRef.current?.focus())
  }
  function advance() {
    if (!feedback || pendingAdvance) return
    setPendingAdvance(true)
    const updated = [...attempts, feedback]
    setAttempts(updated)
    setAnswer('')
    setHinted(false)
    setFeedback(null)
    if (updated.length === queue.length) {
      setFinished(true)
      onComplete({ completedAt: new Date().toISOString(), attempts: updated })
    }
    requestAnimationFrame(() => setPendingAdvance(false))
  }
  function retry() {
    const weakIds = attempts
      .filter((a) => !a.correct || a.hinted)
      .map((a) => a.questionId)
    setQueue(
      weakIds.length ? queue.filter((q) => weakIds.includes(q.id)) : questions,
    )
    setAttempts([])
    setAnswer('')
    setHinted(false)
    setFeedback(null)
    setFinished(false)
  }
  return (
    <section className="foundation-quiz" aria-label={`Bài tập ${title}`}>
      <button className="text-button" onClick={onBack}>
        ← Về bài học
      </button>
      <h2>{title}</h2>
      {finished ? (
        <div className="panel result-panel">
          <h3>Đã hoàn thành buổi luyện</h3>
          <ResultStats attempts={attempts} />
          <p>
            Lượt đầu được tính riêng. Xem lời giải giúp sửa lỗi; buổi ôn sau mới
            kiểm tra việc nhớ lâu.
          </p>
          {attempts
            .filter((a) => !a.correct || a.hinted)
            .map((a) => {
              const q = queue.find((q) => q.id === a.questionId)!
              return (
                <div className="result-answer" key={q.id}>
                  <strong>{q.prompt}</strong>
                  <p lang="en">{q.canonical}</p>
                  <span>{q.translation}</span>
                </div>
              )
            })}
          <div className="result-actions">
            <button className="primary" onClick={retry}>
              {result.assisted + result.revisit
                ? 'Ôn lại câu cần nhớ'
                : 'Luyện lại bài này'}
            </button>
            <button className="secondary" onClick={onBack}>
              Về bài học
            </button>
          </div>
        </div>
      ) : (
        question && (
          <div className="quiz-card">
            <div className="section-heading">
              <span className="label">
                CÂU {attempts.length + 1} / {queue.length}
              </span>
              <span className="muted">
                {question.options
                  ? 'Chọn đáp án rồi kiểm tra'
                  : 'Chỉ nhập phần được hỏi'}
              </span>
            </div>
            <progress
              aria-label="Tiến độ bài ngữ pháp"
              value={attempts.length}
              max={queue.length}
            />
            <h3>{question.prompt}</h3>
            <form onSubmit={check}>
              {question.options ? (
                <fieldset className="answer-options" disabled={!!feedback}>
                  <legend>Đáp án của bạn</legend>
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className={answer === option ? 'chosen' : ''}
                    >
                      <input
                        type="radio"
                        name="grammar-answer"
                        value={option}
                        checked={answer === option}
                        onChange={() => setAnswer(option)}
                      />
                      <span lang="en">{option}</span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <label htmlFor="grammar-answer">Đáp án của bạn</label>
                  <input
                    ref={inputRef}
                    id="grammar-answer"
                    className="text-input"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    disabled={!!feedback}
                    autoComplete="off"
                    spellCheck={false}
                    lang="en"
                  />
                </>
              )}
              <div className="answer-actions">
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setHinted(true)}
                  disabled={hinted || !!feedback}
                >
                  {hinted ? 'Đã mở gợi ý' : 'Xem gợi ý'}
                </button>
                {!feedback && (
                  <button
                    type="submit"
                    className="primary"
                    disabled={!answer.trim()}
                  >
                    Kiểm tra đáp án
                  </button>
                )}
              </div>
            </form>
            {hinted && !feedback && (
              <p className="hint" role="status">
                {question.hint}
              </p>
            )}
            {feedback && (
              <div
                ref={feedbackRef}
                tabIndex={-1}
                className={`feedback ${feedback.correct ? 'correct' : 'revisit'}`}
                role="status"
              >
                <strong>
                  {feedback.correct
                    ? feedback.hinted
                      ? 'Đúng, có dùng gợi ý.'
                      : 'Đúng ở lượt đầu.'
                    : 'Cần xem lại điểm này.'}
                </strong>
                <p lang="en" className="correct-answer">
                  {question.canonical}
                </p>
                <p>{question.translation}</p>
                <div className="explanation">
                  <strong>Vì sao?</strong>
                  <p>{question.explanation}</p>
                </div>
                <button
                  className="primary"
                  onClick={advance}
                  disabled={pendingAdvance}
                >
                  {attempts.length + 1 === queue.length
                    ? 'Xem kết quả'
                    : 'Câu tiếp theo'}
                </button>
              </div>
            )}
          </div>
        )
      )}
    </section>
  )
}
function ResultStats({ attempts }: { attempts: Attempt[] }) {
  const result = summarize(attempts)
  return (
    <div className="stats">
      <div>
        <strong>
          {result.independent}
          <small>/{result.total}</small>
        </strong>
        <span>Tự trả lời đúng</span>
      </div>
      <div>
        <strong>{result.assisted}</strong>
        <span>Đúng nhờ gợi ý</span>
      </div>
      <div>
        <strong>{result.revisit}</strong>
        <span>Cần ôn lại</span>
      </div>
    </div>
  )
}

export function GrammarView() {
  const { progress, setProgress } = useFoundation()
  const [selected, setSelected] = useState<GrammarTopic | null>(null)
  const [group, setGroup] = useState('all')
  const [playing, setPlaying] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  function pick(topic: GrammarTopic | null) {
    setSelected(topic)
    setPlaying(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => titleRef.current?.focus())
  }
  const session = selected ? progress.grammar[selected.id] : undefined
  const topics = grammarTopics.filter(
    (topic) => group === 'all' || topic.group === group,
  )
  return (
    <>
      <div className="eyebrow">GRAMMAR · NGỮ PHÁP CĂN BẢN</div>
      <h1 ref={titleRef} tabIndex={-1} className="compact-heading">
        {selected ? selected.title : 'Hiểu công thức, rồi dùng thành câu.'}
      </h1>
      {!selected ? (
        <>
          <p className="lead">
            Bắt đầu với chủ ngữ và to be, rồi học cách nói việc thường làm, đang
            làm, đã làm và dự định.
          </p>
          <div className="glossary">
            <strong>Đọc công thức thế nào?</strong>
            <p>
              <b>S</b> = chủ ngữ · <b>V</b> = động từ · <b>O</b> = tân ngữ ·{' '}
              <b>V nguyên mẫu</b> = dạng chưa thêm -s / -ed / -ing · <b>V2</b> =
              dạng quá khứ.
            </p>
          </div>
          <div className="context-buttons" aria-label="Nhóm ngữ pháp">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'foundation', label: 'Nền tảng & to be' },
              { id: 'tense', label: 'Các thì & tương lai' },
            ].map((item) => (
              <button
                key={item.id}
                aria-pressed={group === item.id}
                className={group === item.id ? 'selected' : ''}
                onClick={() => setGroup(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="topic-grid">
            {topics.map((topic) => {
              const old = progress.grammar[topic.id]
              return (
                <button
                  className="topic-card"
                  key={topic.id}
                  onClick={() => pick(topic)}
                >
                  <span className="pill">
                    {topic.group === 'foundation'
                      ? 'NỀN TẢNG'
                      : 'THÌ & THỜI GIAN'}
                  </span>
                  <h2>{topic.title}</h2>
                  <p lang="en">{topic.en}</p>
                  <span>
                    {old
                      ? `Lượt gần nhất: ${summarize(old.attempts).independent}/${old.attempts.length} tự đúng`
                      : `${topic.questions.length} câu luyện có giải thích`}
                  </span>
                  <strong>Học bài này →</strong>
                </button>
              )
            })}
          </div>
          <div className="learning-tip">
            <p>
              <strong>Đi theo thứ tự nếu đang học lại:</strong> đại từ → to be →
              a / an → can → hiện tại đơn → tiếp diễn → quá khứ → cách nói tương
              lai.
            </p>
          </div>
        </>
      ) : playing ? (
        <Quiz
          key={selected.id}
          questions={selected.questions}
          title={`Luyện: ${selected.title}`}
          onBack={() => setPlaying(false)}
          onComplete={(newSession) =>
            setProgress((p) => ({
              ...p,
              grammar: { ...p.grammar, [selected.id]: newSession },
            }))
          }
        />
      ) : (
        <>
          <button className="text-button" onClick={() => pick(null)}>
            ← Tất cả bài ngữ pháp
          </button>
          <p className="lead">{selected.intro}</p>
          <div className="formula-grid">
            {selected.formulas.map((form) => (
              <section className="formula-card" key={form.label}>
                <span className="label">{form.label}</span>
                <p className="formula-text">{form.formula}</p>
                <p>{form.note}</p>
              </section>
            ))}
          </div>
          <section className="panel grammar-section">
            <h2>Hiểu cách dùng</h2>
            <ul>
              {selected.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <h2>Ví dụ Anh–Việt</h2>
            {selected.examples.map((example) => (
              <div className="bilingual-example" key={example.en}>
                <p lang="en">{example.en}</p>
                <p>{example.vi}</p>
              </div>
            ))}
          </section>
          <section className="common-mistake">
            <h2>Lỗi dễ gặp</h2>
            <p>
              <span>Cần sửa</span> <s lang="en">{selected.mistake.wrong}</s>
            </p>
            <p>
              <span>Dùng đúng</span>{' '}
              <strong lang="en">{selected.mistake.right}</strong>
            </p>
            <p>{selected.mistake.why}</p>
          </section>
          <div className="learning-tip">
            <p>
              <strong>Mẹo nhớ:</strong> {selected.tip}
            </p>
          </div>
          <div className="lesson-controls">
            <button
              className="primary"
              onClick={() => {
                setPlaying(true)
                window.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              Luyện {selected.questions.length} câu trong bài
            </button>
            <a
              className="source-link"
              href={selected.source}
              target="_blank"
              rel="noreferrer"
            >
              Đối chiếu ngữ pháp · British Council ↗
            </a>
          </div>
          {session && (
            <p className="storage-note">
              Đã lưu lượt luyện gần nhất trên trình duyệt này:{' '}
              {summarize(session.attempts).independent}/
              {session.attempts.length} câu tự đúng.
            </p>
          )}
        </>
      )}
    </>
  )
}

export function VocabularyView({ onSpeak }: { onSpeak: Speak }) {
  const { progress } = useFoundation()
  const [topic, setTopic] = useState('Đời sống')
  const [mode, setMode] = useState('study')
  const words = useMemo(
    () => vocabulary.filter((w) => w.topic === topic),
    [topic],
  )
  const reviewed = words.filter((w) => progress.words[w.id]).length
  const due = words.filter(
    (w) => progress.words[w.id]?.dueAt <= Date.now(),
  ).length
  return (
    <>
      <div className="eyebrow">VOCABULARY · TỪ VỰNG</div>
      <h1 className="compact-heading">Học từ, nhớ cụm, dùng trong câu.</h1>
      <p className="lead">
        Chọn một nhóm 6 từ. Xem nghĩa và ví dụ trước, rồi tự nhớ lại hoặc ghép
        từ với nghĩa.
      </p>
      <div className="context-buttons" aria-label="Chủ đề từ vựng">
        {['Đời sống', 'Công việc', 'CNTT', 'TMĐT', 'Game'].map((item) => (
          <button
            key={item}
            aria-pressed={topic === item}
            className={topic === item ? 'selected' : ''}
            onClick={() => setTopic(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="vocabulary-meta">
        <span>{words.length - reviewed} từ chưa ôn</span>
        <span>{due} từ đến lịch</span>
        <span>{reviewed} từ đã ôn</span>
      </div>
      <div className="study-modes" aria-label="Cách học từ">
        {[
          { id: 'study', label: 'Học Anh–Việt' },
          { id: 'flashcards', label: 'Thẻ nhớ & lịch ôn' },
          { id: 'matching', label: 'Ghép từ với nghĩa' },
        ].map((item) => (
          <button
            key={item.id}
            aria-pressed={mode === item.id}
            className={mode === item.id ? 'selected' : ''}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {mode === 'study' && (
        <div className="word-grid">
          {words.map((word) => (
            <article className="word-card" key={word.id}>
              <div className="section-heading">
                <span className="label">{word.pos}</span>
                <button
                  className="icon-button"
                  onClick={() => onSpeak(word.en)}
                  aria-label={`Nghe từ ${word.en}`}
                >
                  Nghe
                </button>
              </div>
              <h2 lang="en">{word.en}</h2>
              <p className="word-meaning">{word.vi}</p>
              <div className="bilingual-example">
                <p lang="en">{word.example}</p>
                <p>{word.exampleVi}</p>
              </div>
              <p className="word-memory">
                <strong>Mẹo nhớ:</strong> {word.memory}
              </p>
            </article>
          ))}
        </div>
      )}
      {mode === 'flashcards' && (
        <Flashcards key={topic} words={words} onSpeak={onSpeak} />
      )}
      {mode === 'matching' && <WordMatching key={topic} words={words} />}
    </>
  )
}

function Flashcards({
  words,
  onSpeak,
}: {
  words: VocabularyWord[]
  onSpeak: Speak
}) {
  const { progress, setProgress } = useFoundation()
  const [queue, setQueue] = useState(() =>
    words.filter(
      (w) => !progress.words[w.id] || progress.words[w.id].dueAt <= Date.now(),
    ),
  )
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [reverse, setReverse] = useState(false)
  const [lastDue, setLastDue] = useState<number | null>(null)
  const word = queue[index]
  function rate(remembered: boolean) {
    if (!word || !revealed) return
    const review = scheduleWord(progress.words[word.id], remembered, Date.now())
    setProgress((p) => ({ ...p, words: { ...p.words, [word.id]: review } }))
    setLastDue(review.dueAt)
    setIndex((i) => i + 1)
    setRevealed(false)
  }
  const nextDue = words
    .map((w) => progress.words[w.id]?.dueAt)
    .filter((due): due is number => !!due)
    .sort((a, b) => a - b)[0]
  return (
    <section className="panel flashcard-panel">
      <div className="section-heading">
        <h2>Nhớ lại trước khi lật thẻ</h2>
        <button
          className="text-button"
          onClick={() => {
            setReverse((v) => !v)
            setRevealed(false)
          }}
        >
          {reverse ? 'Đang Việt → Anh' : 'Đang Anh → Việt'} · đổi chiều
        </button>
      </div>
      {word ? (
        <>
          <p className="muted">
            Thẻ {index + 1} / {queue.length} · tự đánh giá mức nhớ của bạn
          </p>
          <div className="flashcard">
            <span className="label">
              {reverse
                ? 'Nói từ / cụm tiếng Anh tương ứng'
                : 'Tự nhớ nghĩa tiếng Việt'}
            </span>
            <h3 lang={reverse ? 'vi' : 'en'}>{reverse ? word.vi : word.en}</h3>
            {!reverse && (
              <button className="icon-button" onClick={() => onSpeak(word.en)}>
                Nghe từ
              </button>
            )}
            {!revealed ? (
              <button className="primary" onClick={() => setRevealed(true)}>
                Lật thẻ xem đáp án
              </button>
            ) : (
              <div className="revealed-answer">
                <p
                  className="flashcard-translation"
                  lang={reverse ? 'en' : 'vi'}
                >
                  {reverse ? word.en : word.vi}
                </p>
                <p lang="en">{word.example}</p>
                <p>{word.exampleVi}</p>
                <p className="word-memory">{word.memory}</p>
                <div className="result-actions">
                  <button className="secondary" onClick={() => rate(false)}>
                    Chưa nhớ · ôn sau 10 phút
                  </button>
                  <button className="primary" onClick={() => rate(true)}>
                    Đã tự nhớ được
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flashcard-finished">
          <h3>
            {queue.length
              ? 'Đã ôn hết lượt này.'
              : 'Nhóm này chưa có từ đến lịch.'}
          </h3>
          <p>
            {nextDue
              ? `Lượt ôn gần nhất: ${dateLabel(nextDue)} (giờ Việt Nam).`
              : 'Bạn có thể bắt đầu một lượt luyện cả nhóm.'}
          </p>
          <button
            className="secondary"
            onClick={() => {
              setQueue(shuffled(words))
              setIndex(0)
              setRevealed(false)
            }}
          >
            Luyện lại cả nhóm {words.length} từ
          </button>
        </div>
      )}
      {lastDue && (
        <p className="notice" role="status">
          Đã lưu từ vừa ôn. Gặp lại lúc {dateLabel(lastDue)}. Luyện sớm trước
          hạn không tự tăng mức nhớ.
        </p>
      )}
      <p className="storage-note">
        Chưa nhớ: ôn lại sau 10 phút. Nhớ ở lượt đến hạn: giãn 1 → 3 → 7 → 14
        ngày. Đây là tự đánh giá; nhìn đáp án rồi nhận ra từ chưa có nghĩa là đã
        tự nhớ được.
      </p>
    </section>
  )
}

function WordMatching({ words }: { words: VocabularyWord[] }) {
  const [round, setRound] = useState(0)
  const cards = useMemo(
    () =>
      [
        ...words.slice((round * 4) % words.length),
        ...words.slice(0, (round * 4) % words.length),
      ].slice(0, 4),
    [words, round],
  )
  const meanings = useMemo(() => shuffled(cards), [cards])
  const [selected, setSelected] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [attempted, setAttempted] = useState<Record<string, boolean>>({})
  const [message, setMessage] = useState(
    'Chọn một từ tiếng Anh, rồi chọn nghĩa tiếng Việt tương ứng.',
  )
  function chooseMeaning(id: string) {
    if (!selected) {
      setMessage('Chọn từ tiếng Anh trước nhé.')
      return
    }
    const correct = selected === id
    const word = cards.find((w) => w.id === selected)!
    setAttempted((old) =>
      selected in old ? old : { ...old, [selected]: correct },
    )
    if (correct) {
      setMatched((old) => [...old, selected])
      setSelected(null)
      setMessage(`Đúng: ${word.en} — ${word.vi}.`)
    } else
      setMessage(
        `Chưa khớp. “${word.en}” nghĩa là “${word.vi}”. Thử chọn lại nghĩa đúng nhé.`,
      )
  }
  function nextRound() {
    setRound((r) => r + 1)
    setMatched([])
    setAttempted({})
    setSelected(null)
    setMessage('Chọn một từ tiếng Anh, rồi chọn nghĩa tiếng Việt tương ứng.')
  }
  return (
    <section className="panel matching-panel">
      <div className="section-heading">
        <h2>Ghép từ với nghĩa</h2>
        <span className="muted">
          {matched.length}/{cards.length} cặp
        </span>
      </div>
      <p className="matching-message" role="status">
        {message}
      </p>
      <div className="matching-columns">
        <div>
          <h3>Tiếng Anh</h3>
          {cards.map((word) => (
            <button
              className={`${selected === word.id ? 'selected' : ''} ${matched.includes(word.id) ? 'matched' : ''}`}
              key={word.id}
              disabled={matched.includes(word.id)}
              aria-pressed={selected === word.id}
              onClick={() => {
                setSelected(word.id)
                setMessage(
                  `Đang chọn “${word.en}”. Chọn nghĩa ở cột tiếng Việt.`,
                )
              }}
              lang="en"
            >
              {word.en}
              {matched.includes(word.id) && ' ✓'}
            </button>
          ))}
        </div>
        <div>
          <h3>Tiếng Việt</h3>
          {meanings.map((word) => (
            <button
              key={word.id}
              disabled={matched.includes(word.id)}
              className={matched.includes(word.id) ? 'matched' : ''}
              onClick={() => chooseMeaning(word.id)}
            >
              {word.vi}
              {matched.includes(word.id) && ' ✓'}
            </button>
          ))}
        </div>
      </div>
      {matched.length === cards.length && (
        <div className="match-result" role="status">
          <p>
            Đã ghép đủ {cards.length} cặp · đúng ngay lần chọn đầu:{' '}
            {Object.values(attempted).filter(Boolean).length}/{cards.length}.
          </p>
          <button className="primary" onClick={nextRound}>
            Thử nhóm tiếp theo
          </button>
        </div>
      )}
    </section>
  )
}

export function PronunciationView({ onSpeak }: { onSpeak: Speak }) {
  const [selected, setSelected] = useState(pronunciationLessons[0])
  return (
    <>
      <div className="eyebrow">PRONUNCIATION · PHÁT ÂM</div>
      <h1 className="compact-heading">Nghe rõ, nói từng cụm.</h1>
      <p className="lead">
        Nghe mẫu → xem cách tạo âm → nhắc lại từ → nói cả câu. Mỗi lần tập một
        điểm nhỏ.
      </p>
      <div className="pronunciation-layout">
        <div className="pronunciation-menu" aria-label="Bài phát âm">
          {pronunciationLessons.map((lesson, index) => (
            <button
              key={lesson.id}
              className={selected.id === lesson.id ? 'selected' : ''}
              aria-pressed={selected.id === lesson.id}
              onClick={() => setSelected(lesson)}
            >
              <span>0{index + 1}</span>
              {lesson.title}
            </button>
          ))}
        </div>
        <section className="panel pronunciation-detail">
          <h2>{selected.title}</h2>
          <p>{selected.explanation}</p>
          <div className="sound-words">
            {selected.words.map((word) => (
              <article key={word.en}>
                <h3 lang="en">{word.en}</h3>
                <span className="ipa">{word.ipa}</span>
                <p>{word.vi}</p>
                <button
                  className="secondary"
                  aria-label={`Nghe phát âm ${word.en}`}
                  onClick={() => onSpeak(word.en, 0.75)}
                >
                  Nghe chậm
                </button>
              </article>
            ))}
          </div>
          <div className="learning-tip">
            <p>
              <strong>Cách tập:</strong> {selected.tip}
            </p>
          </div>
          <div className="bilingual-example">
            <p lang="en">{selected.phrase}</p>
            <p>{selected.phraseVi}</p>
          </div>
          <div className="result-actions">
            <button
              className="primary"
              onClick={() => onSpeak(selected.phrase, 0.75)}
            >
              Nghe câu chậm
            </button>
            <button
              className="secondary"
              onClick={() => onSpeak(selected.phrase, 1)}
            >
              Nghe tốc độ thường
            </button>
          </div>
          <a
            className="source-link"
            href={selected.source}
            target="_blank"
            rel="noreferrer"
          >
            Đối chiếu IPA / nghe giọng từ điển · Cambridge ↗
          </a>
        </section>
      </div>
      <p className="storage-note">
        Âm đọc dùng giọng tiếng Anh có sẵn trên thiết bị, có thể khác nhẹ phiên
        âm Anh–Anh. Đây là bài nghe và tự nhắc lại; web chưa chấm điểm phát âm
        qua micro.
      </p>
    </>
  )
}

export function SentenceBuilder() {
  const { progress, setProgress } = useFoundation()
  const [index, setIndex] = useState(0)
  const sentence = assemblySentences[index]
  const [pool, setPool] = useState(() =>
    shuffled(assemblySentences[0].tokens.map((text, id) => ({ text, id }))),
  )
  const [chosen, setChosen] = useState<number[]>([])
  const [hinted, setHinted] = useState(false)
  const [feedback, setFeedback] = useState<Attempt | null>(null)
  const [firstAttempt, setFirstAttempt] = useState<Attempt | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [finished, setFinished] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const answer = chosen
    .map((id) => pool.find((token) => token.id === id)!.text)
    .join(' ')
  function check() {
    if (!chosen.length || feedback) return
    const current = {
      questionId: sentence.id,
      answer,
      hinted,
      correct: gradeAnswer(answer, [sentence.en]),
    }
    setFeedback(current)
    if (!firstAttempt) setFirstAttempt(current)
  }
  function resetTokens() {
    setChosen([])
    setFeedback(null)
    setHinted(true)
  }
  function advance() {
    if (!firstAttempt || !feedback) return
    const updated = [...attempts, firstAttempt]
    setAttempts(updated)
    if (index === assemblySentences.length - 1) {
      setFinished(true)
      setProgress((p) => ({
        ...p,
        assembly: { completedAt: new Date().toISOString(), attempts: updated },
      }))
      return
    }
    const next = index + 1
    setIndex(next)
    setPool(
      shuffled(
        assemblySentences[next].tokens.map((text, id) => ({ text, id })),
      ),
    )
    setChosen([])
    setHinted(false)
    setFeedback(null)
    setFirstAttempt(null)
    requestAnimationFrame(() => titleRef.current?.focus())
  }
  function restart() {
    setIndex(0)
    setPool(
      shuffled(assemblySentences[0].tokens.map((text, id) => ({ text, id }))),
    )
    setChosen([])
    setHinted(false)
    setFeedback(null)
    setFirstAttempt(null)
    setAttempts([])
    setFinished(false)
  }
  return (
    <section className="sentence-builder">
      <div className="eyebrow">BUILD A SENTENCE · GHÉP CÂU</div>
      <h1 className="compact-heading">Ráp từ thành câu có nghĩa.</h1>
      <p className="lead">
        Đọc ý tiếng Việt, bấm các từ theo thứ tự. Bấm lại một từ trong câu để bỏ
        từ đó.
      </p>
      {finished ? (
        <div className="panel result-panel">
          <h2>Đã ghép xong {assemblySentences.length} câu</h2>
          <ResultStats attempts={attempts} />
          <p>
            Kết quả ghi nhận lần kiểm tra đầu của mỗi câu. Ghép lại sau khi xem
            lời giải không biến câu sai thành điểm tự đúng.
          </p>
          <button className="primary" onClick={restart}>
            Luyện lại cả bộ câu
          </button>
        </div>
      ) : (
        <div className="quiz-card">
          <div className="section-heading">
            <span className="label">
              CÂU {index + 1} / {assemblySentences.length}
            </span>
            <span className="muted">Ghép tất cả {pool.length} từ</span>
          </div>
          <h2 ref={titleRef} tabIndex={-1}>
            {sentence.vi}
          </h2>
          <div className="sentence-target" aria-label="Câu bạn đã ghép">
            {chosen.length ? (
              chosen.map((id, position) => (
                <button
                  key={id}
                  disabled={!!feedback}
                  aria-label={`Bỏ từ ${pool.find((token) => token.id === id)!.text} ở vị trí ${position + 1}`}
                  onClick={() =>
                    setChosen((old) => old.filter((tokenId) => tokenId !== id))
                  }
                  lang="en"
                >
                  {pool.find((token) => token.id === id)!.text}
                </button>
              ))
            ) : (
              <span>Chọn từ bên dưới để bắt đầu…</span>
            )}
          </div>
          <div className="word-pool" aria-label="Các từ để ghép">
            {pool.map((token) => (
              <button
                key={token.id}
                disabled={chosen.includes(token.id) || !!feedback}
                onClick={() => setChosen((old) => [...old, token.id])}
                lang="en"
              >
                {token.text}
              </button>
            ))}
          </div>
          <div className="answer-actions">
            <button
              className="text-button"
              onClick={() => setHinted(true)}
              disabled={hinted || !!feedback}
            >
              Gợi ý cấu trúc
            </button>
            <button
              className="secondary"
              onClick={() => setChosen([])}
              disabled={!chosen.length || !!feedback}
            >
              Xếp lại
            </button>
            {!feedback && (
              <button
                className="primary"
                onClick={check}
                disabled={chosen.length !== pool.length}
              >
                Kiểm tra câu ghép
              </button>
            )}
          </div>
          {hinted && !feedback && (
            <p className="hint" role="status">
              {sentence.formula}. Bắt đầu bằng “{sentence.tokens[0]}”.
            </p>
          )}
          {feedback && (
            <div
              className={`feedback ${feedback.correct ? 'correct' : 'revisit'}`}
              role="status"
            >
              <strong>
                {feedback.correct
                  ? firstAttempt && !firstAttempt.correct
                    ? 'Đã sửa được câu này.'
                    : feedback.hinted
                      ? 'Ghép đúng với gợi ý.'
                      : 'Ghép đúng ở lượt đầu.'
                  : 'Thứ tự từ chưa đúng với ý cần diễn đạt.'}
              </strong>
              <p className="correct-answer" lang="en">
                {sentence.en}
              </p>
              <p>{sentence.vi}</p>
              <div className="explanation">
                <strong>Công thức: {sentence.formula}</strong>
                <p>{sentence.explanation}</p>
              </div>
              <div className="result-actions">
                {!feedback.correct && (
                  <button className="secondary" onClick={resetTokens}>
                    Thử ghép lại câu này
                  </button>
                )}
                <button className="primary" onClick={advance}>
                  {index + 1 === assemblySentences.length
                    ? 'Xem kết quả ghép câu'
                    : 'Câu tiếp theo'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {progress.assembly && !finished && (
        <p className="storage-note">
          Lượt hoàn thành gần nhất:{' '}
          {summarize(progress.assembly.attempts).independent}/
          {progress.assembly.attempts.length} câu tự ghép đúng.
        </p>
      )}
    </section>
  )
}
