"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  FileText, 
  Link2, 
  Image as ImageIcon, 
  Video, 
  FileType,
  Search,
  Sparkles,
  Zap,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  Shield
} from "lucide-react"
import { cn } from "@/lib/utils"

type ContentType = "text" | "url" | "image" | "video" | "pdf"
type RiskLevel = "safe" | "attention" | "dangerous"

interface AnalysisResult {
  trust_score: number
  risk_level: RiskLevel
  summary: string
  details: {
    indicators: string[]
    explanation: string
    recommendations: string[]
    sources?: string[]
  }
}

const contentTabs = [
  { value: "text", label: "Texto", icon: FileText },
  { value: "url", label: "URL / Link", icon: Link2 },
  { value: "image", label: "Imagem", icon: ImageIcon },
  { value: "video", label: "Vídeo", icon: Video },
  { value: "pdf", label: "PDF / Doc", icon: FileType },
]

const quickExamples = [
  { label: "Mensagem suspeita", type: "text" as ContentType },
  { label: "URL suspeita", type: "url" as ContentType },
  { label: "Fake news", type: "text" as ContentType },
]

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState<ContentType>("text")
  const [content, setContent] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [mode, setMode] = useState<"investigative" | "fast">("investigative")
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!content.trim()) return

    setIsAnalyzing(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, contentType: activeTab })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao analisar")
      }

      setResult(data.analysis)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao analisar conteúdo")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const getRiskIcon = (level: RiskLevel) => {
    switch (level) {
      case "safe": return <CheckCircle className="h-5 w-5 text-emerald-500" />
      case "attention": return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case "dangerous": return <XCircle className="h-5 w-5 text-red-500" />
    }
  }

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case "safe": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      case "attention": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "dangerous": return "bg-red-500/10 text-red-500 border-red-500/20"
    }
  }

  const getRiskLabel = (level: RiskLevel) => {
    switch (level) {
      case "safe": return "Seguro"
      case "attention": return "Atenção"
      case "dangerous": return "Perigoso"
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 61) return "text-emerald-500"
    if (score >= 31) return "text-yellow-500"
    return "text-red-500"
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analisar Conteúdo</h1>
        <p className="text-muted-foreground mt-1">
          IA contextual avançada — analise texto, URL, imagem, vídeo ou PDF em segundos
        </p>
      </div>

      <Card className="border-border/50">
        <CardContent className="pt-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ContentType)}>
            <TabsList className="grid w-full grid-cols-5 bg-muted/30">
              {contentTabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="mt-6">
              <TabsContent value="text" className="mt-0">
                <Textarea
                  placeholder="Cole aqui o texto, mensagem, artigo ou post que deseja analisar..."
                  className="min-h-[200px] bg-muted/30 border-border/50 resize-none"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </TabsContent>

              <TabsContent value="url" className="mt-0">
                <Input
                  placeholder="Cole a URL ou link que deseja verificar..."
                  className="bg-muted/30 border-border/50"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Analisamos o conteúdo da página, verificamos o domínio e identificamos possíveis ameaças.
                </p>
              </TabsContent>

              <TabsContent value="image" className="mt-0">
                <div className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center bg-muted/10">
                  <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground/50" />
                  <p className="mt-4 text-muted-foreground">Arraste uma imagem ou clique para fazer upload</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF até 10MB</p>
                  <Input
                    type="file"
                    accept="image/*"
                    className="mt-4 max-w-xs mx-auto"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setContent(`[Imagem: ${file.name}]`)
                    }}
                  />
                </div>
              </TabsContent>

              <TabsContent value="video" className="mt-0">
                <Input
                  placeholder="Cole a URL do vídeo (YouTube, TikTok, etc.)..."
                  className="bg-muted/30 border-border/50"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Analisamos frames, áudio e metadados para detectar deepfakes e manipulações.
                </p>
              </TabsContent>

              <TabsContent value="pdf" className="mt-0">
                <div className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center bg-muted/10">
                  <FileType className="h-12 w-12 mx-auto text-muted-foreground/50" />
                  <p className="mt-4 text-muted-foreground">Arraste um documento ou clique para fazer upload</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX até 20MB</p>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="mt-4 max-w-xs mx-auto"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setContent(`[Documento: ${file.name}]`)
                    }}
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <div className="flex items-center justify-between mt-6 pt-6 border-t border-border/50">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMode("investigative")}
                className={cn(
                  "flex items-center gap-2 text-sm transition-colors",
                  mode === "investigative" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sparkles className="h-4 w-4" />
                IA investigativa
              </button>
              <button
                onClick={() => setMode("fast")}
                className={cn(
                  "flex items-center gap-2 text-sm transition-colors",
                  mode === "fast" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Zap className="h-4 w-4" />
                Modo Rápido
              </button>
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={!content.trim() || isAnalyzing}
              className="bg-primary hover:bg-primary/90 min-w-[180px]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analisando...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Analisar Agora
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Examples */}
      {!result && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Exemplos rápidos:
          </span>
          {quickExamples.map((example) => (
            <Button
              key={example.label}
              variant="outline"
              size="sm"
              className="border-border/50 hover:bg-muted/50"
              onClick={() => {
                setActiveTab(example.type)
                setContent(example.label === "Mensagem suspeita" 
                  ? "Parabéns! Você foi selecionado para receber R$5.000 do Governo Federal. Clique aqui para resgatar: bit.ly/premio-gov"
                  : example.label === "URL suspeita"
                  ? "https://banco-do-brasil-seguro.xyz/login"
                  : "Michael Jackson está vivo e foi visto em Xique-Xique, Bahia"
                )
              }}
            >
              {example.label}
            </Button>
          ))}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <Card className="border-red-500/50 bg-red-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-500" />
              <p className="text-red-500">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {result && (
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                Resultado da Análise
              </CardTitle>
              <Badge className={cn("border", getRiskColor(result.risk_level))}>
                {getRiskIcon(result.risk_level)}
                <span className="ml-1">{getRiskLabel(result.risk_level)}</span>
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Trust Score */}
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full border-4 border-muted flex items-center justify-center">
                  <span className={cn("text-3xl font-bold", getScoreColor(result.trust_score))}>
                    {result.trust_score}
                  </span>
                </div>
                <div className="text-center mt-2 text-sm text-muted-foreground">Trust Score</div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Resumo</h3>
                <p className="text-muted-foreground">{result.summary}</p>
              </div>
            </div>

            {/* Indicators */}
            {result.details.indicators.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Indicadores Detectados</h3>
                <div className="flex flex-wrap gap-2">
                  {result.details.indicators.map((indicator, i) => (
                    <Badge key={i} variant="outline" className="border-border/50">
                      {indicator}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Explanation */}
            <div>
              <h3 className="font-semibold mb-3">Análise Detalhada</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {result.details.explanation}
              </p>
            </div>

            {/* Recommendations */}
            {result.details.recommendations.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Recomendações</h3>
                <ul className="space-y-2">
                  {result.details.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Sources */}
            {result.details.sources && result.details.sources.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Fontes Consultadas</h3>
                <ul className="space-y-1">
                  {result.details.sources.map((source, i) => (
                    <li key={i} className="text-sm text-primary hover:underline cursor-pointer">
                      {source}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-border/50">
              <Button variant="outline" className="border-border/50">
                Salvar nos Favoritos
              </Button>
              <Button variant="outline" className="border-border/50">
                Compartilhar Resultado
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setResult(null)
                  setContent("")
                }}
              >
                Nova Análise
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
