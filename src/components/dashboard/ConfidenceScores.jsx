const scoreLabels = {
  transcription: { label: 'Transcription', icon: '🎙️' },
  language_detection: { label: 'Language Detection', icon: '🌐' },
  emotion_detection: { label: 'Emotion Detection', icon: '🎭' },
  llm_reasoning: { label: 'LLM Reasoning', icon: '🧠' },
  rag_retrieval: { label: 'RAG Retrieval', icon: '🔍' },
};

function ScoreBar({ k, v }) {
  const pct = v != null ? Math.round(v * 100) : null;
  const color = pct == null ? 'bg-gray-600' : pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-500' : 'bg-red-500';
  const { label, icon } = scoreLabels[k] || { label: k, icon: '📊' };

  return (
    <div className="flex items-center gap-3">
      <span className="text-base">{icon}</span>
      <div className="flex-1">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{label}</span>
          <span className="text-white font-mono">{pct != null ? `${pct}%` : 'N/A'}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${color}`}
            style={{ width: pct != null ? `${pct}%` : '0%' }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ConfidenceScores({ data }) {
  return (
    <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <span>🎯</span> Confidence Scores
      </h3>
      <div className="flex flex-col gap-3">
        {Object.entries(data).map(([k, v]) => (
          <ScoreBar key={k} k={k} v={v} />
        ))}
      </div>
    </div>
  );
}
