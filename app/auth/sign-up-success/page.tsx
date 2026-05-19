import Link from 'next/link'
import { Shield, Mail, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ds-safe">
            <CheckCircle2 className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Conta criada com sucesso!</h1>
            <p className="mt-2 text-muted-foreground">
              Enviamos um e-mail de confirmação para você.
            </p>
          </div>
        </div>

        {/* Instructions */}
        <div className="rounded-xl border border-border bg-card p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ds-blue/20">
              <Mail className="h-5 w-5 text-ds-blue" />
            </div>
            <div>
              <h3 className="font-semibold">Verifique seu e-mail</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Clique no link que enviamos para confirmar sua conta e começar a usar o DeepShield.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button asChild className="w-full bg-ds-blue text-white hover:bg-ds-blue/90">
            <Link href="/auth/login">Ir para o login</Link>
          </Button>
          <p className="text-xs text-muted-foreground">
            Não recebeu o e-mail? Verifique sua pasta de spam.
          </p>
        </div>
      </div>
    </div>
  )
}
