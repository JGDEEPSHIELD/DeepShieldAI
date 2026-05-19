import Link from 'next/link'
import { Shield, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ds-danger">
            <AlertTriangle className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Erro de autenticação</h1>
            <p className="mt-2 text-muted-foreground">
              Não foi possível completar a autenticação. O link pode ter expirado ou ser inválido.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button asChild className="w-full bg-ds-blue text-white hover:bg-ds-blue/90">
            <Link href="/auth/login">Voltar para o login</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/auth/sign-up">Criar nova conta</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
