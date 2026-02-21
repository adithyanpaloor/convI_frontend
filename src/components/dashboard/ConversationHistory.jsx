const emotionEmoji = {
  neutral: '😐',
  happy: '😊',
  sad: '😢',
  angry: '😠',
  fearful: '😨',
  surprised: '😲',
  disgusted: '🤢',
};

const langFlag = (lang) => ({ en: '🇬🇧', hi: '🇮🇳', ta: '🇮🇳', ml: '🇮🇳', te: '🇮🇳' }[lang] || '🌐');

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function ConversationHistory({ timeline }) {
  if (!timeline?.length) return null;

  return (
    <div className="bg-gray-900 border border-gray-700/60 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
        <span>💬</span> Conversation Timeline
        <span className="ml-auto text-xs font-normal text-gray-600 bg-gray-800 px-2 py-0.5 rounded-full">
          {timeline.length} turns
        </span>
      </h3>

      {/* Speaker legend */}
      <div className="flex gap-4 mb-5 pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <span className="text-xs text-gray-400">Agent (SPEAKER_00)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          <span className="text-xs text-gray-400">Customer (SPEAKER_01)</span>
        </div>
      </div>

      <div className="space-y-3">
        {timeline.map((turn, i) => {
          const isAgent = turn.role === 'agent';
          const differs = turn.original_text !== turn.normalized_text_en;

          return (
            <div
              key={i}
              className={`flex gap-3 ${isAgent ? '' : 'flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                isAgent ? 'bg-blue-900 text-blue-300' : 'bg-purple-900 text-purple-300'
              }`}>
                {isAgent ? 'A' : 'C'}
              </div>

              {/* Bubble */}
              <div className={`flex-1 max-w-[80%] ${isAgent ? '' : 'flex flex-col items-end'}`}>
                {/* Header */}
                <div className={`flex items-center gap-2 mb-1 text-xs text-gray-500 ${isAgent ? '' : 'flex-row-reverse'}`}>
                  <span className={`font-semibold ${isAgent ? 'text-blue-400' : 'text-purple-400'}`}>
                    {isAgent ? 'Agent' : 'Customer'}
                  </span>
                  <span>{formatTime(turn.start_time)} – {formatTime(turn.end_time)}</span>
                  <span>{langFlag(turn.language)}</span>
                  <span>{emotionEmoji[turn.emotion] || '😐'} {turn.emotion}</span>
                </div>

                {/* Bubble */}
                <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-md ${
                  isAgent
                    ? 'bg-gray-800 text-gray-100 rounded-tl-sm border border-blue-900/30'
                    : 'bg-purple-900/40 text-gray-100 rounded-tr-sm border border-purple-700/30'
                }`}>
                  {turn.original_text}
                </div>

                {/* Normalized text if different */}
                {differs && (
                  <div className={`mt-1 text-xs text-gray-500 italic px-1 ${isAgent ? '' : 'text-right'}`}>
                    Normalized: "{turn.normalized_text_en}"
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
