const escalationColor = {
  low: 'text-green-400 bg-green-400/10 border-green-500/30',
  medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-500/30',
  high: 'text-red-400 bg-red-400/10 border-red-500/30',
};

const outcomeColor = {
  resolved: 'text-green-400',
  pending: 'text-yellow-400',
  escalated: 'text-red-400',
  unknown: 'text-gray-400',
};

const toneColor = {
  positive: 'text-green-400',
  negative: 'text-red-400',
  neutral: 'text-gray-400',
  mixed: 'text-yellow-400',
};

function Card({ children, className = '' }) {
  return (
    <div className={`bg-gray-900 border border-gray-700/60 rounded-xl p-4 flex flex-col gap-1 ${className}`}>
      {children}
    </div>
  );
}

export default function OverviewCards({ data }) {
  const { risk_score, escalation_level, basic_conversational_analysis, domain, input_type, session_id } = data;
  const { call_outcome, overall_emotional_tone, language_detected } = basic_conversational_analysis;

  const riskPct = Math.round((risk_score || 0) * 100);
  const riskColor = risk_score > 0.6 ? 'text-red-400' : risk_score > 0.3 ? 'text-yellow-400' : 'text-green-400';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* Risk Score */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Risk Score</span>
        <span className={`text-3xl font-bold ${riskColor}`}>{riskPct}<span className="text-base font-normal">%</span></span>
        <div className="w-full bg-gray-800 rounded-full h-1.5 mt-1">
          <div
            className={`h-1.5 rounded-full ${risk_score > 0.6 ? 'bg-red-500' : risk_score > 0.3 ? 'bg-yellow-500' : 'bg-green-500'}`}
            style={{ width: `${riskPct}%` }}
          />
        </div>
      </Card>

      {/* Escalation */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Escalation</span>
        <span className={`mt-1 inline-flex items-center px-2.5 py-1 rounded-lg border text-sm font-semibold w-fit ${escalationColor[escalation_level] || escalationColor.low}`}>
          {escalation_level?.toUpperCase()}
        </span>
      </Card>

      {/* Call Outcome */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Outcome</span>
        <span className={`text-lg font-semibold capitalize mt-1 ${outcomeColor[call_outcome] || 'text-gray-400'}`}>
          {call_outcome || '—'}
        </span>
      </Card>

      {/* Emotional Tone */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Tone</span>
        <span className={`text-lg font-semibold capitalize mt-1 ${toneColor[overall_emotional_tone] || 'text-gray-400'}`}>
          {overall_emotional_tone || '—'}
        </span>
      </Card>

      {/* Domain */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Domain</span>
        <span className="text-sm font-medium text-blue-300 mt-1 leading-tight">
          {domain?.replace(/_/g, ' ') || '—'}
        </span>
      </Card>

      {/* Language / Input */}
      <Card className="col-span-1">
        <span className="text-xs text-gray-500 uppercase tracking-wider">Language</span>
        <span className="text-2xl font-bold text-white mt-1">{language_detected?.toUpperCase() || '—'}</span>
        <span className="text-xs text-gray-500 capitalize">{input_type}</span>
      </Card>
    </div>
  );
}
