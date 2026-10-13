"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User as UserIcon,
  Loader2,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  id: string
}

const SUGGESTIONS = [
  "Quels sont vos services ?",
  "Comment prendre rendez-vous ?",
  "Vos horaires d'ouverture ?",
  "Faites-vous les véhicules hybrides ?",
]

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Bonjour 👋 Je suis l'assistant de Mécanique Auto. Comment puis-je vous aider aujourd'hui ?",
  id: "welcome",
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [hasNewBadge, setHasNewBadge] = useState(true)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll to bottom on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [messages, loading])

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setHasNewBadge(false)
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [open])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = {
      role: "user",
      content: trimmed,
      id: `u-${Date.now()}`,
    }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()
      const reply: ChatMessage = {
        role: "assistant",
        content: data.reply || "Désolé, je n'ai pas pu traiter votre demande.",
        id: `a-${Date.now()}`,
      }
      setMessages((prev) => [...prev, reply])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Une erreur est survenue. N'hésitez pas à nous appeler au 07 75 53 39 46.",
          id: `a-${Date.now()}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleSuggestion = (s: string) => {
    sendMessage(s)
  }

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE])
  }

  return (
    <>
      {/* Floating button */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200 }}
        className="fixed bottom-5 right-5 z-50"
      >
        <AnimatePresence mode="wait">
          {!open ? (
            <motion.button
              key="open-btn"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setOpen(true)}
              className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-orange-700 shadow-2xl shadow-primary/40 text-primary-foreground"
              aria-label="Ouvrir le chat"
            >
              {/* Pulsing ring */}
              <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping" />
              <MessageCircle className="relative h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.2} />
              {hasNewBadge && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-background">
                  1
                </span>
              )}
            </motion.button>
          ) : (
            <motion.button
              key="close-btn"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setOpen(false)}
              className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-card border border-border shadow-2xl text-foreground"
              aria-label="Fermer le chat"
            >
              <X className="h-6 w-6" strokeWidth={2.2} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[400px] max-w-[400px] h-[560px] max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/50"
          >
            {/* Header */}
            <div className="relative shrink-0 px-4 py-3.5 bg-gradient-to-r from-primary to-orange-700 text-primary-foreground">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    Assistant Mécanique Auto
                    <Sparkles className="h-3 w-3" />
                  </div>
                  <div className="text-xs text-white/85 flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-300" />
                    </span>
                    En ligne · Répond en quelques secondes
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="text-xs text-white/85 hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-white/10"
                  aria-label="Réinitialiser la conversation"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/40"
            >
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2 items-end"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="rounded-2xl rounded-bl-sm bg-card border border-border px-4 py-3">
                    <div className="flex gap-1 items-center">
                      <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-2 w-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Suggestions (only at start) */}
            {messages.length <= 1 && !loading && (
              <div className="shrink-0 px-3 pb-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSuggestion(s)}
                    className="text-xs px-3 py-1.5 rounded-full bg-muted/60 border border-border hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="shrink-0 p-3 border-t border-border bg-card/80 backdrop-blur-sm flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Écrivez votre message..."
                disabled={loading}
                maxLength={500}
                className="flex-1 bg-background/60 border border-border rounded-full px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || loading}
                className="rounded-full h-10 w-10 bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
                aria-label="Envoyer"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user"
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-2 items-end", isUser && "justify-end")}
    >
      {!isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15">
          <Bot className="h-4 w-4 text-primary" />
        </div>
      )}
      <div
        className={cn(
          "max-w-[78%] px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm"
            : "bg-card border border-border text-foreground rounded-2xl rounded-bl-sm"
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
      {isUser && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
          <UserIcon className="h-4 w-4 text-muted-foreground" />
        </div>
      )}
    </motion.div>
  )
}
