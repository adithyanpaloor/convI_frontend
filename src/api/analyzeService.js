import axios from 'axios';

const BASE_URL = 'https://d9rd4m99-8000.inc1.devtunnels.ms';

/**
 * Sends a WAV/MP3 audio file OR a text transcript to the analysis API.
 * @param {{ file?: File, text?: string, domain?: string, sessionId?: string }} payload
 * @returns {Promise<AnalysisResponse>}
 */
export async function analyzeConversation({ file, text, domain, sessionId }) {
  const formData = new FormData();
  if (file) {
    formData.append('audio_file', file);
  }
  if (text) {
    formData.append('text_transcript', text);
  }
  if (domain) {
    formData.append('domain', domain);
  }
  if (sessionId) {
    formData.append('session_id', sessionId);
  }

  const response = await axios.post(`${BASE_URL}/api/v1/analyze`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
