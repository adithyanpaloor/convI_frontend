import { useState } from 'react';
import { analyzeConversation } from './api/analyzeService';
import UploadForm from './components/UploadForm';
import ChatPanel from './components/chat/ChatPanel';
import OverviewCards from './components/dashboard/OverviewCards';
import BasicAnalysis from './components/dashboard/BasicAnalysis';
import AgentPerformance from './components/dashboard/AgentPerformance';
import TimelineCharts from './components/dashboard/TimelineCharts';
import RagAnalysis from './components/dashboard/RagAnalysis';
import ConfidenceScores from './components/dashboard/ConfidenceScores';
import ConversationHistory from './components/dashboard/ConversationHistory';

function SectionHeader({ title, icon }) {
  return (
    <div className="flex items-center gap-3 mt-2">
      <span className="text-lg">{icon}</span>
      <h2 className="text-base font-bold text-gray-200 uppercase tracking-widest">{title}</h2>
      <div className="flex-1 h-px bg-gray-800" />
    </div>
  );
}

function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="flex items-start gap-3 bg-red-950/60 border border-red-500/40 rounded-xl p-4 text-sm text-red-300">
      <span className="text-red-400 mt-0.5 text-base">✗</span>
      <div className="flex-1">
        <span className="font-semibold">Analysis failed: </span>
        {message}
      </div>
      <button onClick={onDismiss} className="text-red-500 hover:text-red-300 text-lg leading-none">×</button>
    </div>
  );
}

function EmptyDashboard() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-5 select-none">
      <div className="w-20 h-20 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center text-4xl">
        📊
      </div>
      <div className="text-center">
        <p className="text-gray-300 font-semibold text-lg">No analysis yet</p>
        <p className="text-gray-600 text-sm mt-1">Upload a .wav file or paste a transcript to get started</p>
      </div>
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {['Overview KPIs', 'Sentiment Charts', 'Agent Performance', 'RAG Compliance', 'Conversation History'].map((label) => (
          <span key={label} className="text-xs px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-gray-600">
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [chatOpen, setChatOpen] = useState(true);

  const handleSubmit = async ({ file, text, domain, sessionId }) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeConversation({ file, text, domain, sessionId });
      setResult(data);
      setTimeout(() => {
        document.getElementById('dashboard-top')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.response?.data?.message || err.message || 'Unknown error';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-gray-950 flex flex-col overflow-hidden">
      {/* ── NAVBAR ─────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-gray-950/90 backdrop-blur border-b border-gray-800 px-6 py-3 flex items-center gap-3 flex-shrink-0">
        <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-black">CI</span>
        </div>
        <span className="font-bold text-white text-lg tracking-tight">ConvI</span>
        <span className="text-gray-600 text-sm hidden sm:inline">Conversation Intelligence</span>
        {result && (
          <div className="flex items-center gap-2 ml-4">
            <span className="text-xs text-gray-600 font-mono hidden md:inline truncate max-w-[180px]">{result.session_id}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400 capitalize">{result.input_type}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 border border-gray-700 text-gray-400">{result.domain?.replace(/_/g, ' ')}</span>
          </div>
        )}
        <button
          onClick={() => setChatOpen((v) => !v)}
          className={`ml-auto flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            chatOpen
              ? 'bg-purple-900/60 border-purple-600/50 text-purple-300 hover:bg-purple-900'
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
          }`}
        >
          <span>🤖</span> {chatOpen ? 'Hide Chat' : 'AI Chat'}
        </button>
      </header>

      {/* ── BODY: sidebar + main ────────────────────── */}
      <div className="flex flex-1 min-h-0">

        {/* ── LEFT SIDEBAR (sticky upload form) ──────── */}
        <aside className="w-80 flex-shrink-0 border-r border-gray-800 bg-gray-950 overflow-y-auto p-4 flex flex-col gap-4">
          <UploadForm onSubmit={handleSubmit} loading={loading} />

          {/* Error inside sidebar */}
          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

          {/* Session meta when result available */}
          {result && (
            <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-3 flex flex-col gap-1.5 text-xs">
              <p className="text-gray-500 uppercase tracking-wider font-semibold text-[10px]">Last Session</p>
              <div className="flex justify-between">
                <span className="text-gray-500">Session ID</span>
                <span className="text-blue-300 font-mono truncate max-w-[110px]">{result.session_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Domain</span>
                <span className="text-white capitalize">{result.domain?.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Risk</span>
                <span className={`font-bold ${result.risk_score > 0.6 ? 'text-red-400' : result.risk_score > 0.3 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {Math.round((result.risk_score || 0) * 100)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Escalation</span>
                <span className={`uppercase font-semibold ${result.escalation_level === 'high' ? 'text-red-400' : result.escalation_level === 'medium' ? 'text-yellow-400' : 'text-green-400'}`}>
                  {result.escalation_level}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Outcome</span>
                <span className="text-white capitalize">{result.basic_conversational_analysis?.call_outcome}</span>
              </div>
              <button
                onClick={() => { setResult(null); setError(null); }}
                className="mt-1 w-full text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2.5 py-1.5 rounded-lg transition"
              >
                ← Clear Results
              </button>
            </div>
          )}
        </aside>

        {/* ── MAIN DASHBOARD ────────────────────────── */}
        <main className="flex-1 min-w-0 overflow-y-auto px-6 py-6" id="dashboard-top">
          {/* Loading spinner */}
          {loading && (
            <div className="flex flex-col items-center justify-center gap-4 py-32">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-gray-800" />
                <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 border-r-purple-500 animate-spin" />
              </div>
              <p className="text-gray-400 text-sm animate-pulse">Analyzing conversation…</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !result && <EmptyDashboard />}

          {/* Dashboard */}
          {!loading && result && (
            <div className="flex flex-col gap-6 max-w-5xl">

              {/* ── OVERVIEW KPIs ─────────────────── */}
              <OverviewCards data={result} />

              {/* ── CONVERSATIONAL ANALYSIS ───────── */}
              <SectionHeader title="Conversational Analysis" icon="📋" />
              <BasicAnalysis data={result.basic_conversational_analysis} />

              {/* ── AGENT PERFORMANCE ─────────────── */}
              <SectionHeader title="Agent Performance" icon="🏆" />
              <AgentPerformance data={result.agent_performance_analysis} />

              {/* ── TIMELINE CHARTS ───────────────── */}
              <SectionHeader title="Emotion & Risk Timeline" icon="📈" />
              <TimelineCharts data={result.timeline_analysis} />

              {/* ── RAG / COMPLIANCE ──────────────── */}
              <SectionHeader title="Compliance & RAG Analysis" icon="🔒" />
              <RagAnalysis data={result.rag_based_analysis} />

              {/* ── CONFIDENCE SCORES ─────────────── */}
              <SectionHeader title="Model Confidence" icon="🎯" />
              <ConfidenceScores data={result.confidence_scores} />

              {/* ── CONVERSATION HISTORY (bottom) ─── */}
              <SectionHeader title="Conversation History" icon="💬" />
              <ConversationHistory timeline={result.conversation_timeline} />
            </div>
          )}
        </main>

        {/* ── AI CHAT PANEL ─────────────────────────── */}
        {chatOpen && (
          <div className="w-80 xl:w-96 flex-shrink-0">
            <ChatPanel
              analyticsSessionId={result?.session_id ?? null}
              analyticsDomain={result?.domain ?? 'financial_banking'}
            />
          </div>
        )}
      </div>
    </div>
  );
}
