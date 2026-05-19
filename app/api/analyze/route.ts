import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
    }

    const { content, contentType } = await request.json()

    if (!content || !contentType) {
      return NextResponse.json({ error: "Conteúdo e tipo são obrigatórios" }, { status: 400 })
    }

    const systemPrompt = `Você é um especialista em segurança digital e fact-checking do DeepShield. Sua função é analisar conteúdos e identificar:
- Fake news e desinformação
- Tentativas de phishing e golpes
- Conteúdo manipulado (deepfakes)
- Links suspeitos
- Engenharia social

Para cada análise, você DEVE retornar um JSON com a seguinte estrutura (e nada mais):
{
  "trust_score": número de 0 a 100 (0 = totalmente falso/perigoso, 100 = totalmente confiável/seguro),
  "risk_level": "safe" | "attention" | "dangerous",
  "summary": "resumo curto em português da análise",
  "details": {
    "indicators": ["lista de indicadores encontrados"],
    "explanation": "explicação detalhada em português",
    "recommendations": ["recomendações de ação"],
    "sources": ["fontes consultadas se aplicável"]
  }
}

Critérios para trust_score:
- 0-30: Perigoso (dangerous) - Golpe confirmado, fake news evidente, phishing claro
- 31-60: Atenção (attention) - Informação não verificável, potencial risco, necessita cautela
- 61-100: Seguro (safe) - Informação verificada, fonte confiável, sem riscos identificados

Seja rigoroso e baseie-se em fatos. Se não conseguir verificar, indique isso claramente.`

    const userPrompt = `Analise o seguinte conteúdo do tipo "${contentType}":

${content}

Retorne APENAS o JSON da análise, sem texto adicional.`

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "https://deepshield.app",
        "X-Title": "DeepShield"
      },
      body: JSON.stringify({
        model: "anthropic/claude-3.5-sonnet",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error("[v0] OpenRouter error:", error)
      return NextResponse.json({ error: "Erro ao processar análise" }, { status: 500 })
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content

    if (!aiResponse) {
      return NextResponse.json({ error: "Resposta vazia da IA" }, { status: 500 })
    }

    // Parse the JSON response
    let analysisResult
    try {
      // Remove markdown code blocks if present
      const cleanedResponse = aiResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
      analysisResult = JSON.parse(cleanedResponse)
    } catch (parseError) {
      console.error("[v0] Parse error:", parseError, "Response:", aiResponse)
      return NextResponse.json({ error: "Erro ao processar resposta da IA" }, { status: 500 })
    }

    // Save to database
    const { data: analysis, error: dbError } = await supabase
      .from("analyses")
      .insert({
        user_id: user.id,
        content_type: contentType,
        content: content.substring(0, 5000), // Limit content size
        trust_score: analysisResult.trust_score,
        risk_level: analysisResult.risk_level,
        result_summary: analysisResult.summary,
        result_details: analysisResult.details
      })
      .select()
      .single()

    if (dbError) {
      console.error("[v0] Database error:", dbError)
      // Still return the analysis even if save fails
    }

    // Update user XP
    await supabase.rpc("increment_user_xp", { user_id: user.id, xp_amount: 10 }).catch(() => {})

    return NextResponse.json({
      success: true,
      analysis: {
        id: analysis?.id,
        ...analysisResult
      }
    })

  } catch (error) {
    console.error("[v0] Analyze error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
