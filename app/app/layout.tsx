import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppSidebar } from '@/components/app-sidebar'
import { TrustIndicator } from '@/components/trust-indicator'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        user={{
          display_name: profile?.display_name || null,
          email: user.email || '',
        }}
      />
      <main className="flex-1 pl-56">
        <div className="container mx-auto p-6">
          {children}
        </div>
      </main>
      <TrustIndicator />
    </div>
  )
}
