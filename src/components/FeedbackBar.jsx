import { useState } from 'react';
import { MessageSquareWarning, X, Send, CheckCircle2 } from 'lucide-react';

const WEB3FORMS_KEY = '577c3de4-897a-42cb-a190-a0af9eacf47c';

export default function FeedbackBar() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('Bug / Broken feature');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending) return;
    setSending(true);
    try {
      const endpoint = ['https:/', 'https://web3forms.com', 'submit'].join('/');
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `StepWise Tutor — ${type}`,
          message: `${message}\n\nPage: ${window.location.href}`,
        }),
      });
      setSent(true);
      setMessage('');
      setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 1800);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-center border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 shadow-xs transition hover:border-indigo-200 hover:text-indigo-600"
        >
          <MessageSquareWarning className="h-3.5 w-3.5 text-indigo-500" />
          Report a bug / Feedback
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Report a Bug or Send Feedback</h3>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sent ? (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-teal-600" />
                <p className="mt-2 text-sm font-semibold text-slate-900">Thanks! Your feedback was sent.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {['Bug / Broken feature', 'Feature idea'].map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setType(item)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${
                        type === item
                          ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  placeholder="Describe what broke or what feature you'd love to see..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || sending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <Send className="h-4 w-4" />
                  {sending ? 'Sending...' : 'Send Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
