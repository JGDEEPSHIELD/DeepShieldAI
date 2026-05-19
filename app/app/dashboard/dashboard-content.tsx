'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Search,
  TrendingUp,
  AlertTriangle,
  Shield,
  Zap,
  Plus,
  Radio,
  MessageSquare,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Link2,
  FileText,
  Image as ImageIcon,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RiskBadge, TrustScoreBadge } from '@/components/trust-indicator'
import type { Profile, Analysis, UserBadge } from '@/lib/types'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'

interface DashboardContentProps {
  profile: Profile | null
  analyses: Analysis[]
  recentAnalyses: { created_at: string; trust_score: number | null; risk_level: string }[]
  badges: UserBadge[]
  stats: {
    totalAnalyses: number
    avgTrustScore: number
    threatsDetected: number
    safeContent: number
  }
}

export function DashboardContent({
  profile,
  analyses,
  recentAnalyses,
  badges,
  stats,
}: DashboardContentProps) {
  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Bom dia' : now.getHours() < 18 ? 'Boa tarde' : 'Boa noite'
  const formattedDate = format(now, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })

  // Prepare chart data
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const activityData = weekDays.map((day, index) => {
    const count = recentAnalyses.filter(a => {
      const date = new Date(a.created_at)
      return date.getDay() === index
    }).length
    return { day, count }
  })

  const trustScoreData = analyses.slice(0, 5).map((a, i) => ({
    name: `#${analyses.length - i}`,
    score: a.trust_score || 0,
  })).reverse()

  const riskDistribution = [
    { name: 'Seguro', value: stats.safeContent, color: 'var(--ds-safe)' },
    { name: 'Atenção', value: analyses.filter(a => a.risk_level === 'attention').length, color: 'var(--ds-attention)' },
    { name: 'Perigoso', value: stats.threatsDetected, color: 'var(--ds-danger)' },
  ]

  const contentTypeData = [
    { type: 'Texto', count: analyses.filter(a => a.content_type === 'text').length },
    { type: 'Links', count: analyses.filter(a => a.content_type === 'url').length },
    { type: 'Imagem', count: analyses.filter(a => a.content_type === 'image').length },
  ]

  // Daily challenges
  const dailyChallenges = [
    { id: 1, text: 'Faça 1 análise hoje', icon: Search, xp: 10, completed: stats.totalAnalyses > 0 },
    { id: 2, text: 'Faça 3 análises hoje', icon: Zap, xp: 25, completed: stats.totalAnalyses >= 3 },
    { id: 3, text: 'Detecte 1 conteúdo perigoso', icon: AlertTriangle, xp: 30, completed: stats.threatsDetected > 0 },
    { id: 4, text: 'Verifique 1 URL', icon: Link2, xp: 15, completed: analyses.some(a => a.content_type === 'url') },
  ]

  const completedChallenges = dailyChallenges.filter(c => c.completed).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">
              {greeting}, {profile?.display_name || 'Usuário'}
            </h1>
            <span className="rounded-full bg-ds-safe/20 px-2 py-0.5 text-xs font-medium text-ds-safe">
              <Zap className="mr-1 inline h-3 w-3" />
              Sistema Ativo
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            <Shield className="mr-1 inline h-4 w-4" />
            Central de Inteligência DeepShield · <span className="text-ds-blue">{format(now, 'HH:mm:ss')}</span> · {formattedDate}
          </p>
        </div>
        <Button asChild className="bg-ds-blue text-white hover:bg-ds-blue/90">
          <Link href="/app/analyze">
            <Plus className="mr-2 h-4 w-4" />
            Nova Análise
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-blue/20">
                <Search className="h-5 w-5 text-ds-blue" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalAnalyses}</p>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Análises Realizadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-safe/20">
                <TrendingUp className="h-5 w-5 text-ds-safe" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.avgTrustScore}</p>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Trust Score Médio</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-danger/20">
                <AlertTriangle className="h-5 w-5 text-ds-danger" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.threatsDetected}</p>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Ameaças Detectadas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-safe/20">
                <Shield className="h-5 w-5 text-ds-safe" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.safeContent}</p>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Conteúdo Seguro</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Alert Card */}
        <Card className="border-ds-danger/30 bg-ds-danger/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ds-danger">
                <AlertTriangle className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-ds-danger">Alerta Ativo</h3>
                <p className="text-sm text-muted-foreground">
                  Nenhum alerta carregado
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Acesse o Pulse e clique em &quot;Atualizar com IA&quot; para monitorar ameaças em tempo real.
                </p>
                <Link href="/app/pulse" className="mt-2 inline-flex items-center text-sm text-ds-blue hover:underline">
                  Ir ao Pulse <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Em Alta */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Radio className="h-4 w-4 text-ds-blue" />
                Em Alta Agora
              </CardTitle>
              <Link href="/app/pulse" className="text-sm text-ds-blue hover:underline">
                Pulse <ChevronRight className="inline h-4 w-4" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Zap className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                Nenhuma ameaça em alta. Atualize o Pulse para monitorar em tempo real.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Activity Chart */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Atividade de Análise</CardTitle>
            <p className="text-xs text-muted-foreground">Análises nos últimos 7 dias</p>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                  <YAxis hide />
                  <Bar dataKey="count" fill="var(--ds-blue)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Trust Score Evolution */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-ds-safe" />
              Evolução do Trust Score
            </CardTitle>
            <p className="text-xs text-muted-foreground">Últimas 5 análises</p>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trustScoreData}>
                  <defs>
                    <linearGradient id="trustGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--ds-safe)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--ds-safe)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
                  <YAxis hide domain={[0, 100]} />
                  <Area type="monotone" dataKey="score" stroke="var(--ds-safe)" fill="url(#trustGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Distribution Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Risk Distribution */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Distribuição de Risco</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <div className="h-32 w-32">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={2}
                    >
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {riskDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-muted-foreground">{item.name}</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Type Distribution */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Por Tipo de Conteúdo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {contentTypeData.map((item) => (
                <div key={item.type} className="flex items-center gap-3">
                  <span className="w-16 text-sm text-muted-foreground">{item.type}</span>
                  <div className="flex-1">
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-ds-blue"
                        style={{ width: `${stats.totalAnalyses ? (item.count / stats.totalAnalyses) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Intel & Challenges Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Intel de Ameaças */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-ds-danger" />
                Intel de Ameaças — Pulse
              </CardTitle>
              <Link href="/app/pulse" className="text-sm text-ds-blue hover:underline">
                Ver radar completo <ChevronRight className="inline h-4 w-4" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Radio className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-medium">Radar sem dados</p>
              <p className="text-sm text-muted-foreground">
                Acesse o Pulse e clique em &quot;Atualizar com IA&quot; para ativar o monitoramento de ameaças em tempo real.
              </p>
              <Link href="/app/pulse" className="mt-3 text-sm text-ds-blue hover:underline">
                Ativar Pulse <ChevronRight className="inline h-4 w-4" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Daily Challenges */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="h-4 w-4 text-ds-attention" />
                Desafios Diários
                <span className="text-sm font-normal text-muted-foreground">
                  {completedChallenges}/4 concluídos
                </span>
              </CardTitle>
              <span className="text-sm font-medium text-ds-attention">
                +0 XP
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dailyChallenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className={`flex items-center gap-3 rounded-lg p-2 ${
                    challenge.completed ? 'bg-ds-safe/10' : ''
                  }`}
                >
                  <challenge.icon className={`h-5 w-5 ${challenge.completed ? 'text-ds-safe' : 'text-muted-foreground'}`} />
                  <span className={`flex-1 text-sm ${challenge.completed ? 'text-ds-safe line-through' : ''}`}>
                    {challenge.text}
                  </span>
                  <span className={`text-sm ${challenge.completed ? 'text-ds-safe' : 'text-muted-foreground'}`}>
                    +{challenge.xp}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Acesso Rápido</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/app/analyze">
            <Card className="border-border bg-card transition-colors hover:border-ds-blue/50 hover:bg-card/80">
              <CardContent className="p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-blue/20">
                  <Search className="h-5 w-5 text-ds-blue" />
                </div>
                <h3 className="mt-3 font-semibold">Analisar Conteúdo</h3>
                <p className="text-xs text-muted-foreground">IA investigativa em texto, link, imagem, vídeo ou PDF</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/app/chat">
            <Card className="border-border bg-card transition-colors hover:border-ds-blue/50 hover:bg-card/80">
              <CardContent className="p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/20">
                  <MessageSquare className="h-5 w-5 text-purple-500" />
                </div>
                <h3 className="mt-3 font-semibold">Chat com IA</h3>
                <p className="text-xs text-muted-foreground">Consulte a IA sobre ameaças, golpes e segurança digital</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/app/pulse">
            <Card className="border-border bg-card transition-colors hover:border-ds-blue/50 hover:bg-card/80">
              <CardContent className="p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-danger/20">
                  <Radio className="h-5 w-5 text-ds-danger" />
                </div>
                <h3 className="mt-3 font-semibold">Pulse — Radar ao Vivo</h3>
                <p className="text-xs text-muted-foreground">Investigações em tempo real de ameaças digitais verificadas</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/app/learn">
            <Card className="border-border bg-card transition-colors hover:border-ds-blue/50 hover:bg-card/80">
              <CardContent className="p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ds-attention/20">
                  <BookOpen className="h-5 w-5 text-ds-attention" />
                </div>
                <h3 className="mt-3 font-semibold">Centro de Aprendizado</h3>
                <p className="text-xs text-muted-foreground">Cursos sobre engenharia social, phishing e deepfakes</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Recent Analyses */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-ds-blue" />
              Análises Recentes
            </CardTitle>
            <Link href="/app/history" className="text-sm text-ds-blue hover:underline">
              Ver histórico <ChevronRight className="inline h-4 w-4" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {analyses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Search className="h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-medium">Nenhuma análise ainda</p>
              <p className="text-sm text-muted-foreground">
                Comece analisando um conteúdo para ver seus resultados aqui.
              </p>
              <Button asChild className="mt-4 bg-ds-blue text-white hover:bg-ds-blue/90">
                <Link href="/app/analyze">Fazer primeira análise</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {analyses.slice(0, 5).map((analysis) => (
                <div key={analysis.id} className="flex items-center gap-4 rounded-lg border border-border p-3">
                  <TrustScoreBadge score={analysis.trust_score || 0} size="sm" showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">
                      {analysis.result_summary || analysis.content.slice(0, 50) + '...'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <RiskBadge level={analysis.risk_level} size="sm" />
                      <span className="uppercase">{analysis.content_type}</span>
                      <span>·</span>
                      <span>{format(new Date(analysis.created_at), 'dd MMM yyyy HH:mm', { locale: ptBR })}</span>
                    </div>
                  </div>
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
