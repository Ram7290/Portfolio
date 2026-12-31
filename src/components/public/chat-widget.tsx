"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  X,
} from "lucide-react";

type Role = "user" | "assistant";

interface ChatSource {
  chunkId: string;
  type: string;
  title: string;
  href: string | null;
  score: number;
}

interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  sources?: ChatSource[];
  model?: string;
  pending?: boolean;
  error?: string;
}

const SUGGESTIONS = [
  "What projects has Ramduth built with MongoDB?",
  "What services does Ramduth offer?",
  "What technologies does Ramduth use?",
];

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `msg-${Date.now()}-${idCounter}`;
}

interface StreamEvent {
  type?: "meta" | "token" | "done" | "error";
  content?: string;
  error?: string;
  model?: string;
  sources?: ChatSource[];
}

function isSafeHref(href: string): boolean {
  return /^https?:\/\//i.test(href) || href.startsWith("/") || href.startsWith("#");
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s<>)]+/g;
  let lastIndex = 0;
  let nodeIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${nodeIndex++}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeHref(href)) {
          const external = /^https?:\/\//i.test(href);
          nodes.push(
            <a
              key={key}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
            >
              {label}
            </a>,
          );
        } else {
          nodes.push(token);
        }
      } else {
        nodes.push(token);
      }
    } else {
      let url = token;
      let trailing = "";
      while (/[.,;:!?]$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      if (isSafeHref(url)) {
        nodes.push(
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium break-all text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {url}
          </a>,
        );
      } else {
        nodes.push(token);
      }
      if (trailing) nodes.push(trailing);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Small, safe Markdown renderer for assistant answers:
 * bold, inline code, links, bullet/numbered lists and headings.
 * Builds React nodes directly (no dangerouslySetInnerHTML).
 */
function renderMarkdown(content: string): ReactNode[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let lineIndex = 0;
  let blockIndex = 0;

  const isBullet = (line: string) => /^\s*[-*•]\s+/.test(line);
  const isNumbered = (line: string) => /^\s*\d+[.)]\s+/.test(line);
  const isHeading = (line: string) => /^\s*#{1,6}\s+/.test(line);

  while (lineIndex < lines.length) {
    const line = lines[lineIndex];
    if (!line.trim()) {
      lineIndex += 1;
      continue;
    }

    if (isBullet(line)) {
      const items: string[] = [];
      while (lineIndex < lines.length) {
        const bulletMatch = lines[lineIndex].match(/^\s*[-*•]\s+(.*)$/);
        if (bulletMatch) {
          items.push(bulletMatch[1]);
          lineIndex += 1;
        } else if (
          items.length > 0 &&
          lines[lineIndex].trim() &&
          /^\s{2,}/.test(lines[lineIndex])
        ) {
          items[items.length - 1] += ` ${lines[lineIndex].trim()}`;
          lineIndex += 1;
        } else {
          break;
        }
      }
      const key = `ul-${blockIndex++}`;
      blocks.push(
        <ul
          key={key}
          className="my-1 list-disc space-y-1 pl-4 marker:text-primary/70"
        >
          {items.map((item, index) => (
            <li key={index}>{renderInlineMarkdown(item, `${key}-${index}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (isNumbered(line)) {
      const items: string[] = [];
      while (lineIndex < lines.length) {
        const numberMatch = lines[lineIndex].match(/^\s*\d+[.)]\s+(.*)$/);
        if (numberMatch) {
          items.push(numberMatch[1]);
          lineIndex += 1;
        } else {
          break;
        }
      }
      const key = `ol-${blockIndex++}`;
      blocks.push(
        <ol
          key={key}
          className="my-1 list-decimal space-y-1 pl-4 marker:text-primary/70"
        >
          {items.map((item, index) => (
            <li key={index}>{renderInlineMarkdown(item, `${key}-${index}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const headingMatch = line.match(/^\s*#{1,6}\s+(.*)$/);
    if (headingMatch) {
      const key = `h-${blockIndex++}`;
      blocks.push(
        <p key={key} className="mt-2 font-semibold text-foreground">
          {renderInlineMarkdown(headingMatch[1], key)}
        </p>,
      );
      lineIndex += 1;
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      lineIndex < lines.length &&
      lines[lineIndex].trim() &&
      !isBullet(lines[lineIndex]) &&
      !isNumbered(lines[lineIndex]) &&
      !isHeading(lines[lineIndex])
    ) {
      paragraphLines.push(lines[lineIndex].trim());
      lineIndex += 1;
    }
    const key = `p-${blockIndex++}`;
    blocks.push(
      <p key={key} className="leading-relaxed">
        {renderInlineMarkdown(paragraphLines.join(" "), key)}
      </p>,
    );
  }

  return blocks;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Focus the input when opening the panel.
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, streaming]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Abort any active request when the widget unmounts.
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const updateMessage = (
    id: string,
    updater: (message: ChatMessage) => ChatMessage,
  ) => {
    setMessages((previous) =>
      previous.map((message) =>
        message.id === id ? updater(message) : message,
      ),
    );
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
  };

  const resetChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    setStreaming(false);
    inputRef.current?.focus();
  };

  const askQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || streaming) return;

    setInput("");
    setStreaming(true);

    const userMessage: ChatMessage = {
      id: nextId(),
      role: "user",
      content: question,
    };
    const assistantId = nextId();
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      pending: true,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage,
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    const handleStreamLine = (rawLine: string) => {
      const line = rawLine.trim();
      if (!line) return;

      let event: StreamEvent;
      try {
        event = JSON.parse(line) as StreamEvent;
      } catch {
        return;
      }

      if (event.type === "meta") {
        updateMessage(assistantId, (message) => ({
          ...message,
          model: event.model,
          sources: event.sources ?? [],
        }));
      } else if (event.type === "token") {
        const token = event.content ?? "";
        if (!token) return;
        updateMessage(assistantId, (message) => ({
          ...message,
          content: message.content + token,
        }));
      } else if (event.type === "error") {
        updateMessage(assistantId, (message) => ({
          ...message,
          error: event.error ?? "The assistant encountered an error.",
        }));
      }
    };

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, stream: true }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage = "Something went wrong. Please try again.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) errorMessage = data.error;
        } catch {
          // keep fallback message
        }
        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("Streaming is not supported in this browser.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex = buffer.indexOf("\n");
        while (newlineIndex !== -1) {
          handleStreamLine(buffer.slice(0, newlineIndex));
          buffer = buffer.slice(newlineIndex + 1);
          newlineIndex = buffer.indexOf("\n");
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) {
        for (const line of buffer.split("\n")) handleStreamLine(line);
      }
    } catch (error) {
      if (controller.signal.aborted) {
        updateMessage(assistantId, (message) =>
          message.content
            ? { ...message, pending: false }
            : { ...message, pending: false, error: "Response stopped." },
        );
      } else {
        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";
        updateMessage(assistantId, (current) => ({
          ...current,
          pending: false,
          error: message,
        }));
      }
    } finally {
      updateMessage(assistantId, (message) => ({
        ...message,
        pending: false,
      }));
      setStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void askQuestion(input);
  };

  return (
    <>
      {/* Chat panel */}
      {open ? (
        <div
          role="dialog"
          aria-label="Ask about Ramduth"
          aria-modal="false"
          className="animate-in fade-in slide-in-from-bottom-2 fixed right-3 bottom-[calc(9rem+env(safe-area-inset-bottom))] left-3 z-[70] flex h-[min(34rem,calc(100dvh-12rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card/95 shadow-card backdrop-blur-xl duration-200 sm:right-6 sm:left-auto sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
              <Sparkles className="size-4" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold tracking-tight">
                Ask about Ramduth
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                Local AI · answers from portfolio
              </p>
            </div>
            <button
              type="button"
              onClick={resetChat}
              aria-label="Start a new chat"
              title="New chat"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
            aria-live="polite"
          >
            {messages.length === 0 ? (
              <div>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="max-w-[95%] rounded-2xl rounded-tl-md border border-border bg-background/70 px-3.5 py-2.5 text-sm leading-relaxed">
                      Hi! I&rsquo;m Ramduth&rsquo;s AI assistant. Ask me about
                      his projects, skills, experience, services, or background.
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void askQuestion(suggestion)}
                          className="rounded-full border border-border bg-background/60 px-2.5 py-1.5 text-left text-xs text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message) => {
                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm leading-relaxed text-primary-foreground whitespace-pre-wrap">
                        {message.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={message.id}
                    className="flex items-start gap-2.5"
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`max-w-[95%] rounded-2xl rounded-tl-md border px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                          message.error
                            ? "border-destructive/30 bg-destructive/5 text-destructive"
                            : "border-border bg-background/70 text-foreground"
                        }`}
                      >
                        {message.content ? (
                          <div className="space-y-1.5">
                            {renderMarkdown(message.content)}
                            {message.pending ? (
                              <span
                                aria-hidden="true"
                                className="inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse rounded-full bg-primary"
                              />
                            ) : null}
                          </div>
                        ) : message.error ? (
                          message.error
                        ) : (
                          <span className="inline-flex items-center gap-2 text-muted-foreground">
                            <LoaderCircle
                              className="size-3.5 animate-spin"
                              aria-hidden="true"
                            />
                            Thinking&hellip;
                          </span>
                        )}
                        {message.content && message.error ? (
                          <span className="mt-2 block text-xs text-destructive">
                            {message.error}
                          </span>
                        ) : null}
                      </div>

                      {message.sources && message.sources.length > 0 ? (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                            Sources
                          </span>
                          {message.sources.slice(0, 3).map((source) =>
                            source.href ? (
                              <Link
                                key={source.chunkId}
                                href={source.href}
                                className="inline-flex max-w-[160px] items-center gap-1 rounded-md border border-border bg-card/80 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                              >
                                <span className="truncate">{source.title}</span>
                                <ArrowUpRight
                                  className="size-3 shrink-0"
                                  aria-hidden="true"
                                />
                              </Link>
                            ) : (
                              <span
                                key={source.chunkId}
                                className="max-w-[160px] truncate rounded-md border border-border bg-card/80 px-2 py-0.5 text-[11px] text-muted-foreground"
                              >
                                {source.title}
                              </span>
                            ),
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-border p-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="ai-chat-input" className="sr-only">
                Ask a question about Ramduth
              </label>
              <input
                ref={inputRef}
                id="ai-chat-input"
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about projects, skills, experience..."
                maxLength={1000}
                disabled={streaming}
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background/70 px-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60 sm:text-sm"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-secondary"
                >
                  <Square className="size-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send question"
                  title="Send question"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25 transition-all duration-200 hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
                >
                  <Send className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              Answers are generated only from this portfolio&rsquo;s content.
            </p>
          </form>
        </div>
      ) : null}

      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
        aria-controls="ai-chat-panel"
        className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl sm:right-6"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
