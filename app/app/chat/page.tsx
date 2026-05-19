"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Send, 
  Plus, 
  MessageCircle, 
  Shield,
  Search,
  HelpCircle,
  Lock,
  Brain,
  Sparkles,
  Eye,
  Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

interface Conversation {
  id: string
  title: string
  created_at: string
}

const suggestedQuestions = [
  { icon: Search, label: "Como identificar phishing?", color: "text-blue-400" },
  { icon: HelpCircle, label: "O que é engenharia social?", color: "text-purple-400" },
  { icon: Eye, label: "Como verificar uma notícia?", color: "text-cyan-400" },
  { icon: Lock, label: "Dicas de senhas seguras", color: "text-emerald-400" },
  { icon: Brain, label: "O que é um deepfake?", color: "text-yellow-400" },
  { icon: Sparkles, label: "Proteja minha privacidade", color: "text-pink-400" },
]

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversation, setActiveConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations()
  }, [])

  // Fetch messages when conversation changes
  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation)
    } else {
      setMessages([])
    }
  }, [activeConversation])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const fetchConversations = async () => {
    try {
      const res = await fetch("/api/chat")
      const data = await res.json()
      if (data.conversations) {
        setConversations(data.conversations)
      }
    } catch (error) {
      console.error("Error fetching conversations:", error)
    }
  }

  const fetchMessages = async (conversationId: string) => {
    try {
      const res = await fetch(`/api/chat?conversationId=${conversationId}`)
      const data = await res.json()
      if (data.messages) {
        setMessages(data.messages.map((m: { id: string; role: "user" | "assistant"; content: string }) => ({
          id: m.id,
          role: m.role,
          content: m.content
        })))
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
    }
  }

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          conversationId: activeConversation
        })
      })

      const data = await res.json()

      if (data.success) {
        if (!activeConversation && data.conversationId) {
          setActiveConversation(data.conversationId)
          fetchConversations()
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message
        }

        setMessages(prev => [...prev, assistantMessage])
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewConversation = () => {
    setActiveConversation(null)
    setMessages([])
  }

  return (
    <div className="flex h-[calc(100vh-120px)] gap-4">
      {/* Sidebar - Conversation List */}
      <div className="w-64 shrink-0 flex flex-col gap-2">
        <Button
          onClick={handleNewConversation}
          className="w-full justify-start gap-2 bg-primary/10 hover:bg-primary/20 text-primary"
        >
          <Plus className="h-4 w-4" />
          Nova Conversa
        </Button>

        <ScrollArea className="flex-1">
          <div className="space-y-1 pr-2">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConversation(conv.id)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors",
                  activeConversation === conv.id
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">{conv.title}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {messages.length === 0 && !activeConversation ? (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Shield className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">DeepShield AI</h2>
            <p className="text-muted-foreground text-center max-w-md mb-8">
              Seu especialista em segurança digital. Pergunte qualquer coisa sobre proteção online, golpes, fake news e privacidade.
            </p>

            {/* Suggested Questions */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl">
              {suggestedQuestions.map((q, i) => (
                <Card
                  key={i}
                  className="cursor-pointer border-border/50 hover:border-primary/50 hover:bg-muted/30 transition-all"
                  onClick={() => handleSend(q.label)}
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    <q.icon className={cn("h-5 w-5 shrink-0", q.color)} />
                    <span className="text-sm">{q.label}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          // Messages
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4 py-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Shield className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-2xl px-4 py-3",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Shield className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        )}

        {/* Input Area */}
        <div className="pt-4 border-t border-border/50">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Faça sua pergunta..."
              className="flex-1 bg-muted/30 border-border/50"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="bg-primary hover:bg-primary/90"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
