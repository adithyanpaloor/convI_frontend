function SectionCard({ title, icon, children }) {
  return (
    <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        <span>{icon}</span>{title}
      </h3>
      {children}
    </div>
  );
}

export default function BasicAnalysis({ data }) {
  const {
    conversation_summary,
    customer_intention,
    key_topics,
    overall_emotional_tone,
    call_outcome,
    language_detected,
  } = data;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Summary */}
      <SectionCard title="Conversation Summary" icon="📋">
        <p className="text-gray-200 text-sm leading-relaxed">{conversation_summary || '—'}</p>
      </SectionCard>

      {/* Customer Intention */}
      <SectionCard title="Customer Intention" icon="🎯">
        <p className="text-gray-200 text-sm leading-relaxed">{customer_intention || '—'}</p>
      </SectionCard>

      {/* Key Topics */}
      <SectionCard title="Key Topics" icon="🏷️">
        <div className="flex flex-wrap gap-2">
          {(key_topics || []).map((topic, i) => (
            <span
              key={i}
              className="bg-blue-900/40 border border-blue-500/30 text-blue-300 text-xs px-3 py-1 rounded-full font-medium"
            >
              {topic}
            </span>
          ))}
        </div>
      </SectionCard>

      {/* Call Details */}
      <SectionCard title="Call Details" icon="📊">
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Emotional Tone', value: overall_emotional_tone },
            { label: 'Call Outcome', value: call_outcome },
            { label: 'Language', value: language_detected?.toUpperCase() },
          ].map(({ label, value }) => (
            <div key={label} className="bg-gray-800/60 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-0.5">{label}</div>
              <div className="text-sm font-semibold text-white capitalize">{value || '—'}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
