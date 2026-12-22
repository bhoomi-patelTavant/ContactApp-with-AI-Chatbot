export interface Message {
  id: string;
  sender: 'user' | 'maya';
  text: string;
  timestamp: Date;
  type?: 'sending' | 'sent' | 'received'; // Optional message status
}

export interface MayaApiRequest {
  message: string;
  userId?: string; // Optional identifier for session tracking
}

export interface MayaApiResponse {
  reply: string; // The text response returned by Maya's agent orchestration
}

export interface VoiceResponse {
  success: boolean;
  sessionId: string;
  transcript: string;
  reply: string;
  error?: string;
}
