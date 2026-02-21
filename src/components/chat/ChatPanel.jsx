import { useState, useRef, useEffect } from 'react';
import { sendChatMessage, getChatHistory } from '../../api/chatService';

/* ── Helpers ─────────────────────────────────────────── */
function formatTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

/* ── Sources accordion ───────────────────────────────── */
function Sources({ sources }) {
  const [open, setOpen] = useState(false);
  if (!sources?.length) return null;
  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
      >
        <span>{open ? '▾' : '▸'}</span>
        {sources.length} policy source{sources.length > 1 ? 's' : ''}
      </button>
      {open && (
        <div className="mt-1.5 flex flex-col gap-1.5">
          {sources.map((s, i) => (
            <div key={i} className="bg-gray-900 border border-gray-700/50 rounded-lg px-3 py-2 text-xs">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-blue-400 font-mono">#{i + 1}</span>
                <span className="text-gray-300 font-medium truncate flex-1">{s.source}</span>
                {s.page && <span className="text-gray-500 flex-shrink-0">p.{s.page}</span>}
              </div>
              <div className="flex items-center gap-2 justify-between">
                <span className="text-gray-600">{s.doc_type || 'policy'}</span>
                {s.score != null && (
                  <span className="text-green-400 font-mono">{Math.round(s.score * 100)}%</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Single message bubble ────────────────────────────── */
function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
        isUser ? 'bg-blue-800 text-blue-200' : 'bg-purple-900 text-purple-200'
      }`}>
        {isUser ? 'U' : 'AI'}
      </div>

      <div className={`flex-1 max-w-[85%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Bubble */}
        <div className={`rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-blue-700/70 text-white rounded-tr-sm'
            : 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700/50'
        }`}>
          {msg.content}

          {/* Analytics context badge — assistant only */}
          {!isUser && msg.analytics_context_loaded && (
            <div className="mt-1.5 flex items-center gap-1 text-[10px] text-purple-400">
              <span>⚡</span> Context from analysis loaded
            </div>
          )}

          {/* RAG chunks used */}
          {!isUser && msg.rag_chunks_used > 0 && (
            <div className="mt-0.5 text-[10px] text-gray-500">
              {msg.rag_chunks_used} RAG chunk{msg.rag_chunks_used > 1 ? 's' : ''} used
            </div>
          )}
        </div>

        {/* Sources */}
        {!isUser && <Sources sources={msg.sources} />}

        {/* Timestamp */}
        {msg.created_at && (
          <span className="text-[10px] text-gray-600 mt-0.5 px-1">{formatTime(msg.created_at)}</span>
        )}
      </div>
    </div>
  );
}

/* ── Typing dots ─────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex gap-2">
      <div className="w-7 h-7 rounded-full bg-purple-900 flex items-center justify-center text-xs font-bold text-purple-200">AI</div>
      <div className="bg-gray-800 border border-gray-700/50 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  );
}

/* ── Suggestion chips ────────────────────────────────── */
const SUGGESTIONS = [
  'What is the RBI guideline for wrong-credit recovery?',
  'Is there any fraud risk in the analysed conversation?',
  'What should an agent do when a customer reports an unauthorised transaction?',
  'Summarise the compliance issues found.',
];

/* ── Main ChatPanel ──────────────────────────────────── */
export default function ChatPanel({ analyticsSessionId, analyticsDomain }) {
  const [messages, setMessages] = useState([]);   // { role, content, sources?, rag_chunks_used?, analytics_context_loaded?, created_at? }
  const [input, setInput] = useState('');
  const [chatSessionId, setChatSessionId] = useState(null);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sessionInput, setSessionInput] = useState('');
  const [showSessionInput, setShowSessionInput] = useState(false);
  const bottomRef = useRef();
  const inputRef = useRef();

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  // When a new analytics session comes in, add a context-loaded notice
  useEffect(() => {
    if (analyticsSessionId) {
      setMessages((prev) => {
        // avoid duplicates
        if (prev.find((m) => m._contextNotice === analyticsSessionId)) return prev;
        return [...prev, {
          role: 'assistant',
          content: `Analysis session **${analyticsSessionId}** linked. I now have context about the conversation's risk, intent, compliance flags, and agent performance. Ask me anything about it.`,
          _contextNotice: analyticsSessionId,
          analytics_context_loaded: true,
          sources: [],
          rag_chunks_used: 0,
          created_at: new Date().toISOString(),
        }];
      });
    }
  }, [analyticsSessionId]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || thinking) return;
    setInput('');
    setError(null);

    setMessages((prev) => [...prev, {
      role: 'user',
      content: msg,
      created_at: new Date().toISOString(),
    }]);
    setThinking(true);

    try {
      const data = await sendChatMessage({
        message: msg,
        chatSessionId,
        analyticsSessionId,
        domain: analyticsDomain || 'financial_banking',
      });

      if (!chatSessionId) setChatSessionId(data.chat_session_id);

      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: data.reply,
        sources: data.sources || [],
        rag_chunks_used: data.rag_chunks_used,
        analytics_context_loaded: data.analytics_context_loaded,
        created_at: new Date().toISOString(),
        message_id: data.message_id,
      }]);
    } catch (err) {
      const msg = err?.response?.data?.detail?.[0]?.msg
        || err?.response?.data?.detail
        || err.message
        || 'Request failed';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  };

  const loadHistory = async (id) => {
    const sid = id || chatSessionId;
    if (!sid) return;
    setHistoryLoading(true);
    setError(null);
    try {
      const data = await getChatHistory(sid);
      setChatSessionId(data.chat_session_id);
      setMessages(data.messages.map((m) => ({
        role: m.role,
        content: m.content,
        created_at: m.created_at,
        message_id: m.message_id,
        sources: [],
      })));
      setShowSessionInput(false);
      setSessionInput('');
    } catch (err) {
      setError('Could not load history: ' + (err?.response?.data?.detail || err.message));
    } finally {
      setHistoryLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setChatSessionId(null);
    setError(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800">
      {/* ── Header ────────────────────────────────── */}
      <div className="flex-shrink-0 border-b border-gray-800 px-4 py-3 flex items-center gap-2">
        <span className="text-base">🤖</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white leading-none">AI Assistant</p>
          {chatSessionId ? (
            <p className="text-[10px] font-mono text-gray-500 truncate mt-0.5">{chatSessionId}</p>
          ) : (
            <p className="text-[10px] text-gray-600 mt-0.5">New session</p>
          )}
        </div>

        {/* Analytics context indicator */}
        {analyticsSessionId && (
          <span className="flex-shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-purple-900/50 border border-purple-700/40 text-purple-300">
            ⚡ ctx
          </span>
        )}

        {/* Load history button */}
        <button
          onClick={() => setShowSessionInput((v) => !v)}
          title="Load session history"
          className="text-gray-500 hover:text-gray-300 text-sm px-1.5 py-1 rounded-lg hover:bg-gray-800 transition"
        >
          📂
        </button>

        {/* Clear */}
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            title="Clear chat"
            className="text-gray-500 hover:text-red-400 text-sm px-1.5 py-1 rounded-lg hover:bg-gray-800 transition"
          >
            🗑
          </button>
        )}
      </div>

      {/* ── Load-history input ─────────────────────── */}
      {showSessionInput && (
        <div className="flex-shrink-0 border-b border-gray-800 px-3 py-2 flex gap-2">
          <input
            value={sessionInput}
            onChange={(e) => setSessionInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadHistory(sessionInput.trim())}
            placeholder="Paste chat session ID…"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-gray-100 placeholder-gray-600 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => loadHistory(sessionInput.trim())}
            disabled={historyLoading || !sessionInput.trim()}
            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold disabled:opacity-50 transition"
          >
            {historyLoading ? '…' : 'Load'}
          </button>
        </div>
      )}

      {/* ── Messages ──────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-4">
        {isEmpty && !thinking && (
          <div className="flex flex-col items-center justify-center flex-1 gap-4 py-8 select-none">
            <div className="w-14 h-14 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-3xl">🤖</div>
            <div className="text-center">
              <p className="text-gray-300 font-semibold text-sm">Ask anything</p>
              <p className="text-gray-600 text-xs mt-1">Policy-grounded answers via RAG</p>
              {analyticsSessionId && (
                <p className="text-purple-400 text-xs mt-1">⚡ Linked to current analysis</p>
              )}
            </div>
            <div className="flex flex-col gap-2 w-full mt-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left text-xs text-gray-400 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-600 rounded-xl px-3 py-2 transition leading-relaxed"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={msg.message_id ?? i} msg={msg} />
        ))}

        {thinking && <TypingIndicator />}

        {error && (
          <div className="flex items-start gap-2 bg-red-950/50 border border-red-500/30 rounded-xl px-3 py-2 text-xs text-red-300">
            <span className="text-red-400">✗</span>
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-300">×</button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input ─────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-gray-800 p-3">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Ask a question… (Enter to send)"
            className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-blue-500 resize-none leading-relaxed max-h-28 overflow-y-auto"
            style={{ fieldSizing: 'content' }}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || thinking}
            className="flex-shrink-0 w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-gray-700 mt-1.5 text-center">Shift+Enter for new line · Enter to send</p>
      </div>
    </div>
  );
}
