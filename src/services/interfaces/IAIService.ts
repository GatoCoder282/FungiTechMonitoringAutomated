export interface IAIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  category?: string
}

export interface IAIService {
  sendMessage(message: string, context?: string): Promise<IAIMessage>
  getQuickRecommendations(): { label: string; prompt: string }[]
}
