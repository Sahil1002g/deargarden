import { ImagePlus, Loader2, RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { askPlantAssistant } from '@/services/aiService'
import { useGardenStore } from '@/store/useGardenStore'
import { cn } from '@/utils/cn'

const SUGGESTED_QUESTIONS = [
  'Why are my plant leaves turning yellow?',
  'How often should I water my Monstera?',
  'What plants are suitable for low-light rooms?',
  'How can I save an overwatered plant?',
  'What fertilizer should I use?',
]

export function AssistantPage() {
  const plants = useGardenStore((s) => s.plants)
  const messages = useGardenStore((s) => s.chatMessages)
  const addChatMessage = useGardenStore((s) => s.addChatMessage)
  const clearChat = useGardenStore((s) => s.clearChat)

  const [input, setInput] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text?: string) => {
    const prompt = (text ?? input).trim()
    if ((!prompt && !imagePreview) || loading) return

    addChatMessage({
      role: 'user',
      content: prompt || 'Can you check this plant photo?',
      imageUrl: imagePreview ?? undefined,
    })
    const hadImg = Boolean(imagePreview)
    setInput('')
    setImagePreview(null)
    setLoading(true)

    try {
      const reply = await askPlantAssistant(prompt || 'photo check', plants, hadImg)
      addChatMessage({ role: 'assistant', content: reply })
    } finally {
      setLoading(false)
    }
  }

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex h-[calc(100%-0.5rem)] min-h-[540px] flex-col gap-3 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-medium text-charcoal flex items-center gap-2.5">
            <span>DearGarden Assistant</span>
            <Badge tone="green">
              <Sparkles className="h-3 w-3" />
              {plants.length} plants synced
            </Badge>
          </h1>
          <p className="mt-0.5 text-sm text-charcoal-muted">
            Friendly, context-aware care guidance for your exact garden.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/diagnose">
            <Button size="sm" variant="secondary">Photo diagnosis</Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={clearChat}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="card-surface flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              'flex',
              m.role === 'user' ? 'justify-end' : 'justify-start',
            )}
          >
            <div
              className={cn(
                'max-w-[88%] rounded-3xl px-4.5 py-3.5 text-sm leading-relaxed sm:max-w-[78%]',
                m.role === 'user'
                  ? 'rounded-br-lg bg-forest text-white'
                  : 'rounded-bl-lg bg-cream text-charcoal border border-charcoal/7',
              )}
            >
              {m.imageUrl && (
                <img
                  src={m.imageUrl}
                  alt="Uploaded plant"
                  className="mb-2.5 max-h-48 rounded-2xl object-cover"
                />
              )}
              <FormattedText text={m.content} inverted={m.role === 'user'} />
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-3xl rounded-bl-lg border border-charcoal/7 bg-cream px-4 py-3 text-sm text-charcoal-muted">
              <Loader2 className="h-4 w-4 animate-spin text-forest" />
              <span>Thinking about your plants...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Prompts */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="shrink-0 rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-xs font-medium text-forest hover:bg-sage-soft cursor-pointer transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage()
        }}
        className="card-surface p-2.5 flex flex-col gap-2"
      >
        {imagePreview && (
          <div className="relative inline-flex w-fit px-1 pt-1">
            <img src={imagePreview} alt="Attachment" className="h-16 w-16 rounded-xl object-cover" />
            <button
              type="button"
              onClick={() => setImagePreview(null)}
              aria-label="Remove image"
              className="absolute -right-1 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-white cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-sage-soft/70 text-forest hover:bg-sage-soft">
            <ImagePlus className="h-4.5 w-4.5" />
            <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
          </label>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about watering, yellowing leaves, or care tips..."
            className="h-10 flex-1 bg-transparent px-2 text-sm text-charcoal focus:outline-none"
          />
          <Button type="submit" size="icon" disabled={loading || (!input.trim() && !imagePreview)}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  )
}

function FormattedText({ text, inverted }: { text: string; inverted?: boolean }) {
  return (
    <div className="space-y-1.5 whitespace-pre-line">
      {text.split('\n').map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g)
        return (
          <p key={i} className={inverted ? 'text-white' : 'text-charcoal'}>
            {parts.map((part, j) =>
              part.startsWith('**') && part.endsWith('**') ? (
                <strong key={j} className="font-semibold">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={j}>{part}</span>
              ),
            )}
          </p>
        )
      })}
    </div>
  )
}
