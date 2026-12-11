import { useCallback, useRef, useState } from 'react';
import {
  Calculator, FlaskConical, PenLine, Landmark, Globe, Code2, Sparkles,
} from 'lucide-react';
import Header from '@/components/Header';
import HomeworkHelper from '@/components/HomeworkHelper';
import ExamPractice from '@/components/ExamPractice';
import siteConfig from '@/config/siteConfig';

const subjectIcons = {
  calculator: Calculator,
  flask: FlaskConical,
  pen: PenLine,
  landmark: Landmark,
  globe: Globe,
  code: Code2,
  sparkles: Sparkles,
};

type LucideIcon = React.ComponentType<{ className?: string }>;

type ContextKey = 'subject' | 'gradeLevel' | 'language';
type ExamQuestion = { question: string };

function ContextStrip({
  subject,
  gradeLevel,
  language,
  onChange,
}: {
  subject: string;
  gradeLevel: string;
  language: string;
  onChange: (key: ContextKey, value: string) => void;
}) {
  return (
    <div className="sticky top-16 z-30 border-b border-slate-200 bg-slate-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl flex-col gap-2 px-3 py-2 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {siteConfig.subjects.map((s) => {
            const Icon = (subjectIcons as Record<string, LucideIcon>)[s.icon] || Sparkles;
            const active = subject === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onChange('subject', s.id)}
                title={s.label}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
                  active
                    ? 'bg-indigo-600 text-white ring-indigo-600'
                    : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5" />
                  {s.labelShort || s.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <select
            value={gradeLevel}
            onChange={(e) => onChange('gradeLevel', e.target.value)}
            className="cursor-pointer rounded-full border-0 bg-white py-1.5 pl-3 pr-7 text-xs font-medium text-slate-700 ring-1 ring-slate-200 outline-none transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-300"
          >
            {siteConfig.gradeLevels.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label} ({g.ages})
              </option>
            ))}
          </select>

          <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-white p-0.5 ring-1 ring-slate-200">
            {siteConfig.languages.map((l) => (
              <button
                key={l.id}
                onClick={() => onChange('language', l.id)}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                  language === l.id
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('homework');
  const [subject, setSubject] = useState('general');
  const [gradeLevel, setGradeLevel] = useState('middle');
  const [language, setLanguage] = useState('en');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [tutorSeed, setTutorSeed] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const changeContext = (key: ContextKey, value: string) => {
    if (key === 'subject') setSubject(value);
    else if (key === 'gradeLevel') setGradeLevel(value);
    else setLanguage(value);
  };

  // Exam → Homework Helper handoff with the exact missed question.
  const handlePracticeInHelper = useCallback(
    (question: ExamQuestion) => {
      setTutorSeed(
        `I got this exam question wrong and want to understand it step by step: "${question.question}". Can you help me work through it with hints?`
      );
      setActiveTab('homework');
    },
    []
  );

  const handleSeedConsumed = useCallback(() => setTutorSeed(null), []);

  const requestReset = () => setShowResetConfirm(true);

  const confirmReset = () => {
    setResetSignal((s) => s + 1);
    setShowResetConfirm(false);
  };

  const canReset = true;

  return (
    <div className="flex h-[100dvh] flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onReset={requestReset}
        canReset={canReset}
      />

      <ContextStrip subject={subject} gradeLevel={gradeLevel} language={language} onChange={changeContext} />

      <main className="flex flex-1 flex-col overflow-hidden">
        {activeTab === 'homework' ? (
          <HomeworkHelper
            key={`hw-${resetSignal}`}
            subject={subject}
            gradeLevel={gradeLevel}
            language={language}
            tutorSeed={tutorSeed}
            onSeedConsumed={handleSeedConsumed}
          />
        ) : (
          <ExamPractice
            key={`exam-${resetSignal}`}
            subject={subject}
            gradeLevel={gradeLevel}
            language={language}
            onPracticeInHelper={handlePracticeInHelper}
          />
        )}
      </main>

      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-slate-900">Start over?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              This clears your current session — chat messages and any practice exam in progress.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 rounded-xl bg-white py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmReset}
                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Start over
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
