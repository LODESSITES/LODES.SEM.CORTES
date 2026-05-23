'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Mail, Lock, Eye, EyeOff, Loader2, Sparkles, UserCircle, ArrowRight, CheckCircle } from 'lucide-react'

type LoginMode = 'select' | 'email-with-code' | 'email-no-code' | 'guest'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loginMode, setLoginMode] = useState<LoginMode>('select')

  const supabase = createClient()

  // Login como visitante - salva no cookie e localStorage
  const handleGuestLogin = () => {
    const guestUser = {
      id: 'guest-' + Date.now(),
      email: 'visitante@guest.local',
      name: 'Visitante',
      isGuest: true,
    }
    // Salvar no localStorage para o client-side
    localStorage.setItem('guestUser', JSON.stringify(guestUser))
    // Salvar no cookie para o middleware
    document.cookie = `guestUser=${encodeURIComponent(JSON.stringify(guestUser))}; path=/; max-age=${60 * 60 * 24 * 365}` // 1 ano
    window.location.href = '/'
  }

  // Cadastro/Login COM verificacao por email (codigo)
  const handleEmailWithCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      if (isSignUp) {
        // Cadastro com verificacao por email
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              nickname: nickname || email.split('@')[0],
            },
          },
        })

        if (error) throw error

        if (data.user && !data.session) {
          setMessage('Conta criada! Verifique seu email para confirmar o cadastro. Cheque a caixa de spam!')
        } else if (data.session) {
          window.location.href = '/'
        }
      } else {
        // Login normal
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        if (data.session) {
          window.location.href = '/'
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      if (errorMessage.includes('Invalid login credentials')) {
        setError('Email ou senha incorretos.')
      } else if (errorMessage.includes('Email not confirmed')) {
        setError('Email ainda nao confirmado. Verifique sua caixa de entrada.')
      } else if (errorMessage.includes('User already registered')) {
        setError('Este email ja esta cadastrado. Faca login.')
      } else {
        setError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Cadastro/Login SEM verificacao (entra direto)
  const handleEmailNoCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setMessage('')

    try {
      if (isSignUp) {
        // Cadastro sem verificacao - tenta criar e logar direto
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              nickname: nickname || email.split('@')[0],
              email_confirm: true,
            },
          },
        })

        if (error) throw error

        // Tenta logar imediatamente apos criar
        if (data.user) {
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (loginError) {
            // Se nao conseguiu logar, mostra mensagem
            setMessage('Conta criada! Voce pode fazer login agora.')
            setIsSignUp(false)
          } else if (loginData.session) {
            window.location.href = '/'
          }
        }
      } else {
        // Login normal
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        if (data.session) {
          window.location.href = '/'
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      if (errorMessage.includes('Invalid login credentials')) {
        setError('Email ou senha incorretos.')
      } else if (errorMessage.includes('User already registered')) {
        setError('Este email ja esta cadastrado. Faca login.')
      } else {
        setError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Tela de selecao de modo
  if (loginMode === 'select') {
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
          <div className="bg-black/80 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-8 shadow-2xl">
            {/* Logo */}
            <div className="text-center mb-8">
              <img 
                src="/site-logo.jpg" 
                alt="LODES Logo" 
                className="w-20 h-20 rounded-full object-cover border-2 border-yellow-400 mx-auto mb-4"
              />
              <h1 className="text-2xl font-bold">
                <span className="text-yellow-400">LODES</span>
                <span className="text-white/60"> . </span>
                <span className="text-white">SITES</span>
                <span className="text-white/60"> . </span>
                <span className="text-yellow-400">CORTES</span>
              </h1>
              <p className="text-white/60 mt-2">Como voce quer entrar?</p>
            </div>

            <div className="space-y-4">
              {/* Opcao 1: Gmail com codigo */}
              <button
                onClick={() => setLoginMode('email-with-code')}
                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-yellow-400/50 rounded-xl p-4 text-left transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-yellow-400/20 rounded-full flex items-center justify-center group-hover:bg-yellow-400/30">
                    <Mail className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold">Gmail com Verificacao</h3>
                    <p className="text-white/60 text-sm">Recebe codigo no email para confirmar</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>

              {/* Opcao 2: Gmail sem codigo */}
              <button
                onClick={() => setLoginMode('email-no-code')}
                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-yellow-400/50 rounded-xl p-4 text-left transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center group-hover:bg-green-400/30">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold">Gmail Rapido</h3>
                    <p className="text-white/60 text-sm">Entra direto sem verificacao</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>

              {/* Opcao 3: Visitante */}
              <button
                onClick={handleGuestLogin}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 rounded-xl p-4 text-left transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20">
                    <UserCircle className="w-6 h-6 text-white/60" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white/80 font-semibold">Entrar como Visitante</h3>
                    <p className="text-white/40 text-sm">Pode ver o site, mas nao videos ou mensagens</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Formulario de email (com ou sem codigo)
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
        <div className="bg-black/80 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-6">
            <img 
              src="/site-logo.jpg" 
              alt="LODES Logo" 
              className="w-16 h-16 rounded-full object-cover border-2 border-yellow-400 mx-auto mb-4"
            />
            <h1 className="text-2xl font-bold">
              <span className="text-yellow-400">LODES</span>
              <span className="text-white/60"> . </span>
              <span className="text-white">SITES</span>
              <span className="text-white/60"> . </span>
              <span className="text-yellow-400">CORTES</span>
            </h1>
            <p className="text-white/60 mt-2">
              {loginMode === 'email-with-code' ? 'Login com Verificacao' : 'Login Rapido'}
            </p>
          </div>

          {/* Badge do modo */}
          <div className={`flex items-center justify-center gap-2 mb-6 px-3 py-2 rounded-lg ${
            loginMode === 'email-with-code' 
              ? 'bg-yellow-400/20 text-yellow-400' 
              : 'bg-green-400/20 text-green-400'
          }`}>
            {loginMode === 'email-with-code' ? (
              <>
                <Mail className="w-4 h-4" />
                <span className="text-sm font-medium">Codigo por email</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Sem verificacao</span>
              </>
            )}
          </div>

          <form 
            onSubmit={loginMode === 'email-with-code' ? handleEmailWithCode : handleEmailNoCode} 
            className="space-y-4"
          >
            {/* Apelido - so aparece no cadastro */}
            {isSignUp && (
              <div>
                <label className="block text-white/80 text-sm mb-2">Apelido (como voce quer ser chamado)</label>
                <div className="relative">
                  <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-400" />
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Seu apelido"
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-3 pl-11 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-yellow-400 transition-colors"
                  />
                </div>
                <p className="text-white/40 text-xs mt-1">Opcional - se nao preencher, usaremos parte do email</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg py-3 pl-11 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-yellow-400 transition-colors"
                />
              </div>
            </div>

            {/* Senha */}
            <div>
              <label className="block text-white/80 text-sm mb-2">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-yellow-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimo 6 caracteres"
                  required
                  minLength={6}
                  className="w-full bg-white/10 border border-white/20 rounded-lg py-3 pl-11 pr-11 text-white placeholder-white/40 focus:outline-none focus:border-yellow-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 text-green-300 text-sm">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                isSignUp ? 'Criar Conta' : 'Entrar'
              )}
            </button>

            <div className="flex flex-col gap-3 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp)
                  setError('')
                  setMessage('')
                }}
                className="text-yellow-400 hover:text-yellow-300 text-sm"
              >
                {isSignUp ? 'Ja tem conta? Entre' : 'Nao tem conta? Cadastre-se'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoginMode('select')
                  setError('')
                  setMessage('')
                }}
                className="text-white/60 hover:text-white text-sm"
              >
                Voltar para opcoes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
