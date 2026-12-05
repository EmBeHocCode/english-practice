import { useEffect, useRef, useState } from 'react'
import lesson from './data/lesson.json'
import {
  FoundationProvider,
  FoundationOverview,
  GrammarView,
  VocabularyView,
  PronunciationView,
  SentenceBuilder,
} from './components/Foundation'
import {
  emptyProgress,
  gradeAnswer,
  parseProgress,
  summarize,
  type Attempt,
  type Progress,
} from './lib/learning'

type View =
  | 'today'
  | 'learn'
  | 'review'
  | 'practice'
  | 'vocabulary'
  | 'grammar'
  | 'pronunciation'
  | 'assembly'
type Question = (typeof lesson.questions)[number]
const storageKey = 'english-practice:sample-v1'
const nav: { id: View; label: string; en: string; icon: string }[] = [
  { id: 'today', label: 'Hôm nay', en: 'Your daily space', icon: 'home' },
  {
    id: 'vocabulary',
    label: 'Từ vựng & ôn từ',
    en: 'Vocabulary',
    icon: 'repeat',
  },
  { id: 'grammar', label: 'Ngữ pháp căn bản', en: 'Grammar', icon: 'book' },
  { id: 'pronunciation', label: 'Phát âm', en: 'Pronunciation', icon: 'sound' },
  { id: 'practice', label: 'Luyện tập', en: 'Practice', icon: 'chat' },
]

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    book: 'M12 5v16M3 3h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v16h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Z',
    repeat:
      'm17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3',
    chat: 'M21 11a8 8 0 0 1-8 8H7l-5 3V11a9 9 0 0 1 19 0ZM7 10h10M7 14h6',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    check: 'm5 12 4 4L19 6',
    sound: 'M11 5 6 9H3v6h3l5 4ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    bulb: 'M9 18h6m-6 3h6m-8-9a7 7 0 1 1 10 0c-1 1-2 2-2 4H9c0-2-1-3-2-4Z',
    clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] ?? paths.book} />
    </svg>
  )
}

