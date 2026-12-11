import { GraduationCap, Compass, X } from 'lucide-react';
import siteConfig from '@/config/siteConfig';

export function Logo({ className = 'h-9 w-9' }) {
  return (
    <div className={`relative ${className}`}>
      <GraduationCap className="h-full w-full text-indigo-600" strokeWidth={1.8} />
      <Compass className="absolute -bottom-0.5 -right-0.5 h-1/2 w-1/2 rounded-full bg-white text-teal-600 ring-1 ring-slate-200" strokeWidth={2} />
    </div>
  );
}

export default function HowItWorksModal({ onClose }) {
  const steps = [
    {
      title: 'Pick your subject & level',
      body: 'Choose what you’re studying and your grade level — the tutor adapts its tone to match.',
    },
    {
      title: 'Homework Helper guides you',
      body: 'Stuck on a problem? Get one tiny hint at a time — never the answer — until you solve it yourself.',
    },
    {
      title: 'Exam Practice tests you',
      body: 'Turn any topic (or your own class notes) into a custom quiz with hints, grading, and full explanations.',
    },
    {
      title: 'Free Puter sign-in on first use',
      body: 'On your very first message, a free Puter popup appears. It takes seconds, needs no credit card, and powers all the AI. After that, everything just works.',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">How It Works</h2>
            <p className="text-sm text-slate-500">Two free tools, one goal: real understanding</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="space-y-4">
          {steps.map((step, i) => (
            <li key={i} className="flex gap-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-200">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-slate-900">{step.title}</p>
                <p className="text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl bg-teal-50 p-3.5 text-sm leading-relaxed text-teal-800 ring-1 ring-teal-100">
          {siteConfig.privacyNote}
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-700"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
