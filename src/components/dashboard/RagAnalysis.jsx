function SectionCard({ title, icon, children, accent = 'gray' }) {
  const borders = { gray: 'border-gray-700/60', red: 'border-red-500/30', yellow: 'border-yellow-500/30', blue: 'border-blue-500/30' };
  return (
    <div className={`bg-gray-900 border rounded-xl p-5 ${borders[accent]}`}>
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        <span>{icon}</span>{title}
      </h4>
      {children}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex items-center gap-2 text-gray-500 text-sm">
      <span className="text-green-500">✓</span> {message}
    </div>
  );
}

export default function RagAnalysis({ data }) {
  const { compliance_flags, fraud_indicators, policy_references, rag_context_chunks } = data;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Compliance Flags */}
        <SectionCard title="Compliance Flags" icon="🔒" accent={compliance_flags?.length ? 'red' : 'gray'}>
          {compliance_flags?.length ? (
            <ul className="space-y-1">
              {compliance_flags.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-red-300">
                  <span className="text-red-500 mt-0.5">⚑</span> {f}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No compliance flags detected" />
          )}
        </SectionCard>

        {/* Fraud Indicators */}
        <SectionCard title="Fraud Indicators" icon="🚨" accent={fraud_indicators?.length ? 'yellow' : 'gray'}>
          {fraud_indicators?.length ? (
            <ul className="space-y-1">
              {fraud_indicators.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-yellow-300">
                  <span className="text-yellow-500 mt-0.5">⚠</span> {f}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No fraud indicators detected" />
          )}
        </SectionCard>
      </div>

      {/* Policy References */}
      <SectionCard title="Policy References" icon="📄" accent="blue">
        {policy_references?.length ? (
          <div className="space-y-2">
            {policy_references.map((ref, i) => {
              const scoreMatch = ref.match(/score=([\d.]+)/);
              const score = scoreMatch ? parseFloat(scoreMatch[1]) : null;
              const label = ref.replace(/\s*score=[\d.]+/, '');
              const pct = score ? Math.round(score * 100) : 0;
              return (
                <div key={i} className="flex items-center gap-3 bg-gray-800/60 rounded-lg p-2.5">
                  <span className="text-blue-400 text-xs font-mono flex-shrink-0">#{i + 1}</span>
                  <span className="text-gray-300 text-xs flex-1">{label}</span>
                  {score && (
                    <span className="text-xs text-blue-300 font-mono whitespace-nowrap">{pct}%</span>
                  )}
                  {score && (
                    <div className="w-16 bg-gray-700 rounded-full h-1">
                      <div className="bg-blue-500 h-1 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No policy references found" />
        )}
      </SectionCard>

      {/* RAG Context Chunks */}
      <SectionCard title="Retrieved Context Excerpts" icon="🔍">
        {rag_context_chunks?.length ? (
          <div className="space-y-3">
            {rag_context_chunks.map((chunk, i) => (
              <div key={i} className="bg-gray-800/60 border border-gray-700/40 rounded-lg p-3">
                <span className="text-xs text-gray-500 font-mono mr-2">[{i + 1}]</span>
                <span className="text-sm text-gray-300 leading-relaxed">…{chunk}…</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No context chunks available" />
        )}
      </SectionCard>
    </div>
  );
}
