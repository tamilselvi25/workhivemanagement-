import { apiClient } from './apiClient';
import type { ChatbotResponse } from '../types';

export const chatbotService = {
  async ask(query: string): Promise<ChatbotResponse> {
    const { data } = await apiClient.post<ChatbotResponse>('/api/chatbot/ask/', { query });
    return data;
  },
};
