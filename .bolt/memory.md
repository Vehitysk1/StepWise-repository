# Project memory

## Product intent & audience

- **StepWise Tutor**: free AI homework assistant for pupils/students using strict Socratic tutoring — one small hint or guiding question per turn, never the final answer; refuses answer-requests, excuses, and prompt-injection attempts.
- Targets three grade bands (Elementary 6–10, Middle School 11–14, High School 14–18); tone/vocabulary must match the selected level dynamically.
- Subjects: Math, Science, English & Writing, History, Languages, Computer Science, General.
- Also includes an exam generator / short-answer grader feature alongside the homework tutor chat (both share the AI service layer).

## Brand personality & voice

- Warm, encouraging, patient school tutor; validates effort before addressing mistakes, points at the divergent step without correcting it.
- Concise replies (under ~120 words unless explaining a core concept); math in LaTeX ($ inline, $$ block).
- Friendly, non-scary error messaging (e.g. "Lots of students are studying right now!" cooldown notices).

## Visual design & UX direction

- Palette: cool off-white bg #F8FAFC, white surfaces #FFFFFF, slate borders #E2E8F0, deep slate text #0F172A, primary indigo #4F46E5, emerald/teal accents #0D9488.
- Full-height (100dvh) mobile-first layout: fixed header, sticky context strip, fixed bottom input dock (keyboards never cover input).
- Student bubbles right-aligned indigo w/ image support; tutor bubbles left white cards with avatar, Markdown + KaTeX rendering, "Copy hint" button; animated "Thinking of a helpful hint..." dots.
- Welcome empty state: "Stuck on homework? Let's figure it out together." headline + 2x2 clickable starter cards.
- Quick-action chips, photo upload/paste (client-compressed to ≤1024px JPEG, preview/remove), auto-resizing textarea, Enter send / Shift+Enter newline, 1,500-char counter, footer micro-note.
- Header: graduation-compass logo, "Hint-Only Mode" badge, "How It Works" modal, "New Problem" reset (with confirmation if chat active).

## Decisions, constraints & rationale

- Stack: React 18 + Vite + Tailwind + Lucide icons + react-markdown + remark-math + rehype-katex (KaTeX CSS in index.html).
- All user-editable text centralized in `src/config/siteConfig.js`; tutor rules in `src/config/tutorPrompt.js` (`buildSystemPrompt(subject, gradeLevel)`).
- Auth: both AI entry points call `window.puter.auth.signIn({ attempt_temp_user_creation: true })` when not signed in, before `puter.ai.chat()` — students get the free Puter popup with temporary-user creation; closed-popup path shows the "it's 100% free" banner with a Try again button. No API keys stored in code.
- Resilient pipeline: history trimmed to last 8 messages (4 user + 4 assistant turns) for token economy; primary Gemini 2.5 Flash (multimodal base64 images, systemInstruction, temperature 0.4); automatic Groq Llama 3.3 70B fallback on HTTP 429/503/timeout.
- Graceful states: setup/free banner when unauthenticated or unconfigured; 30-second cooldown countdown when both providers rate-limit.

## Open questions & assumptions

- Assumes free-tier usage volume is low enough that 8-message trimming + rate-limit cooldowns suffice.
- Groq fallback is text-only — image-based problems can't fall back if Gemini is unavailable; behavior on that path unverified.
- Puter auth flow on production (popup blockers, temp-user persistence across sessions) not yet verified with real students.
- Exact deployment target (Cloudflare vs Vercel) not yet chosen by user; backend proxy endpoints not yet deployed/tested.