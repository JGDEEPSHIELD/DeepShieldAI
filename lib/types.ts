export type ContentType = 'text' | 'url' | 'image' | 'video' | 'pdf'
export type RiskLevel = 'safe' | 'attention' | 'dangerous'
export type MessageRole = 'user' | 'assistant'
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  xp_total: number
  level: number
  created_at: string
  updated_at: string
}

export interface Analysis {
  id: string
  user_id: string
  content_type: ContentType
  content: string
  trust_score: number | null
  risk_level: RiskLevel
  result_summary: string | null
  result_details: Record<string, unknown> | null
  is_favorite: boolean
  created_at: string
}

export interface ChatConversation {
  id: string
  user_id: string
  title: string | null
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  conversation_id: string
  role: MessageRole
  content: string
  created_at: string
}

export interface PulseThreat {
  id: string
  title: string
  description: string | null
  threat_type: string | null
  source_url: string | null
  verified: boolean
  created_at: string
}

export interface UserAlert {
  id: string
  user_id: string
  name: string
  keywords: string[]
  is_active: boolean
  created_at: string
}

export interface Course {
  id: string
  title: string
  description: string | null
  difficulty: DifficultyLevel
  modules_count: number
  xp_reward: number
  icon: string | null
  order_index: number
}

export interface UserCourseProgress {
  id: string
  user_id: string
  course_id: string
  progress_percent: number
  completed_at: string | null
}

export interface UserBadge {
  id: string
  user_id: string
  badge_type: string
  earned_at: string
}

// Badge definitions
export const BADGES = {
  iniciante: {
    type: 'iniciante',
    name: 'Iniciante',
    description: 'Fez sua primeira análise',
    icon: 'star',
  },
  investigador: {
    type: 'investigador',
    name: 'Investigador',
    description: 'Completou 10 análises',
    icon: 'search',
  },
  detector_fake_news: {
    type: 'detector_fake_news',
    name: 'Detector de Fake News',
    description: 'Detectou 5 conteúdos perigosos',
    icon: 'shield-alert',
  },
  cacador_golpes: {
    type: 'cacador_golpes',
    name: 'Caçador de Golpes',
    description: 'Identificou 10 golpes',
    icon: 'target',
  },
  guardiao_verdade: {
    type: 'guardiao_verdade',
    name: 'Guardião da Verdade',
    description: 'Completou 50 análises',
    icon: 'shield-check',
  },
  aprendiz_seguranca: {
    type: 'aprendiz_seguranca',
    name: 'Aprendiz de Segurança',
    description: 'Completou todos os cursos',
    icon: 'graduation-cap',
  },
} as const

// Level thresholds
export const LEVEL_THRESHOLDS = [
  { level: 1, name: 'Novato', xpRequired: 0 },
  { level: 2, name: 'Aprendiz', xpRequired: 100 },
  { level: 3, name: 'Vigilante', xpRequired: 300 },
  { level: 4, name: 'Investigador', xpRequired: 600 },
  { level: 5, name: 'Especialista', xpRequired: 1000 },
  { level: 6, name: 'Mestre', xpRequired: 1500 },
  { level: 7, name: 'Guardião', xpRequired: 2500 },
] as const

export function getLevelInfo(xp: number) {
  let currentLevel = LEVEL_THRESHOLDS[0]
  let nextLevel = LEVEL_THRESHOLDS[1]
  
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i].xpRequired) {
      currentLevel = LEVEL_THRESHOLDS[i]
      nextLevel = LEVEL_THRESHOLDS[i + 1] || LEVEL_THRESHOLDS[i]
      break
    }
  }
  
  const xpForCurrentLevel = xp - currentLevel.xpRequired
  const xpToNextLevel = nextLevel.xpRequired - currentLevel.xpRequired
  const progress = xpToNextLevel > 0 ? (xpForCurrentLevel / xpToNextLevel) * 100 : 100
  
  return {
    level: currentLevel.level,
    name: currentLevel.name,
    xpCurrent: xp,
    xpForNext: nextLevel.xpRequired,
    progress: Math.min(progress, 100),
  }
}
