import axios from 'axios';

const BASE_URL = 'https://d9rd4m99-8000.inc1.devtunnels.ms';

/**
 * Send a chat message.
 * @param {{ message: string, chatSessionId?: string, analyticsSessionId?: string, domain?: string }} payload
 */
export async function sendChatMessage({ message, chatSessionId, analyticsSessionId, domain }) {
  const body = {
    message,
    ...(chatSessionId && { chat_session_id: chatSessionId }),
    ...(analyticsSessionId && { analytics_session_id: analyticsSessionId }),
    domain: domain || 'financial_banking',
  };
  const response = await axios.post(`${BASE_URL}/api/v1/chat`, body, {
    headers: { 'Content-Type': 'application/json' },
  });
  return response.data;
}

/**
 * Load full chat history for a session.
 * @param {string} chatSessionId
 */
export async function getChatHistory(chatSessionId) {
  const response = await axios.get(`${BASE_URL}/api/v1/chat/${chatSessionId}/history`);
  return response.data;
}
