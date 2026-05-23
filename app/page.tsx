"use client"

import { useState, useRef, useEffect } from "react"
import { Play, ChevronLeft, ChevronRight, Search, Bell, User, LogOut, Clock, MessageCircle, Lightbulb, Users, AlertTriangle, Gamepad2, Send, X, Trash2, Lock, Edit3, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface VideoItem {
  id: number
  title: string
  description: string
  videoUrl: string
  category: string
  isNew?: boolean
  isComingSoon?: boolean
}

interface UserData {
  id: string
  email: string
  name: string
  isGuest?: boolean
}

interface Comment {
  id: string
  video_id: string
  user_id: string
  user_email: string
  user_nickname?: string
  content: string
  created_at: string
}

interface Suggestion {
  id: string
  user_id: string
  user_email: string
  user_nickname?: string
  title: string
  description: string
  status: string
  created_at: string
}

interface CommunityPost {
  id: string
  user_id: string
  user_email: string
  user_nickname?: string
  content: string
  media_url: string | null
  media_type: string | null
  created_at: string
}

interface ErrorReport {
  id: string
  user_id: string
  user_email: string
  user_nickname?: string
  title: string
  description: string
  page_url: string | null
  status: string
  created_at: string
}

const videosList: VideoItem[] = [
  {
    id: 1,
    title: "VENDO missao yozakura ep 1",
    description: "Assista o primeiro episodio de Missao Yozakura",
    videoUrl: "https://docs.google.com/videos/d/1Jldf2XfaVMjmTalMXC5gORqpXCZpVaMkE6-RoPCkc6w/play",
    category: "Missao Yozakura",
  },
  {
    id: 2,
    title: "VENDO missao yozakura ep 2",
    description: "Assista o segundo episodio de Missao Yozakura",
    videoUrl: "https://docs.google.com/videos/d/1HU3bKwcLs5FfbW5eEkAi216wi8U5F1-m22Qvm7RHt8g/play",
    category: "Missao Yozakura",
  },
  {
    id: 3,
    title: "VENDO missao yozakura ep 3",
    description: "Assista o terceiro episodio de Missao Yozakura",
    videoUrl: "https://docs.google.com/videos/d/1HPT_-sxS7glQKOk_UPX0u00mCDOncq4lSAC-Lf2FNkE/play",
    category: "Missao Yozakura",
  },
  {
    id: 4,
    title: "VENDO GUMBALL NOVO E BOM?",
    description: "Sera que o novo Gumball e bom? Descubra agora!",
    videoUrl: "https://docs.google.com/videos/d/1LgFB6nPFYAPWWH25X6FkSU5_cvM1N6euN5k2AbSSFyE/play",
    category: "NOVO GUMBALL",
    isNew: true,
  },
  {
    id: 5,
    title: "Missao Yozakura ep 4",
    description: "Em breve...",
    videoUrl: "",
    category: "Novidades",
    isComingSoon: true,
  },
  {
    id: 6,
    title: "Missao Yozakura ep 5",
    description: "Em breve...",
    videoUrl: "",
    category: "Novidades",
    isComingSoon: true,
  },
]

const categories = [
  { name: "Series - Missao Yozakura", filter: (v: VideoItem) => v.category === "Missao Yozakura" },
  { name: "NOVO GUMBALL", filter: (v: VideoItem) => v.category === "NOVO GUMBALL" },
  { name: "Novidades - Em Breve", filter: (v: VideoItem) => v.category === "Novidades" },
]

type TabType = "videos" | "suggestions" | "community" | "errors" | "games"

// Componente de aviso para visitantes
function GuestWarning({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-xl p-6 max-w-md text-center">
        <Lock className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-foreground mb-2">Acesso Restrito</h3>
        <p className="text-muted-foreground mb-6">{message}</p>
        <Button 
          onClick={() => window.location.href = '/auth/login'}
          className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold"
        >
          Criar Conta / Entrar
        </Button>
      </div>
    </div>
  )
}

function VideoRow({ title, videos, onPlayVideo, isGuest }: { title: string; videos: VideoItem[]; onPlayVideo: (video: VideoItem) => void; isGuest?: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(true)

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 400
      const newScrollLeft = scrollRef.current.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount)
      scrollRef.current.scrollTo({ left: newScrollLeft, behavior: "smooth" })
    }
  }

  const handleScroll = () => {
    if (scrollRef.current) {
      setShowLeftArrow(scrollRef.current.scrollLeft > 0)
      setShowRightArrow(
        scrollRef.current.scrollLeft < scrollRef.current.scrollWidth - scrollRef.current.clientWidth - 10
      )
    }
  }

  if (videos.length === 0) return null

  return (
    <div className="mb-8 group/row">
      <h2 className="text-xl font-semibold text-foreground mb-4 px-4 md:px-12">{title}</h2>
      <div className="relative">
        {showLeftArrow && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-r from-black/80 to-transparent flex items-center justify-start pl-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <ChevronLeft className="w-8 h-8 text-foreground" />
          </button>
        )}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto scrollbar-hide px-4 md:px-12 pb-4 gap-3"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} onPlay={() => onPlayVideo(video)} isGuest={isGuest} />
          ))}
        </div>
        {showRightArrow && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-l from-black/80 to-transparent flex items-center justify-end pr-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
          >
            <ChevronRight className="w-8 h-8 text-foreground" />
          </button>
        )}
      </div>
    </div>
  )
}

