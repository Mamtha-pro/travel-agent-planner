export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'agent';
  text: string;
  time: Date;
  error?: boolean;
  retryPrompt?: string;
}
