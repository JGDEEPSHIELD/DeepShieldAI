import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { message, conversationId } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "Mensagem é obrigatória" }, { status: 400 })
    }

    let activeConversationId = conversationId

    // Create new conversation if needed
    if (!activeConversationId) {
      const { data: newConversation, error: convError } = await supabase
        .from("chat_conversations")
        .insert({
          user_id: user.id,
          title: message.substring(0, 50) + (message.length > 50 ? "..." : "")
        })
        .select()
        .single()

      if (convError) {
        console.error("[v0] Conversation error:", convError)
        return NextResponse.json({ error: "Erro ao criar conversa" }, { status: 500 })
      }

      activeConversationId = newConversation.id
    }

    // Save user message
    await supabase.from("chat_messages").insert({
      conversation_id: activeConversationId,
      role: "user",
      content: message
    })

    // Get conversation history
    const { data: history } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("conversation_id", activeConversationId)
      .order("created_at", { ascending: true })
      .limit(20)

    const messages = (history || []).map(msg => ({
      role: msg.role as "user" | "assistant",
      content: msg.content
    }))

    const systemPrompt = `Você é o DeepShield AI, um assistente especializado em segurança digital. Seu papel é:

1. Responder perguntas sobre segurança online, privacidade e proteção de dados
2. Explicar conceitos como phishing, fake news, deepfakes, engenharia social
3. Dar dicas práticas de proteção digital
4. Ajudar a identificar golpes e fraudes
5. Orientar sobre senhas seguras e autenticação

Diretrizes:
- Seja claro, didático e acessível
- Use exemplos práticos quando possível
- Seja empático com vítimas de golpes
- Nunca compartilhe informações que possam ser usadas para cometer crimes
- Responda sempre em português do Brasil
- Seja conciso mas completo

Você NÃO pode:
- Ajudar a criar golpes ou fraudes
- Ensinar técnicas de hacking malicioso
- Fornecer informações pessoais de terceiros`

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "https://deepshield.app",
        "X-Title": "DeepShield Chat"
      },
      body: JSON.stringify({
        model: "anthropic/claude-3.5-sonnet",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1500,
        stream: false
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error("[v0] OpenRouter error:", error)
      return NextResponse.json({ error: "Erro ao processar mensagem" }, { status: 500 })
    }

    const data = await response.json()
    const assistantMessage = data.choices[0]?.message?.content

    if (!assistantMessage) {
      return NextResponse.json({ error: "Resposta vazia da IA" }, { status: 500 })
    }

    // Save assistant message
    await supabase.from("chat_messages").insert({
      conversation_id: activeConversationId,
      role: "assistant",
      content: assistantMessage
    })

    return NextResponse.json({
      success: true,
      conversationId: activeConversationId,
      message: assistantMessage
    })

  } catch (error) {
    console.error("[v0] Chat error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get("conversationId")

    if (conversationId) {
      // Get messages for specific conversation
      const { data: messages, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })

      if (error) {
        return NextResponse.json({ error: "Erro ao buscar mensagens" }, { status: 500 })
      }

      return NextResponse.json({ messages })
    } else {
      // Get all conversations
      const { data: conversations, error } = await supabase
        .from("chat_conversations")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })

      if (error) {
        return NextResponse.json({ error: "Erro ao buscar conversas" }, { status: 500 })
      }

      return NextResponse.json({ conversations })
    }

  } catch (error) {
    console.error("[v0] Chat GET error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
