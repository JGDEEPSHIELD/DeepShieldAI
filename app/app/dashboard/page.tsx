import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardContent } from './dashboard-content'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Get user stats
  const { data: analyses } = await supabase
    .from('analyses')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Get recent 7 days analyses for chart
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: recentAnalyses } = await supabase
    .from('analyses')
    .select('created_at, trust_score, risk_level')
    .eq('user_id', user.id)
    .gte('created_at', sevenDaysAgo.toISOString())

  // Get user badges
  const { data: badges } = await supabase
    .from('user_badges')
    .select('*')
    .eq('user_id', user.id)

  // Calculate stats
  const totalAnalyses = analyses?.length || 0
  const avgTrustScore = analyses?.length 
    ? Math.round(analyses.reduce((sum, a) => sum + (a.trust_score || 0), 0) / analyses.length)
    : 0
  const threatsDetected = analyses?.filter(a => a.risk_level === 'dangerous').length || 0
  const safeContent = analyses?.filter(a => a.risk_level === 'safe').length || 0

  return (
    <DashboardContent
      profile={profile}
      analyses={analyses || []}
      recentAnalyses={recentAnalyses || []}
      badges={badges || []}
      stats={{
        totalAnalyses,
        avgTrustScore,
        threatsDetected,
        safeContent,
      }}
    />
  )
}
