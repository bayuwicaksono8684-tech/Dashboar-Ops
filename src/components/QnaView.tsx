import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import {
  Check,
  Copy,
  Loader2,
  MessageCircleQuestion,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface QnaMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  error?: boolean;
  timestamp: string;
}

interface QnaViewProps {
  dept: string;
  periode: string;
  dsType: 'DS3' | 'DS6' | 'DS12';
  lastSyncedAt?: string;
}

const STARTER_QUESTIONS = [
  'Ringkasan penjualan Desember 2026 vs target & Des 2025',
  'Bagaimana hasil Deadstock Terjual Des 26 untuk DS3, DS6, dan DS12?',
  'Siapa 5 SMT tertinggi Cash Point Desember 2026?',
  'Berapa penjualan tanggal 28 Desember 2026 (Nett & Gross)?',
  'Departemen mana dengan pencapaian tertinggi & terendah YTD 2026?',
  'Berapa total Financing & Ruparupa bulan Desember 2026?',
];

function renderInlineFormatting(text: string, depth = 0): ReactNode[] {
  // Prevent infinite recursion on malformed input
  if (depth > 3) return [text];

  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*(?!\s)(?:[^*\n]|`[^`\n]+`)+(?<!\s)\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let k = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={k++} className="font-bold text-[#0F2744]">
          {renderInlineFormatting(token.slice(2, -2), depth + 1)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={k++}
          className="px-1.5 py-0.5 rounded bg-[#1E4B6B]/10 text-[#1E4B6B] font-semibold text-[0.92em] tabular-nums"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={k++} className="italic text-[#475569]">
          {renderInlineFormatting(token.slice(1, -1), depth + 1)}
        </em>
      );
    }
    lastIdx = match.index + token.length;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  // Strip any leftover unmatched single asterisks (e.g. unclosed *Catatan: ... at end of paragraph)
  return parts.map((node, idx) =>
    typeof node === 'string' && node.includes('*')
      ? node.replace(/(^|\s)\*([A-Za-z0-9])/g, '$1$2').replace(/([.!?:,)%])\*(?=\s|$)/g, '$1').replace(/\*\*/g, '')
      : node === undefined
        ? null
        : (
            <span key={`p-${idx}`}>{node}</span>
          )
  );
}

function SafeFormattedAnswer({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    // Markdown table block
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
      const parseCells = (rowStr: string) =>
        rowStr
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(lines[i]);
      const alignRow = parseCells(lines[i + 1]);
      const aligns = alignRow.map((a) => {
        if (a.startsWith(':') && a.endsWith(':')) return 'text-center';
        if (a.endsWith(':')) return 'text-right';
        return 'text-left';
      });
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !/^\s*$/.test(lines[i])) {
        bodyRows.push(parseCells(lines[i]));
        i++;
      }

      blocks.push(
        <div
          key={keyCounter++}
          className="my-2.5 overflow-x-auto rounded-xl border border-[#CBD5E1]/70 bg-white/75"
        >
          <table className="w-full text-xs sm:text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#1B4462] text-white">
                {headers.map((h, ci) => (
                  <th
                    key={ci}
                    className={`px-3 py-2 font-bold whitespace-nowrap ${aligns[ci] || 'text-left'}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr
                  key={ri}
                  className={ri % 2 === 1 ? 'bg-[#F8FAFC]/85 border-t border-[#E2E8F0]' : 'bg-white/80 border-t border-[#E2E8F0]'}
                >
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-3 py-1.5 text-[#1E293B] tabular-nums whitespace-nowrap ${aligns[ci] || 'text-left'}`}
                    >
                      {renderInlineFormatting(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Heading
    const hMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (hMatch) {
      blocks.push(
        <h4
          key={keyCounter++}
          className="mt-3 mb-1 text-[13.5px] sm:text-sm font-extrabold text-[#0F2744]"
        >
          {renderInlineFormatting(hMatch[2])}
        </h4>
      );
      i++;
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={keyCounter++} className="my-1.5 space-y-1 pl-4 list-disc text-[#1E293B]">
          {items.map((it, ii) => (
            <li key={ii} className="leading-relaxed">
              {renderInlineFormatting(it)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={keyCounter++} className="my-1.5 space-y-1 pl-5 list-decimal text-[#1E293B]">
          {items.map((it, ii) => (
            <li key={ii} className="leading-relaxed">
              {renderInlineFormatting(it)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Plain paragraph
    blocks.push(
      <p key={keyCounter++} className="my-1 leading-relaxed text-[#1E293B]">
        {renderInlineFormatting(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5 text-[13.5px] sm:text-sm">{blocks}</div>;
}

export function QnaView({ dept, periode, dsType, lastSyncedAt }: QnaViewProps) {
  const [messages, setMessages] = useState<QnaMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const askQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: QnaMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: nowLabel,
    };

    const historyPayload = messages
      .filter((m) => !m.error)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/qna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          question,
          history: historyPayload,
          context: { dept, periode, dsType },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
      if (!res.ok || !json.answer) {
        throw new Error(json.error || `Gagal menjawab pertanyaan (HTTP ${res.status}).`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: json.answer!,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kendala saat memproses pertanyaan.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: msg,
          error: true,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void askQuestion(input);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const syncTimeText = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <section className="max-w-4xl mx-auto">
      <div className="rounded-[24px] backdrop-blur-xl backdrop-saturate-150 bg-white/52 border border-white/65 border-t-white/85 border-l-white/75 shadow-2xl liquid-glass-card overflow-hidden flex flex-col min-h-[68vh] max-h-[calc(100vh-140px)]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-white/45 border-b border-white/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-[#0F2744] text-[#FCD34D] flex items-center justify-center shrink-0 shadow-sm">
              <MessageCircleQuestion className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F2744] tracking-tight truncate">
                QNA Dashboard
              </h2>
              {syncTimeText && (
                <p className="text-[11px] font-medium text-[#475569] tabular-nums truncate">
                  Data live · Sync {syncTimeText}
                </p>
              )}
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/65 hover:bg-white/90 border border-white/75 text-xs font-semibold text-[#475569] hover:text-[#DC2626] transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus Chat</span>
            </button>
          )}
        </div>

        {/* Conversation Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-6 py-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col justify-center py-4 sm:py-8 space-y-5">
              <div className="text-center max-w-lg mx-auto space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] uppercase tracking-wide">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Tanya Data Langsung</span>
                </div>
                <p className="text-sm sm:text-[15px] font-medium text-[#334155]">
                  Tanyakan penjualan harian, target per departemen, deadstock terjual, performa SMT, financing, Ruparupa, atau Cash Point.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto w-full">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void askQuestion(q)}
                    className="text-left p-3.5 rounded-2xl bg-white/62 hover:bg-white/90 active:scale-[0.99] border border-white/75 hover:border-amber-400/75 text-xs sm:text-[13px] font-semibold text-[#1E293B] shadow-[0_4px_14px_-8px_rgba(15,39,68,0.2)] transition-all cursor-pointer leading-snug"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={
                    m.role === 'user'
                      ? 'max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-md px-4 py-2.5 bg-[#0F2744] text-white shadow-sm'
                      : m.error
                        ? 'max-w-[92%] sm:max-w-[86%] rounded-2xl rounded-bl-md px-4 py-3 bg-red-50/92 border border-red-200 text-red-700 shadow-sm'
                        : 'max-w-[95%] sm:max-w-[88%] rounded-2xl rounded-bl-md px-4 py-3 bg-white/82 border border-white/90 shadow-sm'
                  }
                >
                  {m.role === 'user' ? (
                    <p className="text-[13.5px] sm:text-sm font-medium whitespace-pre-wrap leading-relaxed">
                      {m.text}
                    </p>
                  ) : m.error ? (
                    <p className="text-xs sm:text-[13px] font-medium leading-relaxed">{m.text}</p>
                  ) : (
                    <SafeFormattedAnswer text={m.text} />
                  )}

                  <div
                    className={`mt-1.5 flex items-center gap-2 text-[10.5px] tabular-nums ${
                      m.role === 'user' ? 'justify-end text-white/65' : 'justify-between text-[#64748B]'
                    }`}
                  >
                    <span>{m.timestamp}</span>
                    {m.role === 'assistant' && !m.error && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(m.id, m.text)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#1E4B6B]/10 text-[#475569] hover:text-[#0F2744] transition-colors cursor-pointer"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#237A63]" />
                            <span className="font-semibold text-[#237A63]">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl rounded-bl-md bg-white/82 border border-white/90 shadow-sm text-xs sm:text-[13px] font-semibold text-[#1E4B6B]">
                <Loader2 className="h-4 w-4 animate-spin text-[#D97706]" />
                <span>Menganalisis data dashboard...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="px-4 sm:px-6 py-3.5 bg-white/55 border-t border-white/70 shrink-0"
        >
          <div className="flex items-end gap-2.5 rounded-2xl bg-white/85 border border-white/95 focus-within:border-amber-400/90 focus-within:ring-2 focus-within:ring-amber-400/30 shadow-[inset_0_1px_2px_rgba(15,39,68,0.06)] px-3.5 py-2 transition-all">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              maxLength={1000}
              placeholder="Tulis pertanyaan..."
              className="flex-1 bg-transparent resize-none min-h-[34px] sm:min-h-0 max-h-28 text-[13.5px] sm:text-sm text-[#0F2744] placeholder:text-[#64748B] focus:outline-none leading-relaxed py-1"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="h-9 w-9 rounded-xl bg-[#0F2744] hover:bg-[#1B4462] disabled:bg-[#CBD5E1] text-[#FCD34D] disabled:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
