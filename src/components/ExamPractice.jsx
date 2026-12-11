import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles, Lightbulb, EyeOff, ChevronLeft, ChevronRight, CheckCircle2,
  XCircle, AlertTriangle, RotateCcw, Timer, Play, Pause, BookOpen,
} from 'lucide-react';
import siteConfig from '@/config/siteConfig';
import {
  buildExamGeneratorPrompt,
  buildShortAnswerGraderPrompt,
} from '@/config/prompts';
import { chatJsonWithPuter, PuterAuthCancelledError } from '@/services/puterAiService';

const { exam: EX } = siteConfig;

const VERDICT_STYLES = {
  correct: {
    label: 'Correct',
    icon: CheckCircle2,
    chip: 'bg-teal-50 text-teal-700 ring-teal-200',
    card: 'border-teal-200 bg-teal-50/40',
  },
  partial: {
    label: 'Partially Correct',
    icon: AlertTriangle,
    chip: 'bg-amber-50 text-amber-700 ring-amber-200',
    card: 'border-amber-200 bg-amber-50/40',
  },
  needs_review: {
    label: 'Needs Review',
    icon: XCircle,
    chip: 'bg-rose-50 text-rose-700 ring-rose-200',
    card: 'border-rose-200 bg-rose-50/40',
  },
};

// ---------- Stage 1: Setup ----------