export default function App() {
  const [view, setView] = useState<View>('today')
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      return parseProgress(localStorage.getItem(storageKey))
    } catch {
      return { ...emptyProgress }
    }
  })
  const [saveWarning, setSaveWarning] = useState(false)
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [showTranslation, setShowTranslation] = useState(true)
  const [audioWarning, setAudioWarning] = useState('')
  const [selectedContext, setSelectedContext] = useState('Công việc')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [quiz, setQuiz] = useState<Question[] | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [input, setInput] = useState('')
  const [hinted, setHinted] = useState(false)
  const [feedback, setFeedback] = useState<Attempt | null>(null)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress))
      setSaveWarning(false)
    } catch {
      setSaveWarning(true)
    }
  }, [progress])
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  function navigate(next: View) {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setView(next)
    setQuiz(null)
    setFinished(false)
    setAudioWarning('')
    window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => headingRef.current?.focus())
  }
  function startQuiz(mode: 'review' | 'practice') {
    const ids =
      progress.lastSession?.attempts
        .filter((a) => !a.correct || a.hinted)
        .map((a) => a.questionId) ?? []
    const selected =
      mode === 'review' && ids.length
        ? lesson.questions.filter((q) => ids.includes(q.id))
        : lesson.questions
    setQuiz(selected)
    setAttempts([])
    setInput('')
    setHinted(false)
    setFeedback(null)
    setFinished(false)
  }
  function submitAnswer(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!quiz || feedback || !input.trim()) return
    const question = quiz[attempts.length]
    const attempt = {
      questionId: question.id,
      correct: gradeAnswer(input, question.answers),
      hinted,
      answer: input.trim(),
    }
    setFeedback(attempt)
  }
  function nextQuestion() {
    if (!quiz || !feedback) return
    const updated = [...attempts, feedback]
    setAttempts(updated)
    setInput('')
    setHinted(false)
    setFeedback(null)
    if (updated.length === quiz.length) {
      setFinished(true)
      setProgress((p) => ({
        ...p,
        lastSession: {
          completedAt: new Date().toISOString(),
          attempts: updated,
        },
      }))
    }
  }
  function speak(text: string, rate = 0.85) {
    if (!('speechSynthesis' in window)) {
      setAudioWarning(
        'Trình duyệt này chưa hỗ trợ đọc câu. Bạn vẫn có thể đọc thành tiếng theo mẫu.',
      )
      return
    }
    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(text)
    const voices = window.speechSynthesis.getVoices()
    const voice =
      voices.find((voice) => voice.lang.toLowerCase() === 'en-gb') ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith('en'))
    if (voice) speech.voice = voice
    speech.lang = voice?.lang ?? 'en-GB'
    speech.rate = rate
    speech.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled')
        setAudioWarning(
          'Chưa phát được âm thanh trên thiết bị này. Bạn thử lại hoặc đọc theo câu mẫu nhé.',
        )
    }
    setAudioWarning('')
    window.speechSynthesis.speak(speech)
  }

  const summary = progress.lastSession
    ? summarize(progress.lastSession.attempts)
    : null
  const needsReview = summary ? summary.assisted + summary.revisit : 0
  const phrase = lesson.phrases[phraseIndex]
  const question = quiz?.[attempts.length]
  const result = summarize(attempts)
  const contextPhrase = lesson.phrases.find(
    (p) => p.context === selectedContext,
  )!

  return (
    <FoundationProvider>
      <div className="app-shell">
        <a className="skip-link" href="#main">
          Đến nội dung chính
        </a>
        <aside className="sidebar">
          <a
            className="brand"
            href="#"
            onClick={(event) => {
              event.preventDefault()
              navigate('today')
            }}
            aria-label="English Practice — trang hôm nay"
          >
            <span className="brand-mark">
              ep<span>.</span>
            </span>
            <span>
              English
              <br />
              <strong>Practice</strong>
            </span>
          </a>
          <div className="sidebar-caption">GÓC HỌC CỦA BẠN</div>
          <nav aria-label="Điều hướng chính">
            {nav.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${view === item.id || (item.id === 'practice' && ['learn', 'review', 'assembly'].includes(view)) ? 'active' : ''}`}
                aria-current={
                  view === item.id ||
                  (item.id === 'practice' &&
                    ['learn', 'review', 'assembly'].includes(view))
                    ? 'page'
                    : undefined
                }
                onClick={() => navigate(item.id)}
              >
                <Icon name={item.icon} />
                <span>
                  {item.label}
                  <small>{item.en}</small>
                </span>
                {item.id === 'practice' && needsReview > 0 && (
                  <span className="nav-count">{needsReview}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="sidebar-note">
            <span className="tiny-dot" />
            Từng chút, mỗi ngày.<p>Một câu dùng được cũng là một bước tiến.</p>
          </div>
          <div className="sidebar-footer">Căn bản & thực hành · 0.2</div>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <span>KHÔNG GIAN HỌC TẬP</span>
            <div className="language-tag">
              EN <span>↔</span> VI
            </div>
          </header>
          <main id="main" className="main-content">
            {saveWarning && (
              <div className="notice" role="status">
                Trình duyệt đang chặn lưu dữ liệu. Bạn vẫn học được, nhưng kết
                quả buổi này có thể mất khi đóng trang.
              </div>
            )}
            {audioWarning && ['vocabulary', 'pronunciation'].includes(view) && (
              <div className="notice" role="status">
                {audioWarning}
              </div>
            )}
            {view === 'vocabulary' && <VocabularyView onSpeak={speak} />}
            {view === 'grammar' && <GrammarView />}
            {view === 'pronunciation' && <PronunciationView onSpeak={speak} />}
            {view === 'assembly' && <SentenceBuilder />}
            {view === 'today' && (
              <>
                <div className="eyebrow">LET'S TAKE A SMALL STEP</div>
                <h1 tabIndex={-1} ref={headingRef}>
                  Ôn lại căn bản.
                  <br />
                  <span>Dùng được mỗi ngày.</span>
                </h1>
                <p className="lead">
                  Từ vựng, to be, các thì và cách phát âm — có cả Anh và Việt.
                  <br className="desktop-break" /> Học một ý, tự thử, rồi dùng
                  trong cuộc sống và công việc.
                </p>
                <FoundationOverview
                  onVocabulary={() => navigate('vocabulary')}
                  onGrammar={() => navigate('grammar')}
                  onPronunciation={() => navigate('pronunciation')}
                  onAssembly={() => navigate('assembly')}
                />
                <section className="daily-card" aria-labelledby="daily-title">
                  <div className="daily-copy">
                    <div className="card-kicker">
                      <span className="pill">THỰC HÀNH HỘI THOẠI</span>
                      <span>
                        <Icon name="clock" size={15} />
                        {lesson.duration}
                      </span>
                    </div>
                    <h2 id="daily-title">{lesson.title}</h2>
                    <p className="english-subtitle" lang="en">
                      {lesson.subtitle}
                    </p>
                    <p>5 mẫu câu · 3 câu luyện · Giải thích Anh–Việt</p>
                    <button
                      className="primary"
                      onClick={() => navigate('learn')}
                    >
                      {progress.learned ? 'Xem lại bài học' : 'Bắt đầu bài học'}
                      <Icon name="arrow" size={18} />
                    </button>
                  </div>
                  <div className="daily-example">
                    <div className="quote-mark">“</div>
                    <p lang="en">
                      Could you repeat
                      <br />
                      that, please?
                    </p>
                    <span>Bạn nhắc lại giúp tôi được không?</span>
                    <div className="example-line" />
                  </div>
                </section>
                <div className="two-columns">
                  <section className="panel" aria-labelledby="progress-title">
                    <div className="section-heading">
                      <h2 id="progress-title">Nhìn lại một chút</h2>
                      <span className="muted">Buổi gần nhất</span>
                    </div>
                    {summary ? (
                      <>
                        <div className="stats">
                          <div>
                            <strong>
                              {summary.independent}
                              <small>/{summary.total}</small>
                            </strong>
                            <span>Tự trả lời đúng</span>
                          </div>
                          <div>
                            <strong>{summary.assisted}</strong>
                            <span>Cần gợi ý</span>
                          </div>
                          <div>
                            <strong>{summary.revisit}</strong>
                            <span>Cần học lại</span>
                          </div>
                        </div>
                        <button
                          className="text-button"
                          onClick={() => navigate('review')}
                        >
                          Ôn những câu cần nhớ
                          <Icon name="arrow" size={16} />
                        </button>
                      </>
                    ) : (
                      <div className="empty-progress">
                        <span className="icon-circle">
                          <Icon name="book" size={22} />
                        </span>
                        <p>
                          Buổi học đầu tiên đang chờ bạn.
                          <small>
                            Kết quả sẽ hiện sau khi hoàn thành bài luyện.
                          </small>
                        </p>
                      </div>
                    )}
                    <p className="storage-note">
                      Tiến độ được lưu trên trình duyệt này.
                    </p>
                  </section>
                  <section className="panel memory-panel">
                    <div className="section-heading">
                      <h2>Một mẹo nhỏ</h2>
                      <Icon name="bulb" />
                    </div>
                    <h3>Nhớ cả cụm, rồi đổi tình huống.</h3>
                    <p lang="en">
                      Can you help me <strong>with this task?</strong>
                    </p>
                    <p className="muted">
                      Thay phần in đậm bằng{' '}
                      <span lang="en">with this order</span> hoặc{' '}
                      <span lang="en">with this game</span>. Bạn vừa có thêm hai
                      câu để dùng.
                    </p>
                  </section>
                </div>
                <section
                  className="context-section"
                  aria-labelledby="context-title"
                >
                  <div className="section-heading">
                    <h2 id="context-title">Một mẫu câu, nhiều tình huống</h2>
                    <span className="muted">Chạm để xem ví dụ</span>
                  </div>
                  <div className="context-buttons">
                    {['Công việc', 'CNTT', 'Thương mại điện tử', 'Game'].map(
                      (context) => (
                        <button
                          key={context}
                          className={
                            selectedContext === context ? 'selected' : ''
                          }
                          aria-pressed={selectedContext === context}
                          onClick={() => setSelectedContext(context)}
                        >
                          {context}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="context-example">
                    <p lang="en">{contextPhrase.en}</p>
                    <p>{contextPhrase.vi}</p>
                  </div>
                </section>
              </>
            )}
            {view === 'learn' && (
              <>
                <div className="eyebrow">LEARN · HỌC TỪNG CHÚT</div>
                <h1 className="compact-heading" tabIndex={-1} ref={headingRef}>
                  {lesson.title}
                </h1>
                <p className="lead">{lesson.intro}</p>
                <section className="pattern-box">
                  <span className="label">MẪU CÂU HÔM NAY</span>
                  <h2>{lesson.pattern}</h2>
                  <p>{lesson.patternMeaning}</p>
                </section>
                <div className="lesson-progress">
                  <span>
                    Mẫu câu {phraseIndex + 1} / {lesson.phrases.length}
                  </span>
                  <progress
                    aria-label="Tiến độ mẫu câu"
                    value={phraseIndex + 1}
                    max={lesson.phrases.length}
                  />
                </div>
                <section className="phrase-card">
                  <div className="section-heading">
                    <span className="pill">{phrase.context}</span>
                    <button
                      className="icon-button"
                      onClick={() => speak(phrase.en)}
                      aria-label="Nghe câu tiếng Anh"
                    >
                      <Icon name="sound" />
                      Nghe câu
                    </button>
                  </div>
                  <h2 lang="en">{phrase.en}</h2>
                  <button
                    className="text-button translation-toggle"
                    aria-expanded={showTranslation}
                    onClick={() => setShowTranslation((v) => !v)}
                  >
                    {showTranslation
                      ? 'Ẩn nghĩa để tự nhớ'
                      : 'Xem nghĩa tiếng Việt'}
                  </button>
                  {showTranslation && (
                    <p className="phrase-translation">{phrase.vi}</p>
                  )}
                  <div className="phrase-note">
                    <Icon name="bulb" />
                    <p>{phrase.note}</p>
                  </div>
                  {audioWarning && (
                    <p className="notice" role="status">
                      {audioWarning}
                    </p>
                  )}
                  <div className="lesson-controls">
                    <button
                      className="secondary"
                      disabled={phraseIndex === 0}
                      onClick={() => {
                        setPhraseIndex((i) => i - 1)
                        setShowTranslation(true)
                      }}
                    >
                      Câu trước
                    </button>
                    {phraseIndex < lesson.phrases.length - 1 ? (
                      <button
                        className="primary"
                        onClick={() => {
                          setPhraseIndex((i) => i + 1)
                          setShowTranslation(true)
                        }}
                      >
                        Câu tiếp theo
                        <Icon name="arrow" size={18} />
                      </button>
                    ) : (
                      <button
                        className="primary"
                        onClick={() => {
                          setProgress((p) => ({ ...p, learned: true }))
                          navigate('practice')
                        }}
                      >
                        Chuyển sang luyện
                        <Icon name="arrow" size={18} />
                      </button>
                    )}
                  </div>
                </section>
                <div className="learning-tip">
                  <Icon name="bulb" />
                  <p>
                    <strong>Thử nhớ trước khi nhìn.</strong> Đọc câu, ẩn nghĩa,
                    rồi tự nói lại ý chính. Sau đó đổi một chi tiết để câu nói
                    đúng với bạn.
                  </p>
                </div>
              </>
            )}
            {(view === 'review' || view === 'practice') && (
              <>
                <div className="eyebrow">
                  {view === 'review'
                    ? 'REVIEW · ÔN ĐỂ NHỚ'
                    : 'PRACTICE · THỬ DÙNG NGAY'}
                </div>
                <h1 className="compact-heading" tabIndex={-1} ref={headingRef}>
                  {view === 'review'
                    ? 'Gặp lại, để nhớ hơn.'
                    : 'Luyện câu, dùng điều vừa học.'}
                </h1>
                <p className="lead">
                  Từ một ý tiếng Việt, thử viết câu tiếng Anh của bạn.
                </p>
                {!quiz && (
                  <>
                    {view === 'practice' && (
                      <div className="practice-paths">
                        <button
                          className="foundation-entry"
                          onClick={() => navigate('assembly')}
                        >
                          <strong>Ghép từ thành câu</strong>
                          <span>
                            10 câu từ ý tiếng Việt · có công thức và lời giải
                          </span>
                          <small>Bắt đầu ghép câu →</small>
                        </button>
                        <button
                          className="foundation-entry"
                          onClick={() => navigate('grammar')}
                        >
                          <strong>Luyện ngữ pháp theo bài</strong>
                          <span>
                            To be, công thức cơ bản và các thì · 27 câu
                          </span>
                          <small>Chọn bài ngữ pháp →</small>
                        </button>
                        <button
                          className="foundation-entry"
                          onClick={() => navigate('vocabulary')}
                        >
                          <strong>Ôn từ & ghép nghĩa</strong>
                          <span>30 từ/cụm · 5 chủ đề · thẻ nhớ có lịch ôn</span>
                          <small>Chọn nhóm từ vựng →</small>
                        </button>
                      </div>
                    )}
                    <section className="panel quiz-intro">
                      <span className="icon-circle">
                        <Icon
                          name={view === 'review' ? 'repeat' : 'chat'}
                          size={28}
                        />
                      </span>
                      <h2>
                        {view === 'review' && needsReview
                          ? `${needsReview} câu cần gặp lại`
                          : 'Luyện hội thoại ngắn · 3 câu'}
                      </h2>
                      <p>
                        {view === 'review' && needsReview
                          ? 'Ưu tiên những câu bạn từng sai hoặc cần gợi ý trong buổi gần nhất.'
                          : 'Tình huống đăng nhập, hỏi đơn hàng và nhờ nhắc lại.'}
                      </p>
                      <div className="mini-note">
                        Tự thử trước → Xem gợi ý nếu cần → Đọc lời giải → Dùng
                        lại
                      </div>
                      <button
                        className="primary"
                        onClick={() => startQuiz(view)}
                      >
                        {view === 'review' ? 'Bắt đầu ôn' : 'Bắt đầu luyện'}
                        <Icon name="arrow" size={18} />
                      </button>
                      <p className="storage-note">
                        Bài viết câu chấp nhận những cách diễn đạt đã liệt kê
                        trong đáp án. Câu viết tự do khác có thể cần tự đối
                        chiếu lời giải.
                      </p>
                      {view === 'practice' && progress.lastSession && (
                        <button
                          className="text-button"
                          onClick={() => navigate('review')}
                        >
                          Ôn câu hội thoại cần nhớ →
                        </button>
                      )}
                    </section>
                  </>
                )}
                {quiz && !finished && question && (
                  <section className="quiz-card">
                    <div className="section-heading">
                      <span className="label">
                        CÂU {attempts.length + 1} / {quiz.length}
                      </span>
                      <span className="muted">Viết bằng tiếng Anh</span>
                    </div>
                    <progress
                      aria-label="Tiến độ bài luyện"
                      value={attempts.length}
                      max={quiz.length}
                    />
                    <h2>{question.prompt}</h2>
                    <form onSubmit={submitAnswer}>
                      <label htmlFor="answer">Câu trả lời của bạn</label>
                      <textarea
                        id="answer"
                        lang="en"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        disabled={!!feedback}
                        autoCapitalize="sentences"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="Thử viết một câu…"
                        rows={3}
                        autoFocus
                      />
                      <div className="answer-actions">
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setHinted(true)}
                          disabled={hinted || !!feedback}
                        >
                          <Icon name="bulb" size={17} />
                          {hinted ? 'Đã mở gợi ý' : 'Cho tôi một gợi ý'}
                        </button>
                        {!feedback && (
                          <button
                            className="primary"
                            type="submit"
                            disabled={!input.trim()}
                          >
                            Kiểm tra câu trả lời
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
                        className={`feedback ${feedback.correct ? 'correct' : 'revisit'}`}
                        role="status"
                      >
                        <strong>
                          {feedback.correct
                            ? feedback.hinted
                              ? 'Đúng với sự hỗ trợ của gợi ý.'
                              : 'Đúng rồi, bạn đã tự nhớ được.'
                            : 'Mình xem lại cấu trúc một chút nhé.'}
                        </strong>
                        <p className="correct-answer" lang="en">
                          {question.canonical}
                        </p>
                        <p>{question.translation}</p>
                        <div className="explanation">
                          <strong>Vì sao?</strong>
                          <p>{question.explanation}</p>
                          <strong>Mẹo nhớ</strong>
                          <p>{question.tip}</p>
                        </div>
                        <button className="primary" onClick={nextQuestion}>
                          {attempts.length + 1 === quiz.length
                            ? 'Xem kết quả buổi luyện'
                            : 'Thử câu tiếp theo'}
                          <Icon name="arrow" size={18} />
                        </button>
                      </div>
                    )}
                  </section>
                )}
                {quiz && finished && (
                  <section className="panel result-panel">
                    <span className="icon-circle success">
                      <Icon name="check" size={28} />
                    </span>
                    <h2>Bạn vừa hoàn thành một bước.</h2>
                    <p>
                      Kết quả lần trả lời đầu tiên của mỗi câu trong buổi này.
                    </p>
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
                        <span>Cần học lại</span>
                      </div>
                    </div>
                    <p className="muted">
                      Nhìn lời giải giúp bạn sửa câu. Thử lại ở một buổi khác sẽ
                      giúp kiểm tra xem bạn còn nhớ không.
                    </p>
                    {attempts
                      .filter((a) => !a.correct || a.hinted)
                      .map((attempt) => {
                        const q = quiz.find((q) => q.id === attempt.questionId)!
                        return (
                          <div className="result-answer" key={q.id}>
                            <strong>{q.prompt}</strong>
                            <p lang="en">{q.canonical}</p>
                            <span>
                              {attempt.correct
                                ? 'Đã dùng gợi ý · nên ôn lại'
                                : 'Cần ôn lại cấu trúc'}
                            </span>
                          </div>
                        )
                      })}
                    <div className="result-actions">
                      <button
                        className="primary"
                        onClick={() => navigate('today')}
                      >
                        Về góc học hôm nay
                        <Icon name="arrow" size={18} />
                      </button>
                      <button
                        className="secondary"
                        onClick={() => startQuiz(view)}
                      >
                        Luyện lại
                      </button>
                    </div>
                  </section>
                )}
              </>
            )}
            <footer className="page-footer">
              <span>Small steps. Real conversations.</span>
              <span>Học để dùng, từng câu một.</span>
            </footer>
          </main>
        </div>
      </div>
    </FoundationProvider>
  )
}
