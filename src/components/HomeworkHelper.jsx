import { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Copy, Check, GraduationCap, Camera, X, Send, Image as ImageIcon } from 'lucide-react';
import siteConfig from '@/config/siteConfig';
import { buildTutorSystemPrompt, QUICK_ACTION_MODIFIERS } from '@/config/prompts';
import { chatWithPuter, PuterAuthCancelledError } from '@/services/puterAiService';
import { compressImage } from '@/utils/image';
import { subjectIcons } from '@/components/WelcomeCards';

const { homework: hw } = siteConfig;

function CopyHintButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
      aria-label="Copy hint"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-teal-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy hint'}
    </button>
  );
}

function TutorMarkdown({ children }) {
  return (
    <div className="stepwise-markdown">
      <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
        {children}
      </Markdown>
    </div>
  );
}

function StarterCards({ onPick }) {
  const colorStyles = {
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100 group-hover:ring-indigo-300',
    teal: 'bg-teal-50 text-teal-600 ring-teal-100 group-hover:ring-teal-300',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100 group-hover:ring-amber-300',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100 group-hover:ring-rose-300',
  };
  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col justify-center px-4 py-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{hw.headline}</h2>
        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-slate-600">{hw.subheadline}</p>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {siteConfig.starterCards.map((card) => {
          const Icon = subjectIcons[card.icon] || GraduationCap;
          return (
            <button
              key={card.id}
              onClick={() => onPick(card)}
              className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-2 transition group-hover:scale-105 ${colorStyles[card.color] || colorStyles.indigo}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{card.title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-slate-500">{card.prompt}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function HomeworkHelper({ subject, gradeLevel, language, tutorSeed, onSeedConsumed }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [authNotice, setAuthNotice] = useState(false);
  const [errorNotice, setErrorNotice] = useState('');
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const idRef = useRef(0);
  const nextId = () => `${Date.now()}-${idRef.current++}`;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping, authNotice, errorNotice]);

  // An exam question was sent over: pre-fill and auto-send it.
  useEffect(() => {
    if (!tutorSeed) return;
    setText(tutorSeed);
    onSeedConsumed();
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorSeed]);

  const send = async (overrideText, overrideImage) => {
    const content = (overrideText ?? text).trim();
    const attached = overrideImage ?? image;
    if ((!content && !attached) || isTyping) return;
    setAuthNotice(false);
    setErrorNotice('');

    const historyForApi = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      {
        role: 'user',
        content:
          content +
          (attached ? ' (The student also attached a photo of their homework — see the attached image.)' : ''),
      },
    ];

    setMessages((prev) => [...prev, { id: nextId(), role: 'user', content: content || 'Can you help me with this?', image: attached }]);
    setText('');
    setImage(null);
    setImageError('');
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) el.style.height = 'auto';
    });
    setIsTyping(true);

    try {
      const systemPrompt = buildTutorSystemPrompt({ subject, gradeLevel, language });
      const last = historyForApi[historyForApi.length - 1].content;
      const modifierKey = Object.keys(QUICK_ACTION_MODIFIERS).find((k) =>
        last.toLowerCase().includes(
          { smaller: 'smaller hint', check: 'check my step', rule: 'explain the rule', break: 'break into steps' }[k]
        )
      );
      if (modifierKey) {
        historyForApi[historyForApi.length - 1].content =
          `${last}\n\n(System note for the tutor: ${QUICK_ACTION_MODIFIERS[modifierKey]})`;
      }
      const reply = await chatWithPuter({
        systemPrompt,
        history: historyForApi,
        image: attached || undefined,
      });
      setMessages((prev) => [...prev, { id: nextId(), role: 'assistant', content: reply }]);
    } catch (err) {
      if (err instanceof PuterAuthCancelledError) setAuthNotice(true);
      `Error: ${err?.message || String(err)}`

    } finally {
      setIsTyping(false);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    setImageError('');
    try {
      setImage(await compressImage(file));
    } catch (err) {
      setImageError(err.message || 'Could not process that image.');
    }
  };

  const handlePaste = (e) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (item) {
      e.preventDefault();
      handleFile(item.getAsFile());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const chatActive = messages.length > 0;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {authNotice && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 p-3.5">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
            <div className="flex-1">
              <p className="text-sm leading-relaxed text-teal-800">{siteConfig.authBanner}</p>
              <button
                onClick={() => setAuthNotice(false)}
                className="mt-1 text-xs font-semibold text-teal-700 underline"
              >
                Try again
              </button>
            </div>
            <button onClick={() => setAuthNotice(false)} className="rounded-full p-1 text-teal-400 hover:bg-teal-100" aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {errorNotice && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-3">
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">{errorNotice}</p>
        </div>
      )}

      {chatActive ? (
        <div className="mx-auto w-full max-w-3xl flex-1 space-y-5 overflow-y-auto px-4 py-6">
          {messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] sm:max-w-[75%]">
                  {msg.image && (
                    <img src={msg.image} alt="Attached homework" className="mb-1.5 ml-auto max-h-56 rounded-xl border border-indigo-200/40" />
                  )}
                  <div className="whitespace-pre-wrap rounded-2xl rounded-br-md bg-indigo-600 px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-sm">
                    {msg.content}
                  </div>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="flex max-w-[90%] gap-2.5 sm:max-w-[80%]">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 shadow-sm">
                    <GraduationCap className="h-5 w-5 text-white" strokeWidth={1.8} />
                  </div>
                  <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <TutorMarkdown>{msg.content}</TutorMarkdown>
                    <div className="mt-1.5 flex justify-end">
                      <CopyHintButton text={msg.content} />
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 shadow-sm">
                  <GraduationCap className="h-5 w-5 text-white" strokeWidth={1.8} />
                </div>
                <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                  <div className="flex items-center gap-2.5 py-1">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" style={{ animationDelay: `${i * 150}ms`, animationDuration: '0.9s' }} />
                      ))}
                    </div>
                    <span className="text-sm text-slate-400">{hw.typingLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      ) : (
        <StarterCards onPick={(card) => send(card.prompt, null)} />
      )}

      <div className="sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-3 pb-2 pt-2.5">
          <div className="mb-2.5 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {siteConfig.quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => send(action.text, null)}
                disabled={isTyping}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {action.text}
              </button>
            ))}
          </div>

          {image && (
            <div className="mb-2.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
              <img src={image} alt="Attachment preview" className="h-14 w-14 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-700">Homework photo attached</p>
                <p className="text-xs text-slate-400">Compressed to save bandwidth</p>
              </div>
              <button onClick={() => setImage(null)} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600" aria-label="Remove image">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {imageError && <p className="mb-2.5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">{imageError}</p>}

          <div className="flex items-end gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isTyping}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              title="Upload a photo of your homework"
              aria-label="Upload homework photo"
            >
              {image ? <ImageIcon className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
            </button>
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                value={text}
                onChange={(e) => {
                  setText(e.target.value.slice(0, hw.charLimit));
                  const el = e.target;
                  el.style.height = 'auto';
                  el.style.height = Math.min(el.scrollHeight, 160) + 'px';
                }}
                onPaste={handlePaste}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={hw.inputPlaceholder}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-14 text-[15px] leading-relaxed text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
              <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] tabular-nums text-slate-300">
                {text.length}/{hw.charLimit}
              </span>
            </div>
            <button
              onClick={() => send()}
              disabled={isTyping || (!text.trim() && !image)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:active:scale-100"
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-slate-400">{hw.footerNote}</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
