function Metric({ label, value, sub }) {
  return (
    <div className="bg-gray-800/60 rounded-lg p-3 flex flex-col gap-0.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xl font-bold text-white">{value}</span>
      {sub && <span className="text-xs text-gray-500">{sub}</span>}
    </div>
  );
}

function Badge({ condition, trueLabel, falseLabel, trueClass, falseClass }) {
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${condition ? trueClass : falseClass}`}>
      {condition ? trueLabel : falseLabel}
    </span>
  );
}

export default function AgentPerformance({ data }) {
  const {
    performance_score,
    de_escalation_detected,
    tone_shift_detected,
    interaction_metrics,
  } = data;

  const { total_turns, agent_turns, customer_turns, avg_agent_sentiment, customer_emotions } = interaction_metrics || {};

  const agentPct = ((agent_turns / total_turns) * 100) || 0;
  const customerPct = ((customer_turns / total_turns) * 100) || 0;

  const scoreColor = performance_score >= 7 ? 'text-green-400' : performance_score >= 4 ? 'text-yellow-400' : 'text-red-400';

  const emotionCount = (customer_emotions || []).reduce((acc, e) => {
    acc[e] = (acc[e] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <span>🏆</span> Agent Performance
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {/* Score */}
        <div className="bg-gray-800/60 rounded-lg p-3 flex flex-col items-center justify-center">
          <span className="text-xs text-gray-500 mb-1">Performance Score</span>
          <span className={`text-4xl font-extrabold ${scoreColor}`}>{performance_score?.toFixed(1)}</span>
          <span className="text-xs text-gray-600">/ 10</span>
        </div>

        <Metric label="Total Turns" value={total_turns} />
        <Metric label="Agent Turns" value={agent_turns} sub={`${agentPct.toFixed(0)}% of call`} />
        <Metric label="Customer Turns" value={customer_turns} sub={`${customerPct.toFixed(0)}% of call`} />
      </div>

      {/* Talk ratio bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Agent ({agentPct.toFixed(0)}%)</span>
          <span>Customer ({customerPct.toFixed(0)}%)</span>
        </div>
        <div className="flex rounded-full overflow-hidden h-2 bg-gray-800">
          <div className="bg-blue-500 transition-all" style={{ width: `${agentPct}%` }} />
          <div className="bg-purple-500 transition-all" style={{ width: `${customerPct}%` }} />
        </div>
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge
          condition={de_escalation_detected}
          trueLabel="✓ De-escalation Detected"
          falseLabel="✗ No De-escalation"
          trueClass="text-green-400 bg-green-400/10 border-green-500/30"
          falseClass="text-gray-400 bg-gray-800 border-gray-700"
        />
        <Badge
          condition={tone_shift_detected}
          trueLabel="⚠ Tone Shift Detected"
          falseLabel="✓ No Tone Shift"
          trueClass="text-yellow-400 bg-yellow-400/10 border-yellow-500/30"
          falseClass="text-gray-400 bg-gray-800 border-gray-700"
        />
      </div>

      {/* Agent Sentiment & Customer Emotions */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-800/60 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-1">Avg Agent Sentiment</div>
          <div className={`text-lg font-bold ${avg_agent_sentiment > 0 ? 'text-green-400' : avg_agent_sentiment < 0 ? 'text-red-400' : 'text-gray-300'}`}>
            {avg_agent_sentiment?.toFixed(3)}
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-1">Customer Emotions</div>
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(emotionCount).map(([e, c]) => (
              <span key={e} className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                {e} ×{c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
