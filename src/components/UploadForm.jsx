import { useState, useRef } from 'react';

const DOMAINS = [
  { value: 'financial_banking', label: 'Financial / Banking' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'retail', label: 'Retail' },
  { value: 'telecom', label: 'Telecom' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'general', label: 'General' },
];

export default function UploadForm({ onSubmit, loading }) {
  const [mode, setMode] = useState('audio'); // 'audio' | 'text'
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [domain, setDomain] = useState('financial_banking');
  const [sessionId, setSessionId] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const isAudioFile = (f) => /\.(wav|mp3)$/i.test(f?.name || '');

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && isAudioFile(f)) setFile(f);
    else alert('Please select a .wav or .mp3 audio file');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && isAudioFile(f)) setFile(f);
    else alert('Please drop a .wav or .mp3 audio file');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'audio' && !file) return alert('Please select a .wav or .mp3 file');
    if (mode === 'text' && !text.trim()) return alert('Please enter some text');
    onSubmit({
      file: mode === 'audio' ? file : null,
      text: mode === 'text' ? text : null,
      domain,
      sessionId: sessionId.trim() || null,
    });
  };

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4 shadow-xl">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">New Analysis</p>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setMode('audio')}
          className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all border ${
            mode === 'audio'
              ? 'bg-blue-600 border-blue-500 text-white shadow-md'
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
          }`}
        >
          🎙️ Audio (.wav / .mp3)
        </button>
        <button
          type="button"
          onClick={() => setMode('text')}
          className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all border ${
            mode === 'text'
              ? 'bg-purple-600 border-purple-500 text-white shadow-md'
              : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
          }`}
        >
          📝 Text Input
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {mode === 'audio' ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${
              dragOver ? 'border-blue-400 bg-blue-900/20' : 'border-gray-600 hover:border-blue-500 bg-gray-800/40'
            }`}
          >
            <div className="text-4xl">{file ? '✅' : '🎵'}</div>
            {file ? (
              <>
                <p className="text-green-400 font-semibold">{file.name}</p>
                <p className="text-gray-500 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
              </>
            ) : (
              <>
                <p className="text-gray-300 font-medium">Drop your audio file here</p>
                <p className="text-gray-500 text-sm">WAV or MP3 · or click to browse</p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".wav,.mp3,audio/wav,audio/mpeg"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder="Paste the conversation transcript here..."
            className="w-full bg-gray-800 border border-gray-600 rounded-xl p-4 text-gray-100 text-sm placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none"
          />
        )}

        {/* Domain selector */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">Domain</label>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-3 py-2 text-gray-100 text-sm focus:outline-none focus:border-blue-500"
          >
            {DOMAINS.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Session ID (optional) */}
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500 font-medium">
            Session ID <span className="text-gray-600">(optional)</span>
          </label>
          <input
            type="text"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            placeholder="Auto-generated if blank"
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-3 py-2 text-gray-100 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed
            bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg hover:shadow-blue-500/25"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Analyzing…
            </span>
          ) : 'Analyze Conversation'}
        </button>
      </form>
    </div>
  );
}
