import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: 'url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/baixados%20%288%29-0EQiTESfQiZBxlxYJm7TaXBPLYzKKh.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/70" />
      
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-black/80 backdrop-blur-md border border-red-500/30 rounded-2xl p-8 shadow-2xl text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Erro de Autenticação</h1>
          <p className="text-white/70 mb-6">
            Ocorreu um erro durante a autenticação. Por favor, tente novamente.
          </p>
          <Link
            href="/auth/login"
            className="inline-block bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 px-6 rounded-lg transition-colors"
          >
            Voltar para Login
          </Link>
        </div>
      </div>
    </div>
  )
}