function SetupStage({ form, setForm, onGenerate, isGenerating, authNotice, onDismissAuth, parseError, onRetry }) {
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-6">
      {authNotice && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 p-3.5">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
          <div className="flex-1">
            <p className="text-sm leading-relaxed text-teal-800">{siteConfig.authBanner}</p>
            <button onClick={onRetry} className="mt-1 text-xs font-semibold text-teal-700 underline">
              Try again
            </button>
          </div>
          <button onClick={onDismissAuth} className="rounded-full p-1 text-teal-400 hover:bg-teal-100" aria-label="Dismiss">
            <XCircle className="h-4 w-4" />
          </button>
        </div>
      )}
      {parseError && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
          The exam came back a little scrambled. No worries — it happens!
          <button onClick={onRetry} className="ml-2 font-semibold underline">
            Try generating again
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">{EX.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">{EX.subtitle}</p>
        </div>

        <label className="mb-1.5 block text-sm font-semibold text-slate-700">{EX.notesLabel}</label>
        <textarea
          value={form.source}
          onChange={(e) => set('source', e.target.value)}
          rows={4}
          maxLength={6000}
          placeholder={EX.notesPlaceholder}
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
        />
        <p className="mt-1 text-right text-[10px] tabular-nums text-slate-300">{form.source.length}/6000</p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Question Type</p>
            <div className="space-y-2">
              {EX.questionTypes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => set('questionType', t.id)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                    form.questionType === t.id
                      ? 'border-indigo-400 bg-indigo-50 ring-1 ring-indigo-300'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-900">{t.label}</span>
                  <span className="block text-xs text-slate-500">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Difficulty</p>
            <div className="space-y-2">
              {EX.difficulties.map((d) => (
                <button
                  key={d.id}
                  onClick={() => set('difficulty', d.id)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                    form.difficulty === d.id
                      ? 'border-teal-400 bg-teal-50 ring-1 ring-teal-300'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-slate-900">{d.label}</span>
                  <span className="block text-xs text-slate-500">{d.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-slate-700">Question Count</p>
          <div className="grid grid-cols-3 gap-2">
            {EX.counts.map((c) => (
              <button
                key={c}
                onClick={() => set('count', c)}
                className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                  form.count === c
                    ? 'border-indigo-400 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {c} Questions
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={!form.source.trim() || isGenerating}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          {isGenerating ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              {EX.generatingLabel}
            </>
          ) : (
            <>
              <Sparkles className="h-4.5 w-4 h-4" />
              Generate Practice Exam
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ---------- Study timer ----------

function StudyTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="flex items-center gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-slate-200">
      <Timer className="h-3.5 w-3.5 text-slate-400" />
      <span className="text-xs font-semibold tabular-nums text-slate-600">
        {mm}:{ss}
      </span>
      <button
        onClick={() => setRunning((r) => !r)}
        className="rounded-full p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        aria-label={running ? 'Pause timer' : 'Start timer'}
      >
        {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

// ---------- Stage 2: Exam runner ----------

function RunnerStage({ exam, onSubmit, onBack }) {
  const [answers, setAnswers] = useState(() => exam.questions.map(() => null));
  const [hintsShown, setHintsShown] = useState(() => exam.questions.map(() => false));
  const [current, setCurrent] = useState(0);
  const q = exam.questions[current];
  const answeredCount = answers.filter((a) => a !== null && a !== '').length;

  const setAnswer = (value) =>
    setAnswers((prev) => prev.map((a, i) => (i === current ? value : a)));

  const toggleHint = () =>
    setHintsShown((prev) => prev.map((h, i) => (i === current ? !h : h)));

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-hidden px-4 py-4">
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-700">
            Question {current + 1} of {exam.questions.length}
          </p>
          <StudyTimer />
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((current + 1) / exam.questions.length) * 100}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-400">{answeredCount} answered</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal-600">
            {q.type === 'mcq' ? 'Multiple Choice' : 'Short Answer'}
          </p>
          <p className="text-[15px] font-medium leading-relaxed text-slate-900">{q.question}</p>

          {hintsShown[current] && q.hint && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              {q.hint}
            </div>
          )}

          {q.type === 'mcq' ? (
            <div className="mt-4 space-y-2">
              {(q.options || []).map((opt, i) => {
                const selected = answers[current] === opt;
                const letter = String.fromCharCode(65 + i);
                return (
                  <button
                    key={i}
                    onClick={() => setAnswer(opt)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                      selected
                        ? 'border-indigo-400 bg-indigo-50 ring-1 ring-indigo-300'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-slate-900">{opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <textarea
              value={answers[current] || ''}
              onChange={(e) => setAnswer(e.target.value)}
              rows={3}
              placeholder="Type your answer here..."
              className="mt-4 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          )}

          <button
            onClick={toggleHint}
            className="mt-4 flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 transition hover:bg-amber-100"
          >
            {hintsShown[current] ? <EyeOff className="h-3.5 w-3.5" /> : <Lightbulb className="h-3.5 w-3.5" />}
            {hintsShown[current] ? EX.hideHint : EX.needHint}
          </button>
        </div>
      </div>

      <div className="sticky bottom-0 mt-4 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 pb-1 pt-3 backdrop-blur">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="flex items-center gap-1 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        {current < exam.questions.length - 1 ? (
          <button
            onClick={() => setCurrent((c) => c + 1)}
            className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => onSubmit(answers)}
            className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            {EX.submit}
          </button>
        )}
      </div>
      <button onClick={onBack} className="mt-2 pb-2 text-center text-xs font-medium text-slate-400 underline hover:text-slate-600">
        {EX.backToSetup}
      </button>
    </div>
  );
}

// ---------- Stage 3: Results ----------

function ResultsStage({ exam, answers, gradings, isGrading, onPracticeMissed, onNewQuestions }) {
  const score = useMemo(() => {
    let correct = 0;
    exam.questions.forEach((q, i) => {
      const verdict =
        q.type === 'mcq'
          ? (answers[i] || '').trim() === String(q.correctAnswer).trim()
            ? 'correct'
            : 'needs_review'
          : gradings[i]?.verdict;
      if (verdict === 'correct') correct += 1;
    });
    return { correct, total: exam.questions.length, pct: Math.round((correct / exam.questions.length) * 100) };
  }, [exam, answers, gradings]);

  const praise =
    score.pct === 100
      ? 'Perfect score! You truly know this material — ready for a harder set?'
      : score.pct >= 70
        ? 'Great work! You have a solid grip on this — review the misses below and you’ll master it.'
        : 'Good effort! Every mistake you fix now is a mark you won’t lose on the real exam.';

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">Your Score</p>
        <p className="mt-2 text-4xl font-bold text-slate-900">
          {score.correct} / {score.total}
          <span className="ml-2 text-xl font-semibold text-teal-600">{score.pct}%</span>
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-600">{praise}</p>
        <button
          onClick={onNewQuestions}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <RotateCcw className="h-4 w-4" /> {EX.newQuestions}
        </button>
      </div>

      <h3 className="mb-3 mt-6 flex items-center gap-2 text-base font-bold text-slate-900">
        <BookOpen className="h-4.5 w-4 h-4 text-teal-600" /> Question Review
      </h3>

      <div className="space-y-3">
        {exam.questions.map((q, i) => {
          const isMcq = q.type === 'mcq';
          const verdict = isMcq
            ? (answers[i] || '').trim() === String(q.correctAnswer).trim()
              ? 'correct'
              : 'needs_review'
            : gradings[i]?.verdict || null;
          const style = VERDICT_STYLES[verdict] || VERDICT_STYLES.needs_review;
          const BadgeIcon = style.icon;
          const isMissed = verdict !== 'correct';

          return (
            <div key={q.id || i} className={`rounded-2xl border p-4 ${style.card}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {i + 1}. {q.question}
                </p>
                {!isMcq && isGrading && !gradings[i] ? (
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    Grading...
                  </span>
                ) : (
                  <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${style.chip}`}>
                    <BadgeIcon className="h-3.5 w-3.5" /> {style.label}
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-600">
                <span className="font-semibold">Your answer:</span> {answers[i] || '(Skipped)'}
              </p>
              <p className="mt-1 text-xs text-slate-700">
                <span className="font-semibold">Expected concept:</span> {q.correctAnswer}
              </p>
              {gradings[i]?.feedback && (
                <p className="mt-1.5 text-xs italic text-slate-600">{gradings[i].feedback}</p>
              )}
              {q.explanation && (
                <p className="mt-2 rounded-lg bg-white/80 p-2.5 text-xs leading-relaxed text-slate-600">
                  {q.explanation}
                </p>
              )}

              {isMissed && onPracticeMissed && (
                <button
                  onClick={() => onPracticeMissed(`Help me understand this exam question step by step: "${q.question}"`)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  Practice this in Homework Helper
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Main controller ----------

export default function ExamPractice({ subject, gradeLevel, language, onPracticeInHelper }) {
  const [stage, setStage] = useState('setup');
  const [form, setForm] = useState({
    source: '',
    questionType: 'mixed',
    difficulty: 'medium',
    count: 5,
  });
  const [exam, setExam] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [authNotice, setAuthNotice] = useState(false);
  const [parseError, setParseError] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [gradings, setGradings] = useState({});
  const [isGrading, setIsGrading] = useState(false);
  const lastFormRef = useRef(null);

  const generate = async () => {
    setIsGenerating(true);
    setAuthNotice(false);
    setParseError(false);
    lastFormRef.current = { ...form };
    try {
      const prompt = buildExamGeneratorPrompt({
        source: form.source,
        questionType: form.questionType,
        difficulty: form.difficulty,
        count: form.count,
        subject,
        gradeLevel,
        language,
      });
      const data = await chatJsonWithPuter({
        systemPrompt: 'You are a strict JSON generator. Output raw JSON only — never markdown, never commentary.',
        userPrompt: prompt,
      });
      const questions = Array.isArray(data) ? data : data?.questions;
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('JSON_PARSE_FAILED');
      }
      const cleaned = questions.slice(0, form.count).map((q, i) => ({
        id: q.id ?? i + 1,
        type: q.type === 'mcq' ? 'mcq' : 'short',
        question: String(q.question || ''),
        options: Array.isArray(q.options) ? q.options.map(String) : [],
        hint: String(q.hint || ''),
        correctAnswer: String(q.correctAnswer ?? ''),
        explanation: String(q.explanation || ''),
      }));
      setExam({ questions: cleaned });
      setAnswers(cleaned.map(() => null));
      setGradings({});
      setStage('running');
    } catch (err) {
      if (err instanceof PuterAuthCancelledError) setAuthNotice(true);
      else setParseError(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const submitExam = async (submittedAnswers) => {
    setAnswers(submittedAnswers);
    setStage('results');
    setIsGrading(true);

    try {
      const tasks = exam.questions.map(async (q, i) => {
        if (q.type !== 'short') return;
        const studentAnswer = (submittedAnswers[i] || '').trim();
        if (!studentAnswer) {
          setGradings((prev) => ({
            ...prev,
            [i]: { verdict: 'needs_review', feedback: 'No answer entered — review the explanation below!' },
          }));
          return;
        }
        try {
          const data = await chatJsonWithPuter({
            systemPrompt: 'You are a strict JSON generator. Output raw JSON only — never markdown, never commentary.',
            userPrompt: buildShortAnswerGraderPrompt({
              question: q.question,
              expectedAnswer: q.correctAnswer,
              studentAnswer,
              gradeLevel,
              language,
            }),
          });
          setGradings((prev) => ({
            ...prev,
            [i]: {
              verdict: ['correct', 'partial', 'needs_review'].includes(data?.verdict) ? data.verdict : 'needs_review',
              feedback: String(data?.feedback || ''),
            },
          }));
        } catch {
          setGradings((prev) => ({
            ...prev,
            [i]: { verdict: 'needs_review', feedback: 'Could not grade automatically — compare with the correct answer below.' },
          }));
        }
      });

      await Promise.all(tasks);
    } finally {
      setIsGrading(false);
    }
  };

  if (stage === 'setup') {
    return (
      <SetupStage
        form={form}
        setForm={setForm}
        onGenerate={generate}
        isGenerating={isGenerating}
        authNotice={authNotice}
        onDismissAuth={() => setAuthNotice(false)}
        parseError={parseError}
        onRetry={generate}
      />
    );
  }
  if (stage === 'running') {
    return (
      <RunnerStage
        exam={exam}
        onSubmit={submitExam}
        onBack={() => setStage('setup')}
      />
    );
  }
  return (
    <ResultsStage
      exam={exam}
      answers={answers}
      gradings={gradings}
      isGrading={isGrading}
      onPracticeMissed={onPracticeInHelper}
      onNewQuestions={generate}
    />
  );
}
