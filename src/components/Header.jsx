import { useState } from 'react';
import HowItWorksModal from '@/components/HowItWorksModal';
import FeedbackBar from '@/components/FeedbackBar';
import siteConfig from '@/config/siteConfig';

const TABS = [
  { id: 'homework', label: 'Homework Helper', emoji: '🧠' },
  { id: 'exam', label: 'Exam Practice', emoji: '📝' },
];

export default function Header({ activeTab, onTabChange, onReset, canReset }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png.png"
              alt={siteConfig.appName}
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                {siteConfig.appName}
              </h1>
              <span className="text-xs font-medium text-teal-700">{siteConfig.freeBadge}</span>
            </div>
          </div>

          <nav className="flex shrink-0 items-center gap-0.5 rounded-full bg-slate-100 p-1 ring-1 ring-slate-200">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`rounded-full px-2.5 py-1.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="mr-1">{tab.emoji}</span>
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowModal(true)}
              className="hidden rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
            >
              How It Works
            </button>
            <FeedbackBar />
            <button
              onClick={onReset}
              disabled={!canReset}
              className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:ring-slate-100"
            >
              Reset
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 pb-2 sm:hidden">
          <h1 className="text-base font-bold tracking-tight text-slate-900">{siteConfig.appName}</h1>
          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-medium text-teal-700 ring-1 ring-teal-200">
            {siteConfig.freeBadge}
          </span>
        </div>
      </header>

      {showModal && <HowItWorksModal onClose={() => setShowModal(false)} />}
    </>
  );
}
