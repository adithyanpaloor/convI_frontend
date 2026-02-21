import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">t = {Number(label).toFixed(2)}s</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-3">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="text-white font-mono">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function ChartCard({ title, icon, children }) {
  return (
    <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
        <span>{icon}</span>{title}
      </h3>
      {children}
    </div>
  );
}

export default function TimelineCharts({ data }) {
  const { emotion_timeline, sentiment_timeline, risk_timeline } = data;

  // Build combined chart data keyed by timestamp
  const timestamps = emotion_timeline.map((e) => e.timestamp);

  const combinedData = timestamps.map((ts, i) => ({
    timestamp: ts.toFixed(2),
    speaker: emotion_timeline[i]?.speaker_id?.replace('SPEAKER_', 'S'),
    emotion: emotion_timeline[i]?.emotion,
    sentiment: sentiment_timeline[i]?.sentiment_score ?? null,
    risk: risk_timeline[i]?.risk_score ?? null,
  }));

  // Speaker-split for coloring
  const s00Color = '#3b82f6'; // blue for SPEAKER_00
  const s01Color = '#a855f7'; // purple for SPEAKER_01

  const sentimentData = sentiment_timeline.map((d) => ({
    timestamp: d.timestamp.toFixed(2),
    speaker: d.speaker_id,
    sentiment: d.sentiment_score ?? 0,
    fill: d.speaker_id === 'SPEAKER_00' ? s00Color : s01Color,
  }));

  const riskData = risk_timeline.map((d) => ({
    timestamp: d.timestamp.toFixed(2),
    speaker: d.speaker_id,
    risk: d.risk_score ?? 0,
    fill: d.speaker_id === 'SPEAKER_00' ? s00Color : s01Color,
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* Sentiment Over Time */}
      <ChartCard title="Sentiment Timeline" icon="📈">
        <div className="flex gap-4 mb-2">
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: s00Color }} /> Agent (S00)
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: s01Color }} /> Customer (S01)
          </span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={sentimentData} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
              label={{ value: 'Time (s)', fill: '#4b5563', fontSize: 10, position: 'insideBottom', offset: -2 }}
            />
            <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} domain={[-1.5, 1.5]} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="#374151" strokeDasharray="4 4" />
            {sentimentData.map((d, i) => (
              <Bar key={i} dataKey="sentiment" fill={d.fill} radius={[2, 2, 0, 0]} />
            ))}
            <Line
              type="monotone"
              dataKey="sentiment"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
              name="Trend"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Risk Over Time */}
      <ChartCard title="Risk Score Timeline" icon="⚠️">
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={riskData} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis
              dataKey="timestamp"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
            />
            <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickLine={false} domain={[0, 2]} />
            <Tooltip content={<CustomTooltip />} />
            {riskData.map((d, i) => (
              <Bar key={i} dataKey="risk" fill="#ef4444" radius={[2, 2, 0, 0]} />
            ))}
            <Line
              type="monotone"
              dataKey="risk"
              stroke="#f97316"
              strokeWidth={2}
              dot={false}
              name="Risk"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Emotion distribution */}
      <ChartCard title="Emotion Snapshot" icon="😶">
        <div className="flex flex-wrap gap-3">
          {emotion_timeline.map((d, i) => {
            const isAgent = d.speaker_id === 'SPEAKER_00';
            return (
              <div
                key={i}
                className="flex flex-col items-center gap-1 bg-gray-800/60 rounded-lg px-3 py-2 min-w-[60px]"
              >
                <span className="text-xs font-mono text-gray-400">{Number(d.timestamp).toFixed(1)}s</span>
                <span className={`text-xs font-semibold ${isAgent ? 'text-blue-400' : 'text-purple-400'}`}>
                  {isAgent ? 'Agent' : 'Cust.'}
                </span>
                <span className="text-xs text-gray-300 capitalize">{d.emotion || '—'}</span>
                <div className="flex gap-1 mt-0.5">
                  <span title="Sentiment" className="text-xs text-gray-500">
                    {d.sentiment_score > 0 ? '↑' : d.sentiment_score < 0 ? '↓' : '→'}
                  </span>
                  {d.risk_score > 0 && (
                    <span className="text-red-400 text-xs">⚠</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ChartCard>
    </div>
  );
}
