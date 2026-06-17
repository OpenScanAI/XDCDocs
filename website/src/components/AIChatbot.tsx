import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  Bot,
  Send,
  User,
  X,
  ThumbsUp,
  ThumbsDown,
  History,
  Plus,
  ChevronLeft,
  ExternalLink,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@site/src/components/ui/button';
import { Input } from '@site/src/components/ui/input';
import { findFAQ, SUGGESTION_CHIPS } from '@site/src/data/faqs';
import { cn, truncate } from '@site/src/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
}

interface Source {
  title: string;
  url: string;
  score?: number;
}

interface Thread {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = 'xdc-rag-threads-v1';

function generateId() {
  return `${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}

function makeWelcomeMessage(): Message {
  return {
    id: generateId(),
    role: 'assistant',
    content:
      "Hi! I'm the XDC Docs assistant. Ask me anything about XDC Network, smart contracts, subnets, nodes, or wallets.",
  };
}

function getSuggestedPrompts(path = '') {
  if (path.startsWith('/smartcontract')) {
    return [
      'How do I deploy a smart contract?',
      'Verify a contract on XDC',
      'Create an XRC20 token',
      'Gas optimization tips',
      'Hardhat setup guide',
      'Foundry vs Remix',
    ];
  }
  if (path.startsWith('/subnet')) {
    return [
      'How do I deploy a subnet?',
      'Subnet faucet setup',
      'What is SubSwap?',
      'Subnet checkpoints explained',
      'XDC Zero overview',
      'Subnet explorer setup',
    ];
  }
  if (path.startsWith('/xdcchain')) {
    return [
      'Run a masternode',
      'Masternode requirements',
      'Docker full node setup',
      'Validator handbook',
      'Slashing rules',
      'One-click installer',
    ];
  }
  if (path.startsWith('/api')) {
    return ['Mainnet RPC endpoints', 'Apothem testnet RPC', 'WebSocket API guide', 'JSON-RPC methods'];
  }
  if (path.startsWith('/enterprise')) {
    return ['ISO 20022 integration', 'RWA tokenization', 'Private subnets', 'Trade finance use cases'];
  }
  if (path.startsWith('/security')) {
    return ['Security best practices', 'Set up a multisig wallet', 'Key management guide', 'Report a vulnerability'];
  }
  if (path.startsWith('/learn')) {
    return ['XDC architecture', 'What is XDPoS?', 'Gas fees explained', 'Blockchain basics'];
  }
  if (path.startsWith('/whitepaper')) {
    return ['XDC whitepaper summary', 'XDPoS technical details'];
  }
  return SUGGESTION_CHIPS;
}

/** Minimal markdown → JSX: bold, inline code, lists, line breaks */
function RenderMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <>
      {lines.map((line, li) => {
        const isOl = /^\d+\.\s/.test(line);
        const isUl = /^[-*]\s/.test(line);
        const text = isOl ? line.replace(/^\d+\.\s/, '') : isUl ? line.replace(/^[-*]\s/, '') : line;
        const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        const rendered = parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={i}
                className="rounded bg-black/10 px-1 py-0.5 text-[0.8em] font-mono break-all dark:bg-white/10"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return part;
        });
        if (isOl) return <li key={li} className="ml-4 list-decimal">{rendered}</li>;
        if (isUl) return <li key={li} className="ml-4 list-disc">{rendered}</li>;
        if (line === '') return <br key={li} />;
        return <span key={li} className="block">{rendered}</span>;
      })}
    </>
  );
}

export function AIChatbot({
  open,
  onClose,
  currentPath,
}: {
  open: boolean;
  onClose: () => void;
  currentPath?: string;
}) {
  const { siteConfig } = useDocusaurusContext();
  const apiUrl = (siteConfig.customFields?.ragApiUrl as string) || 'http://localhost:3001';

  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [feedback, setFeedback] = useState<{ [key: string]: { rating?: 'up' | 'down'; comment?: string; submitted?: boolean } }>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load threads from localStorage on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Thread[];
        setThreads(parsed);
        setActiveThreadId(parsed[0]?.id ?? null);
      }
    } catch {
      // Ignore corrupt storage.
    }
  }, []);

  // Create an initial thread if none exists.
  useEffect(() => {
    if (threads.length === 0) {
      const thread: Thread = {
        id: generateId(),
        title: 'New conversation',
        messages: [makeWelcomeMessage()],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setThreads([thread]);
      setActiveThreadId(thread.id);
    }
  }, [threads.length]);

  // Persist threads.
  useEffect(() => {
    if (threads.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
      } catch {
        // localStorage may be full/disabled.
      }
    }
  }, [threads]);

  // Focus / body scroll lock.
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId),
    [threads, activeThreadId]
  );

  // Auto-scroll.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeThread?.messages, isTyping, view]);

  const suggestedPrompts = useMemo(() => getSuggestedPrompts(currentPath), [currentPath]);

  const updateThreadMessages = (threadId: string, updater: (msgs: Message[]) => Message[]) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: updater(t.messages),
              updatedAt: Date.now(),
              title: getThreadTitle(updater(t.messages), t.title),
            }
          : t
      )
    );
  };

  function getThreadTitle(messages: Message[], fallback: string) {
    const firstUser = messages.find((m) => m.role === 'user');
    if (firstUser) return truncate(firstUser.content, 32);
    return fallback;
  }

  const handleSend = useCallback(
    async (textOverride?: string) => {
      const text = (textOverride ?? input).trim();
      if (!text || !activeThread || isTyping) return;

      const userMsg: Message = { id: generateId(), role: 'user', content: text };
      updateThreadMessages(activeThread.id, (prev) => [...prev, userMsg]);
      setInput('');
      setIsTyping(true);

    try {
      const payload = activeThread.messages
        .concat(userMsg)
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: payload, topK: 5 }),
      });
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      const assistantMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: data.answer || 'No response generated.',
        sources: data.sources || [],
      };
      updateThreadMessages(activeThread.id, (prev) => [...prev, assistantMsg]);
    } catch (err) {
      const fallbackMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: "I couldn't reach the AI backend. Make sure the RAG API is running, or try rephrasing your question.",
      };
      updateThreadMessages(activeThread.id, (prev) => [...prev, fallbackMsg]);
      } finally {
        setIsTyping(false);
      }
    },
    [input, activeThread, isTyping, apiUrl]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startNewThread = () => {
    const thread: Thread = {
      id: generateId(),
      title: 'New conversation',
      messages: [makeWelcomeMessage()],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setThreads((prev) => [thread, ...prev]);
    setActiveThreadId(thread.id);
    setView('chat');
    inputRef.current?.focus();
  };

  const selectThread = (id: string) => {
    setActiveThreadId(id);
    setView('chat');
    inputRef.current?.focus();
  };

  const clearAllHistory = () => {
    if (confirm('Clear all chat history? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      const thread: Thread = {
        id: generateId(),
        title: 'New conversation',
        messages: [makeWelcomeMessage()],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setThreads([thread]);
      setActiveThreadId(thread.id);
      setView('chat');
    }
  };

  const submitFeedback = async (messageId: string, rating: 'up' | 'down') => {
    const msg = activeThread?.messages.find((m) => m.id === messageId);
    const comment = feedback[messageId]?.comment || '';
    setFeedback((prev) => ({
      ...prev,
      [messageId]: { ...prev[messageId], rating, submitted: true },
    }));
    try {
      await fetch(`${apiUrl}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId,
          rating,
          comment,
          question: activeThread?.messages.find((m) => m.role === 'user')?.content || '',
          answer: msg?.content || '',
          sources: msg?.sources || [],
        }),
      });
    } catch {
      // Feedback is best-effort; keep UI responsive.
    }
  };

  const showSuggestions =
    activeThread &&
    activeThread.messages.length === 1 &&
    activeThread.messages[0].role === 'assistant' &&
    !isTyping;

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-end p-0 sm:items-center sm:justify-center sm:p-6"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className={cn(
          'relative z-10 flex w-full flex-col overflow-hidden rounded-none border border-border/70 bg-background shadow-2xl dark:border-border/30',
          'h-[100dvh] sm:h-[640px] sm:max-w-md sm:rounded-2xl'
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-chat-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 dark:border-border/30">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h3 id="ai-chat-title" className="text-sm font-semibold leading-none">
                XDC Assistant
              </h3>
              <p className="mt-0.5 text-[11px] text-muted-foreground">AI docs helper</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="mr-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground">
              AI
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="New conversation"
              title="New conversation"
              onClick={startNewThread}
              className="h-9 w-9"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Conversation history"
              title="Conversation history"
              onClick={() => setView((v) => (v === 'chat' ? 'history' : 'chat'))}
              aria-pressed={view === 'history'}
              className="h-9 w-9"
            >
              <History className="h-4 w-4" />
            </Button>
            <button
              onClick={onClose}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* History view */}
        {view === 'history' ? (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-2 dark:border-border/30">
              <Button variant="ghost" size="sm" onClick={() => setView('chat')} className="gap-1">
                <ChevronLeft className="h-4 w-4" /> Back
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllHistory}
                className="gap-1 text-destructive"
              >
                <Trash2 className="h-4 w-4" /> Clear
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {threads.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">No conversation history yet.</p>
              ) : (
                <div className="space-y-1" role="listbox" aria-label="Conversation history">
                  {threads.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => selectThread(t.id)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                        t.id === activeThreadId
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-muted'
                      )}
                      role="option"
                      aria-selected={t.id === activeThreadId}
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">{t.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(t.updatedAt).toLocaleDateString()}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-4 overflow-y-auto p-4"
              aria-live="polite"
              aria-atomic="false"
            >
              {activeThread?.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                >
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px]',
                      msg.role === 'user'
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-primary/10 text-primary'
                    )}
                  >
                    {msg.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                  <div className="max-w-[82%] space-y-2 overflow-hidden">
                    <div
                      className={cn(
                        'rounded-2xl px-4 py-2.5 text-sm leading-relaxed [overflow-wrap:anywhere]',
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-muted text-foreground rounded-tl-sm'
                      )}
                    >
                      <RenderMarkdown content={msg.content} />
                    </div>

                    {/* Sources */}
                    {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((source, idx) => (
                          <a
                            key={idx}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-border/70 px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground dark:border-border/30"
                            aria-label={`Source: ${source.title}`}
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span className="max-w-[140px] truncate">{source.title}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Feedback */}
                    {msg.role === 'assistant' && (
                      <div className="pt-0.5">
                        {!feedback[msg.id]?.submitted ? (
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-muted-foreground">Was this helpful?</span>
                              <button
                                type="button"
                                onClick={() => submitFeedback(msg.id, 'up')}
                                className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                aria-label="Thumbs up"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => submitFeedback(msg.id, 'down')}
                                className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                aria-label="Thumbs down"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {feedback[msg.id]?.rating && (
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={feedback[msg.id]?.comment || ''}
                                  onChange={(e) =>
                                    setFeedback((prev) => ({
                                      ...prev,
                                      [msg.id]: { ...prev[msg.id], comment: e.target.value },
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter')
                                      submitFeedback(msg.id, feedback[msg.id].rating!);
                                  }}
                                  placeholder="Tell us more (optional)"
                                  className="flex-1 rounded-md border border-border/70 bg-background px-2 py-1 text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:border-white/[0.1]"
                                />
                                <button
                                  type="button"
                                  onClick={() => submitFeedback(msg.id, feedback[msg.id].rating!)}
                                  className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                                >
                                  Submit
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">Thanks for your feedback!</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '120ms' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: '240ms' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Suggestion chips */}
            {showSuggestions && (
              <div className="border-t border-border/60 px-4 pt-3 pb-1 dark:border-border/30">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedPrompts.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSend(chip)}
                      className="rounded-full border border-border/70 bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary dark:border-border/30 dark:bg-white/[0.03] min-h-[36px]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input area */}
            <div className="border-t border-border/60 p-3 dark:border-border/30">
              <div className="flex items-center gap-2">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about XDC Network..."
                  className="flex-1 rounded-full border-border/60 bg-muted/40 text-sm dark:border-border/30"
                  disabled={isTyping}
                  aria-label="Chat message"
              />
              <Button
                onClick={() => handleSend()}
                size="icon"
                disabled={!input.trim() || isTyping}
                className="h-10 w-10 shrink-0 rounded-full"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  </div>
);
}

export default AIChatbot;