function VideoCard({ video, onPlay, isGuest }: { video: VideoItem; onPlay: () => void; isGuest?: boolean }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="flex-shrink-0 w-[280px] md:w-[320px] cursor-pointer group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => !video.isComingSoon && onPlay()}
    >
      <div className={`relative rounded-lg overflow-hidden bg-card border border-border/50 transition-all duration-300 hover:scale-105 hover:z-10 hover:shadow-2xl hover:shadow-primary/30 ${video.isComingSoon ? 'opacity-70' : ''}`}>
        <div className="relative aspect-video bg-black">
          {video.isComingSoon ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black">
              <Clock className="w-12 h-12 text-primary mb-2" />
              <span className="text-primary font-bold text-lg">EM BREVE</span>
            </div>
          ) : (
            <>
              {/* Thumbnail estatica para visitantes */}
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                <Play className="w-16 h-16 text-white/30" />
              </div>
              {isGuest && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <Lock className="w-8 h-8 text-yellow-400" />
                </div>
              )}
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
          
          {video.isNew && (
            <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">
              NOVO
            </span>
          )}

          {!video.isComingSoon && !isGuest && (
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                isHovered ? "opacity-100" : "opacity-0"
              }`}
            >
              <button className="w-14 h-14 rounded-full bg-primary flex items-center justify-center hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-primary-foreground fill-current ml-1" />
              </button>
            </div>
          )}
        </div>
        
        <div className="p-3 bg-card">
          <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-1">{video.title}</h3>
          <p className="text-muted-foreground text-xs line-clamp-2">{video.description}</p>
          <span className="inline-block mt-2 text-xs text-primary font-medium">{video.category}</span>
        </div>
      </div>
    </div>
  )
}

function Header({ user, onLogout, activeTab, setActiveTab }: { user: UserData; onLogout: () => void; activeTab: TabType; setActiveTab: (tab: TabType) => void }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [newNickname, setNewNickname] = useState(user.name)
  const supabase = createClient()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleSaveNickname = async () => {
    if (!newNickname.trim() || user.isGuest) return
    
    const { error } = await supabase.auth.updateUser({
      data: { nickname: newNickname.trim() }
    })
    
    if (!error) {
      // Atualiza localmente
      user.name = newNickname.trim()
      setIsEditingNickname(false)
    }
  }

  const tabs = [
    { id: "videos" as TabType, label: "Videos", icon: Play },
    { id: "suggestions" as TabType, label: "Sugestoes", icon: Lightbulb, requiresAuth: true },
    { id: "community" as TabType, label: "Comunidade", icon: Users, requiresAuth: true },
    { id: "errors" as TabType, label: "Erros", icon: AlertTriangle, requiresAuth: true },
    { id: "games" as TabType, label: "LODES GAMES", icon: Gamepad2 },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-black/95 backdrop-blur-sm" : "bg-gradient-to-b from-black via-black/50 to-transparent"
      }`}
    >
      <div className="flex items-center justify-between px-4 md:px-12 py-4">
        <div className="flex items-center gap-4">
          <img 
            src="/site-logo.jpg" 
            alt="LODES Logo" 
            className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border-2 border-primary"
          />
          <h1 className="text-lg md:text-2xl font-bold tracking-wider">
            <span className="text-primary">LODES</span>
            <span className="text-muted-foreground mx-1 md:mx-2">.</span>
            <span className="text-foreground">SITES</span>
            <span className="text-muted-foreground mx-1 md:mx-2">.</span>
            <span className="text-primary">CORTES</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {user.isGuest && (
            <Button
              onClick={() => window.location.href = '/auth/login'}
              size="sm"
              className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold"
            >
              Criar Conta
            </Button>
          )}
          <button className="text-foreground hover:text-primary transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button className="text-foreground hover:text-primary transition-colors hidden md:block">
            <Bell className="w-5 h-5" />
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`w-8 h-8 rounded flex items-center justify-center ${user.isGuest ? 'bg-gray-600' : 'bg-primary'}`}
            >
              <User className="w-5 h-5 text-primary-foreground" />
            </button>
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border rounded-lg shadow-xl py-2">
                <div className="px-4 py-2 border-b border-border">
                  {isEditingNickname && !user.isGuest ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newNickname}
                        onChange={(e) => setNewNickname(e.target.value)}
                        className="flex-1 bg-muted border border-border rounded px-2 py-1 text-sm text-foreground"
                        autoFocus
                      />
                      <button onClick={handleSaveNickname} className="text-green-500 hover:text-green-400">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setIsEditingNickname(false)} className="text-red-500 hover:text-red-400">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-foreground font-medium text-sm flex items-center gap-2">
                          {user.name}
                          {user.isGuest && <span className="text-xs bg-gray-600 px-1 rounded">Visitante</span>}
                        </p>
                        <p className="text-muted-foreground text-xs truncate">{user.email}</p>
                      </div>
                      {!user.isGuest && (
                        <button 
                          onClick={() => setIsEditingNickname(true)}
                          className="text-muted-foreground hover:text-primary"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <button 
                  onClick={onLogout}
                  className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-muted flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  {user.isGuest ? 'Sair / Criar Conta' : 'Sair'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <nav className="flex items-center gap-1 px-4 md:px-12 pb-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            } ${tab.requiresAuth && user.isGuest ? 'opacity-50' : ''}`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.requiresAuth && user.isGuest && <Lock className="w-3 h-3" />}
          </button>
        ))}
      </nav>
    </header>
  )
}

