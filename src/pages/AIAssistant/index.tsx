import { useState, useRef, useEffect } from 'react'
import { Send, BotMessageSquare, User, Loader2 } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { aiAssistantService } from '@/services/AIAssistantService'
import type { IAIMessage } from '@/services/interfaces/IAIService'
import { formatTimeShort } from '@/utils/formatters'
import { cn } from '@/utils/cn'

let msgId = 1

const INITIAL_MESSAGE: IAIMessage = {
  id: `msg-${msgId++}`,
  role: 'assistant',
  content: `**¡Hola! Soy el Asistente IA de FungiTech** 🍄

Estoy aquí para ayudarte a optimizar tu cultivo de hongos. Puedo orientarte sobre:

- Condiciones óptimas de temperatura, humedad y CO₂
- Cuándo y cómo cosechar correctamente
- Prevención de contaminación en el sustrato
- Mantenimiento del sistema FungiTech
- Mejoras en el rendimiento de tu producción

Puedes preguntarme lo que necesites o usar los accesos rápidos de abajo. ¿En qué te puedo ayudar hoy?`,
  timestamp: new Date(),
  category: 'general',
}

function MessageBubble({ message }: { message: IAIMessage }) {
  const isUser = message.role === 'user'

  const formattedContent = message.content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br />')
    .replace(/- (.*?)(<br|$)/g, '• $1$2')

  return (
    <div className={cn('flex items-end gap-2', isUser && 'flex-row-reverse')}>
      <div className={cn(
        'w-7 h-7 rounded-full flex items-center justify-center shrink-0',
        isUser ? 'bg-primary-600 text-white' : 'bg-fungi-700 text-primary-200'
      )}>
        {isUser ? <User size={14} /> : <BotMessageSquare size={14} />}
      </div>

      <div className={cn(
        'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
        isUser
          ? 'bg-primary-600 text-white rounded-br-sm'
          : 'bg-white border border-primary-100 text-text-dark rounded-bl-sm shadow-sm'
      )}>
        <div
          className="space-y-1"
          dangerouslySetInnerHTML={{ __html: formattedContent }}
        />
        <p className={cn('text-[10px] mt-1.5', isUser ? 'text-primary-200' : 'text-gray-300')}>
          {formatTimeShort(message.timestamp)}
        </p>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-fungi-700 text-primary-200">
        <BotMessageSquare size={14} />
      </div>
      <div className="bg-white border border-primary-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

export function AIAssistantPage() {
  const [messages, setMessages] = useState<IAIMessage[]>([INITIAL_MESSAGE])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const quickRecs = aiAssistantService.getQuickRecommendations()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  async function sendMessage(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg || isLoading) return

    const userMessage: IAIMessage = {
      id: `msg-${msgId++}`,
      role: 'user',
      content: msg,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await aiAssistantService.sendMessage(msg)
      setMessages((prev) => [...prev, response])
    } finally {
      setIsLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <Card padding="sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-fungi-800 flex items-center justify-center">
            <BotMessageSquare size={20} className="text-primary-300" />
          </div>
          <div>
            <p className="font-bold text-text-dark">Asistente IA FungiTech</p>
            <p className="text-xs text-text-muted">Recomendaciones inteligentes para tu cultivo</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-success bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            Activo
          </div>
        </div>
      </Card>

      {/* Chat area */}
      <Card padding="none" className="overflow-hidden">
        <div className="h-[420px] sm:h-[480px] overflow-y-auto p-4 space-y-4 bg-bg-sage/30">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-primary-100 p-3 bg-white">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Pregunta sobre tu cultivo..."
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 rounded-xl border border-primary-200 bg-bg-sage text-sm text-text-dark placeholder-gray-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:opacity-50 transition-all"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              className="p-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
        </div>
      </Card>

      {/* Quick recommendations */}
      <Card padding="sm">
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Accesos rápidos</p>
        <div className="flex flex-wrap gap-2">
          {quickRecs.map(({ label, prompt }) => (
            <button
              key={label}
              onClick={() => sendMessage(prompt)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-full text-xs font-medium border border-primary-200 text-primary-700 bg-primary-50 hover:bg-primary-100 hover:border-primary-300 transition-colors disabled:opacity-40"
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      <p className="text-xs text-center text-gray-400">
        Asistente simulado — las recomendaciones son orientativas y no reemplazan la experiencia del agrónomo.
      </p>
    </div>
  )
}
