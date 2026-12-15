'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { doc } from 'firebase/firestore';
import { ArrowUp, Loader2, MessageCircleQuestion, RotateCcw, Sparkles, Square } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import Markdown from '@/components/Markdown';
import { cn } from '@/lib/utils';

/** Must match TUTOR_DAILY_LIMIT in src/lib/tutor-access.ts. */
const DAILY_LIMIT = 30;

type Msg = { role: 'user' | 'model'; text: string; error?: boolean };

const SUGGESTIONS = [
  'Solve question 1 step by step',
  'Which question is the hardest? Explain it',
  'What topics does this paper test?',
  'Give me a similar practice question',
];

function cameroonDay() {
  const shifted = new Date(Date.now() + 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

/** The conversation about one paper, kept for the visit (sessionStorage). */
function usePaperChat(paper: { id: string; url: string; title: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const ref = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: profile } = useDoc<{ tutorDay?: string; tutorCount?: number }>(ref);
  const key = `tutor:${paper.id}`;
  const [messages, setMessages] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      setMessages(saved ? JSON.parse(saved) : []);
    } catch {
      setMessages([]);
    }
  }, [key]);

  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(key, JSON.stringify(messages.slice(-30)));
    } catch {
      /* storage full or blocked */
    }
  }, [key, messages, busy]);

  useEffect(() => () => abort.current?.abort(), []);

  const usedToday = profile?.tutorDay === cameroonDay() ? Number(profile?.tutorCount) || 0 : 0;
  const left = remaining ?? Math.max(0, DAILY_LIMIT - usedToday);

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q || busy || !user) return;
      const history: Msg[] = [...messages.filter((m) => !m.error), { role: 'user', text: q }];
      setMessages([...history, { role: 'model', text: '' }]);
      setBusy(true);
      setWaiting(true);
      const ctrl = new AbortController();
      abort.current = ctrl;
      const setLast = (fn: (m: Msg) => Msg) =>
        setMessages((all) => {
          const copy = [...all];
          copy[copy.length - 1] = fn(copy[copy.length - 1]);
          return copy;
        });
      try {
        const res = await fetch('/api/tutor/paper', {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` },
          body: JSON.stringify({
            paperUrl: paper.url,
            paperTitle: paper.title,
            messages: history.slice(-16).map(({ role, text }) => ({ role, text })),
          }),
        });
        const r = res.headers.get('X-Tutor-Remaining');
        if (r !== null) setRemaining(Number(r));
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          if (res.status === 429) setRemaining(0);
          throw new Error(data.error || 'The AI tutor is not available right now. Please try again.');
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let text = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          setWaiting(false);
          const failAt = text.indexOf('\u0000');
          if (failAt >= 0) {
            const before = text.slice(0, failAt).trim();
            const msg = text.slice(failAt + 1).trim();
            setLast(() => ({ role: 'model', text: before ? `${before}\n\n_${msg}_` : msg, error: !before }));
          } else {
            setLast(() => ({ role: 'model', text }));
          }
        }
        if (!text.trim()) setLast(() => ({ role: 'model', text: 'No answer came back. Please try again.', error: true }));
      } catch (e: any) {
        if (e?.name === 'AbortError') {
          setLast((m) => (m.text ? { ...m, text: `${m.text}\n\n_Stopped._` } : { role: 'model', text: 'Stopped.', error: true }));
        } else {
          setLast(() => ({ role: 'model', text: e?.message || 'Something went wrong. Please try again.', error: true }));
        }
      } finally {
        setBusy(false);
        setWaiting(false);
        abort.current = null;
      }
    },
    [busy, messages, paper.title, paper.url, user]
  );

  const stop = () => abort.current?.abort();
  const reset = () => {
    abort.current?.abort();
    setMessages([]);
  };

  return { messages, busy, waiting, left, ask, stop, reset };
}

type Chat = ReturnType<typeof usePaperChat>;

function ChatPanel({ chat, className, compact = false, tight = false }: { chat: Chat; className?: string; compact?: boolean; tight?: boolean }) {
  const { messages, busy, waiting, left, ask, stop, reset } = chat;
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const out = left <= 0;

  // Follow the answer as it streams in, unless the student scrolled up to read.
  // (Scroll the list itself: scrollIntoView would also move the page behind it.)
  useEffect(() => {
    const el = list.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [messages, waiting]);

  // Keep the latest message in view when the space changes (keyboard opening, rotating).
  useEffect(() => {
    const el = list.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (pinned.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = () => {
    if (!draft.trim() || busy || out) return;
    pinned.current = true;
    ask(draft);
    setDraft('');
  };

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
        }}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
      >
        {messages.length === 0 ? (
          <div className={compact ? 'space-y-3' : 'space-y-4'}>
            <div className={cn('rounded-xl bg-primary/5 text-sm', compact ? 'p-3' : 'p-4')}>
              <p className="font-medium text-foreground">I have this paper open.</p>
              <p className="mt-1 text-muted-foreground">
                Ask about any question by its number, for example <span className="font-medium text-foreground">&ldquo;Explain question 3(b)&rdquo;</span>
                {compact ? '.' : '. I will show you the working step by step.'}
              </p>
            </div>
            <div className={compact ? 'flex flex-wrap gap-2' : 'grid gap-2'}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={busy || out}
                  onClick={() => {
                    pinned.current = true;
                    ask(s);
                  }}
                  className={cn(
                    'border bg-background text-left text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary disabled:opacity-50',
                    compact ? 'rounded-full px-3 py-1.5' : 'rounded-lg px-3 py-2'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="ml-8 rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground">
                {m.text}
              </div>
            ) : (
              <div
                key={i}
                className={cn(
                  'mr-2 rounded-2xl rounded-bl-md border px-3.5 py-2.5',
                  m.error ? 'border-destructive/30 bg-destructive/5 text-destructive' : 'bg-muted/40'
                )}
              >
                {i === messages.length - 1 && waiting ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Reading the paper…
                  </p>
                ) : m.error ? (
                  <p className="text-sm">{m.text}</p>
                ) : (
                  <Markdown text={m.text} />
                )}
              </div>
            )
          )
        )}
      </div>

      <div className="border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={compact ? 1 : 2}
            maxLength={1500}
            disabled={out}
            placeholder={out ? 'Daily limit reached. Come back tomorrow.' : 'Ask about this paper…'}
            aria-label="Your question about this paper"
            enterKeyHint="send"
            className="max-h-32 min-h-[44px] min-w-0 flex-1 resize-none rounded-xl border bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 md:text-sm"
          />
          {busy ? (
            <Button type="button" size="icon" variant="outline" onClick={stop} aria-label="Stop the answer">
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" size="icon" disabled={!draft.trim() || out} aria-label="Send">
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </form>
        <div className={cn('mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground', tight && 'hidden')}>
          <span className="min-w-0">AI answers can contain mistakes. Check with your teacher.</span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="tabular-nums">{left} left today</span>
            {messages.length > 0 && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 hover:text-primary" aria-label="Start a new conversation">
                <RotateCcw className="h-3 w-3" /> New
              </button>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * The part of the screen the student can actually see. When a phone keyboard opens, most
 * browsers shrink only the "visual viewport" and slide it over the page, so a panel fixed to
 * the bottom of the screen would sit behind the keyboard. We size the sheet to this instead.
 */
function useVisibleScreen(active: boolean) {
  const [box, setBox] = useState<{ height: number; bottom: number } | null>(null);
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!active || !vv) return setBox(null);
    const update = () => {
      const bottom = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setBox({ height: Math.round(vv.height), bottom: Math.round(bottom) });
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [active]);
  return box;
}

function PanelHeader({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
        <Sparkles className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 text-left">
        <p className="font-semibold leading-tight">Ask the AI about this paper</p>
        {!compact && <p className="text-xs text-muted-foreground">Step-by-step help with any question</p>}
      </div>
    </div>
  );
}

/**
 * AI tutor that reads the paper on screen. One conversation, shown two ways:
 * large screens (xl, 1280px+) get a panel beside the paper (place this component in that grid cell);
 * phones get a floating "Ask AI" button that opens the chat from the bottom.
 */
export default function PaperTutor({ paper }: { paper: { id: string; url: string; title: string } }) {
  const chat = usePaperChat(paper);
  const [open, setOpen] = useState(false);
  const screen = useVisibleScreen(open);
  // Keyboard open (or a very short screen): give the conversation every pixel.
  const tight = !!screen && screen.height < 520;

  return (
    <>
      <aside className="sticky top-4 hidden h-[calc(100dvh-17rem)] min-h-[460px] flex-col overflow-hidden rounded-2xl border bg-card shadow-sm xl:flex">
        <div className="border-b px-4 py-3">
          <PanelHeader />
        </div>
        <ChatPanel chat={chat} className="flex-1" />
      </aside>

      <Button
        onClick={() => setOpen(true)}
        className={cn(
          'fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-40 h-12 rounded-full px-5 shadow-lg shadow-primary/30 xl:hidden',
          open && 'hidden'
        )}
        aria-label="Ask the AI about this paper"
      >
        <MessageCircleQuestion className="mr-2 h-5 w-5" aria-hidden="true" />
        Ask AI
        {chat.busy && <Loader2 className="ml-2 h-4 w-4 animate-spin" aria-hidden="true" />}
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="flex h-[88dvh] max-h-[88dvh] flex-col gap-0 rounded-t-2xl p-0 sm:left-auto sm:right-0 sm:w-[440px] sm:rounded-tr-none xl:hidden"
          style={
            screen
              ? { height: tight ? screen.height : Math.round(screen.height * 0.9), maxHeight: screen.height, bottom: screen.bottom }
              : undefined
          }
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <SheetHeader className={cn('shrink-0 border-b px-4 pr-12 text-left', tight ? 'py-2' : 'py-3')}>
            <SheetTitle asChild>
              <div>
                <PanelHeader compact={tight} />
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Ask the AI tutor about {paper.title}</SheetDescription>
          </SheetHeader>
          <ChatPanel chat={chat} className="flex-1" compact tight={tight} />
        </SheetContent>
      </Sheet>
    </>
  );
}