function HeroSection({ onPlayVideo, isGuest }: { onPlayVideo: (video: VideoItem) => void; isGuest?: boolean }) {
  const featuredVideo = videosList[0]

  return (
    <div className="relative h-[60vh] md:h-[70vh] mb-8">
      <div className="absolute inset-0">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/baixados%20%288%29-0EQiTESfQiZBxlxYJm7TaXBPLYzKKh.jpg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
      </div>

      <div className="relative h-full flex items-center px-4 md:px-12 pt-32">
        <div className="max-w-2xl">
          <span className="inline-block bg-primary text-primary-foreground text-sm font-bold px-3 py-1 rounded mb-4">
            EM DESTAQUE
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Missao Yozakura
          </h2>
          <p className="text-base md:text-lg text-muted-foreground mb-6 max-w-lg">
            Assista todos os episodios de Missao Yozakura. Acompanhe essa serie incrivel!
          </p>
          {isGuest ? (
            <Button 
              size="lg" 
              className="bg-gray-600 text-white font-semibold"
              onClick={() => window.location.href = '/auth/login'}
            >
              <Lock className="w-5 h-5 mr-2" />
              Criar Conta para Assistir
            </Button>
          ) : (
            <Button 
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              onClick={() => onPlayVideo(featuredVideo)}
            >
              <Play className="w-5 h-5 mr-2 fill-current" />
              Assistir Ep 1
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function VideoPlayer({ video, onClose, user }: { video: VideoItem; onClose: () => void; user: UserData }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadComments()
  }, [video.id])

  const loadComments = async () => {
    const { data } = await supabase
      .from("video_comments")
      .select("*")
      .eq("video_id", String(video.id))
      .order("created_at", { ascending: false })
    
    if (data) setComments(data)
  }

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return
    setIsLoading(true)

    const { error } = await supabase.from("video_comments").insert({
      video_id: String(video.id),
      user_id: user.id,
      user_email: user.email,
      user_nickname: user.name,
      content: newComment.trim(),
    })

    if (!error) {
      setNewComment("")
      loadComments()
    }
    setIsLoading(false)
  }

  const handleDeleteComment = async (commentId: string) => {
    await supabase.from("video_comments").delete().eq("id", commentId)
    loadComments()
  }

  const getDisplayName = (comment: Comment) => {
    return comment.user_nickname || comment.user_email.split("@")[0]
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      <div className="flex items-center justify-between p-4 bg-black/80 border-b border-border">
        <h2 className="text-foreground font-semibold truncate">{video.title}</h2>
        <Button variant="ghost" onClick={onClose} className="text-foreground hover:text-primary">
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 flex items-center justify-center bg-black p-4">
          <iframe
            src={video.videoUrl}
            className="w-full h-full max-h-[60vh] lg:max-h-full rounded-lg"
            allow="autoplay; fullscreen"
            allowFullScreen
            title={video.title}
          />
        </div>
        
        <div className="w-full lg:w-96 bg-card border-l border-border flex flex-col max-h-[40vh] lg:max-h-full">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              Comentarios ({comments.length})
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {comments.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">Nenhum comentario ainda. Seja o primeiro!</p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="bg-muted/50 rounded-lg p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-xs text-primary font-medium">{getDisplayName(comment)}</p>
                      <p className="text-sm text-foreground mt-1">{comment.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(comment.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    {comment.user_id === user.id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmitComment()}
                placeholder="Escreva um comentario..."
                className="flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button onClick={handleSubmitComment} disabled={isLoading} size="sm" className="bg-primary">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SuggestionsTab({ user }: { user: UserData }) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadSuggestions()
  }, [])

  const loadSuggestions = async () => {
    const { data } = await supabase
      .from("suggestions")
      .select("*")
      .order("created_at", { ascending: false })
    
    if (data) setSuggestions(data)
  }

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return
    setIsLoading(true)

    const { error } = await supabase.from("suggestions").insert({
      user_id: user.id,
      user_email: user.email,
      user_nickname: user.name,
      title: title.trim(),
      description: description.trim(),
    })

    if (!error) {
      setTitle("")
      setDescription("")
      loadSuggestions()
    }
    setIsLoading(false)
  }

  const handleDelete = async (id: string) => {
    await supabase.from("suggestions").delete().eq("id", id)
    loadSuggestions()
  }

  const getDisplayName = (suggestion: Suggestion) => {
    return suggestion.user_nickname || suggestion.user_email.split("@")[0]
  }

  return (
    <div className="px-4 md:px-12 py-8 pt-40">
      <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
        <Lightbulb className="w-8 h-8 text-primary" />
        Sugestoes para os Videos
      </h2>
      
      <div className="bg-card border border-border rounded-xl p-6 mb-8 max-w-2xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Envie sua sugestao</h3>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titulo da sugestao"
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-3"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva sua sugestao em detalhes..."
          rows={4}
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-3"
        />
        <Button onClick={handleSubmit} disabled={isLoading} className="bg-primary">
          <Send className="w-4 h-4 mr-2" />
          Enviar Sugestao
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between gap-2 mb-3">
              <h4 className="font-semibold text-foreground">{suggestion.title}</h4>
              {suggestion.user_id === user.id && (
                <button onClick={() => handleDelete(suggestion.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-primary">{getDisplayName(suggestion)}</span>
              <span className={`px-2 py-1 rounded ${suggestion.status === "pendente" ? "bg-yellow-500/20 text-yellow-500" : "bg-green-500/20 text-green-500"}`}>
                {suggestion.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CommunityTab({ user }: { user: UserData }) {
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [content, setContent] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
    
    if (data) setPosts(data)
  }

  const handleSubmit = async () => {
    if (!content.trim()) return
    setIsLoading(true)

    const { error } = await supabase.from("community_posts").insert({
      user_id: user.id,
      user_email: user.email,
      user_nickname: user.name,
      content: content.trim(),
    })

    if (!error) {
      setContent("")
      loadPosts()
    }
    setIsLoading(false)
  }

  const handleDelete = async (id: string) => {
    await supabase.from("community_posts").delete().eq("id", id)
    loadPosts()
  }

  const getDisplayName = (post: CommunityPost) => {
    return post.user_nickname || post.user_email.split("@")[0]
  }

  return (
    <div className="px-4 md:px-12 py-8 pt-40">
      <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
        <Users className="w-8 h-8 text-primary" />
        Comunidade
      </h2>
      
      <div className="bg-card border border-border rounded-xl p-6 mb-8 max-w-2xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Poste na comunidade</h3>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="O que voce quer compartilhar?"
          rows={3}
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-3"
        />
        <div className="flex items-center gap-3">
          <Button onClick={handleSubmit} disabled={isLoading} className="bg-primary">
            <Send className="w-4 h-4 mr-2" />
            Publicar
          </Button>
        </div>
      </div>
      
      <div className="space-y-4 max-w-2xl">
        {posts.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">Nenhuma publicacao ainda. Seja o primeiro!</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                    <User className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{getDisplayName(post)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
                {post.user_id === user.id && (
                  <button onClick={() => handleDelete(post.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-foreground">{post.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function ErrorsTab({ user }: { user: UserData }) {
  const [errors, setErrors] = useState<ErrorReport[]>([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [pageUrl, setPageUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadErrors()
  }, [])

  const loadErrors = async () => {
    const { data } = await supabase
      .from("error_reports")
      .select("*")
      .order("created_at", { ascending: false })
    
    if (data) setErrors(data)
  }

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) return
    setIsLoading(true)

    const { error } = await supabase.from("error_reports").insert({
      user_id: user.id,
      user_email: user.email,
      user_nickname: user.name,
      title: title.trim(),
      description: description.trim(),
      page_url: pageUrl.trim() || null,
    })

    if (!error) {
      setTitle("")
      setDescription("")
      setPageUrl("")
      loadErrors()
    }
    setIsLoading(false)
  }

  const handleDelete = async (id: string) => {
    await supabase.from("error_reports").delete().eq("id", id)
    loadErrors()
  }

  const getDisplayName = (error: ErrorReport) => {
    return error.user_nickname || error.user_email.split("@")[0]
  }

  return (
    <div className="px-4 md:px-12 py-8 pt-40">
      <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
        <AlertTriangle className="w-8 h-8 text-primary" />
        Reportar Erros
      </h2>
      
      <div className="bg-card border border-border rounded-xl p-6 mb-8 max-w-2xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Encontrou um erro? Nos avise!</h3>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titulo do erro (ex: Video nao carrega)"
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-3"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva o erro em detalhes..."
          rows={4}
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-3"
        />
        <input
          type="text"
          value={pageUrl}
          onChange={(e) => setPageUrl(e.target.value)}
          placeholder="URL da pagina com erro (opcional)"
          className="w-full bg-muted border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary mb-3"
        />
        <Button onClick={handleSubmit} disabled={isLoading} className="bg-primary">
          <Send className="w-4 h-4 mr-2" />
          Reportar Erro
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        {errors.map((error) => (
          <div key={error.id} className="bg-card border border-border rounded-xl p-5 hover:border-destructive/50 transition-colors">
            <div className="flex items-start justify-between gap-2 mb-3">
              <h4 className="font-semibold text-foreground">{error.title}</h4>
              {error.user_id === user.id && (
                <button onClick={() => handleDelete(error.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">{error.description}</p>
            {error.page_url && (
              <p className="text-xs text-muted-foreground mb-2 truncate">URL: {error.page_url}</p>
            )}
            <div className="flex items-center justify-between text-xs">
              <span className="text-primary">{getDisplayName(error)}</span>
              <span className={`px-2 py-1 rounded ${error.status === "aberto" ? "bg-red-500/20 text-red-500" : "bg-green-500/20 text-green-500"}`}>
                {error.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GamesTab() {
  return (
    <div className="px-4 md:px-12 py-8 pt-40">
      <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
        <Gamepad2 className="w-8 h-8 text-primary" />
        LODES GAMES - Canal de Jogos
      </h2>
      
      <div className="bg-card border border-border rounded-xl p-6 mb-8">
        <p className="text-muted-foreground mb-4">
          Confira os videos do canal LODES GAMES no YouTube! Gameplays, reviews e muito mais.
        </p>
        <a
          href="https://www.youtube.com/@LODES_GAMES"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Play className="w-5 h-5" />
          Visitar Canal no YouTube
        </a>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="aspect-video">
            <iframe
              src="https://www.youtube.com/embed?listType=user_uploads&list=LODES_GAMES"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="LODES GAMES Videos"
            />
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-foreground">Ultimos Videos</h3>
            <p className="text-sm text-muted-foreground">Videos mais recentes do canal</p>
          </div>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <Gamepad2 className="w-16 h-16 text-primary mb-4" />
          <h3 className="font-semibold text-foreground mb-2">LODES GAMES</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Seu canal de jogos favorito! Gameplays, dicas e diversao.
          </p>
          <a
            href="https://www.youtube.com/@LODES_GAMES?sub_confirmation=1"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Inscreva-se
          </a>
        </div>
      </div>
    </div>
  )
}

function VideosTab({ onPlayVideo, isGuest }: { onPlayVideo: (video: VideoItem) => void; isGuest?: boolean }) {
  return (
    <>
      <HeroSection onPlayVideo={onPlayVideo} isGuest={isGuest} />
      <div className="relative z-10 -mt-20">
        {categories.map((category, index) => (
          <VideoRow
            key={index}
            title={category.name}
            videos={videosList.filter(category.filter)}
            onPlayVideo={onPlayVideo}
            isGuest={isGuest}
          />
        ))}
      </div>
    </>
  )
}

export default function StreamingPage() {
  const [user, setUser] = useState<UserData | null>(null)
  const [currentVideo, setCurrentVideo] = useState<VideoItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabType>("videos")
  const [showGuestWarning, setShowGuestWarning] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      // Primeiro verifica se e visitante
      const guestUser = localStorage.getItem('guestUser')
      if (guestUser) {
        setUser(JSON.parse(guestUser))
        setIsLoading(false)
        return
      }

      // Depois verifica usuario logado
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (authUser) {
        setUser({
          id: authUser.id,
          email: authUser.email || "",
          name: authUser.user_metadata?.nickname || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "Usuario"
        })
      } else {
        window.location.href = "/auth/login"
      }
      setIsLoading(false)
    }

    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        // Remove guest se logou
        localStorage.removeItem('guestUser')
        setUser({
          id: session.user.id,
          email: session.user.email || "",
          name: session.user.user_metadata?.nickname || session.user.user_metadata?.name || session.user.email?.split("@")[0] || "Usuario"
        })
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleLogout = async () => {
    // Remove guest user se existir
    localStorage.removeItem('guestUser')
    await supabase.auth.signOut()
    window.location.href = "/auth/login"
  }

  const handlePlayVideo = (video: VideoItem) => {
    if (user?.isGuest) {
      setShowGuestWarning("Visitantes nao podem assistir videos. Crie uma conta ou faca login para ter acesso completo!")
      return
    }
    if (video.videoUrl) {
      setCurrentVideo(video)
    }
  }

  const handleTabChange = (tab: TabType) => {
    if (user?.isGuest && (tab === "suggestions" || tab === "community" || tab === "errors")) {
      setShowGuestWarning("Visitantes nao podem acessar esta secao. Crie uma conta ou faca login para participar!")
      return
    }
    setActiveTab(tab)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary text-xl">Carregando...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-primary text-xl">Redirecionando para login...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <Header user={user} onLogout={handleLogout} activeTab={activeTab} setActiveTab={handleTabChange} />
      
      <main>
        {activeTab === "videos" && <VideosTab onPlayVideo={handlePlayVideo} isGuest={user.isGuest} />}
        {activeTab === "suggestions" && !user.isGuest && <SuggestionsTab user={user} />}
        {activeTab === "community" && !user.isGuest && <CommunityTab user={user} />}
        {activeTab === "errors" && !user.isGuest && <ErrorsTab user={user} />}
        {activeTab === "games" && <GamesTab />}
      </main>
      
      <footer className="py-8 px-4 md:px-12 border-t border-border mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <h2 className="text-lg font-bold tracking-wider">
            <span className="text-primary">LODES</span>
            <span className="text-muted-foreground mx-1">.</span>
            <span className="text-foreground">SITES</span>
            <span className="text-muted-foreground mx-1">.</span>
            <span className="text-primary">CORTES</span>
          </h2>
          <p className="text-muted-foreground text-sm">
            2024 Todos os direitos reservados
          </p>
        </div>
      </footer>

      {currentVideo && !user.isGuest && (
        <VideoPlayer video={currentVideo} onClose={() => setCurrentVideo(null)} user={user} />
      )}

      {showGuestWarning && (
        <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4" onClick={() => setShowGuestWarning(null)}>
          <div className="bg-card border border-border rounded-xl p-6 max-w-md text-center" onClick={(e) => e.stopPropagation()}>
            <Lock className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">Acesso Restrito</h3>
            <p className="text-muted-foreground mb-6">{showGuestWarning}</p>
            <div className="flex gap-3 justify-center">
              <Button 
                variant="outline"
                onClick={() => setShowGuestWarning(null)}
              >
                Fechar
              </Button>
              <Button 
                onClick={() => window.location.href = '/auth/login'}
                className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold"
              >
                Criar Conta / Entrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
