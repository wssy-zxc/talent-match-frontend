// ==================== API 通用响应 ====================
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PaginatedData<T> {
  items: T[]
  pagination: {
    page: number
    page_size: number
    total: number
    total_pages: number
  }
}

// ==================== 用户 ====================
export type UserRole = 'personal' | 'enterprise' | 'admin'

export interface UserInfo {
  id: number
  email: string
  role: UserRole
  status: number
  created_at: string
}

export interface TokenData {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

// ==================== 档案 ====================
export interface PersonalProfile {
  id: number
  name: string
  phone: string | null
  avatar_url: string | null
  city: string | null
  intent_city: string | null
  intent_job: string | null
  years_of_exp: number | null
  education: string | null
  summary: string | null
}

export interface EnterpriseProfile {
  id: number
  company_name: string
  industry: string | null
  scale: string | null
  website: string | null
  logo_url: string | null
  description: string | null
  contact_name: string
  contact_phone: string | null
  city: string | null
}

// ==================== 文档 ====================
export type ParseStatus = 'pending' | 'processing' | 'success' | 'failed'

export interface Document {
  id: number
  file_name: string
  file_type: string
  file_size: number
  parse_status: ParseStatus
  created_at: string
}

export interface ParsedResult {
  id: number
  document_id: number
  structured_data: Record<string, unknown> | null
  is_verified: number
  created_at: string
  updated_at: string
}

// ==================== 职位 ====================
export interface EnterpriseSummary {
  id: number
  company_name: string
  industry: string | null
  city: string | null
}

export interface Position {
  id: number
  title: string
  department: string | null
  city: string | null
  salary_min: number | null
  salary_max: number | null
  experience_years: string | null
  education_req: string | null
  requirements: { skills?: string[]; [key: string]: unknown } | null
  responsibilities: string[] | null
  status: number
  enterprise: EnterpriseSummary
  created_at: string
}

// ==================== 匹配 ====================
export interface MatchRecommendation {
  match_id: number
  score: number
  overall_reason: string
  position?: Position
  candidate?: CandidateSummary
}

export interface CandidateSummary {
  talent_profile_id: number
  name: string
  city: string | null
  years_of_exp: number | null
  education: string | null
  skills: string[]
}

export interface MatchDetail {
  id: number
  score: number
  direction: string
  match_details: {
    skill_match?: { score: number; matched: string[]; missing: string[] }
    experience_match?: { score: number; detail: string }
    education_match?: { score: number; detail: string }
    city_match?: { score: number; detail: string }
    overall_reason?: string
  } | null
}

// ==================== 能力图谱 ====================
export interface TalentSkill {
  name: string
  level: number
  years: number
}

export interface TalentExperience {
  company: string
  title: string
  years: number
}

export interface TalentEducation {
  school: string
  degree: string
  major: string
}

export interface TalentProfile {
  id: number
  personal_profile_id: number
  skills: TalentSkill[]
  experience: TalentExperience[]
  education: TalentEducation[]
  graph_data: {
    nodes: { id: string; label: string; category: string; weight: number }[]
    edges: { source: string; target: string; label: string }[]
  } | null
  embedding: number[] | null
}

// ==================== 职位能力图谱 ====================
export type CompetencyCategory = 'core_skill' | 'soft_skill' | 'knowledge_domain' | 'certification' | 'bonus'

export type CompetencyRelation = 'requires' | 'enhances' | 'prerequisite' | 'related'

export interface CompetencyNode {
  id: string
  label: string
  category: CompetencyCategory
  level: number
  weight: number
  description?: string
  x?: number
  y?: number
}

export interface CompetencyEdge {
  id: string
  source: string
  target: string
  relation: CompetencyRelation
  label?: string
}

export interface PositionCompetencyMap {
  position_id: number
  nodes: CompetencyNode[]
  edges: CompetencyEdge[]
  updated_at: string
}

export interface CandidateSkillNode {
  node_id: string
  candidate_level: number
  match_status: 'full' | 'partial' | 'missing'
}

export interface CompetencyComparison {
  position_id: number
  candidate_name: string
  matched_count: number
  partial_count: number
  missing_count: number
  match_percentage: number
  skill_overlays: CandidateSkillNode[]
}

// ==================== 投递 & 聊天 ====================
export interface Application {
  id: number
  position_id: number
  position_title: string
  company_name: string
  applicant_email: string
  applicant_name: string
  status: string
  created_at: string
  resume?: {
    phone: string
    city: string
    years_of_exp: number
    education: string
    school: string
    major: string
    skills: string[]
    summary: string
    experience: Array<{ company: string; title: string; period: string; desc: string }>
  }
}

export interface ChatMessage {
  id: number
  sender: 'user' | 'hr' | 'candidate'
  content: string
  created_at: string
  app_id?: number
}

// ==================== 管理后台 ====================
export interface Dashboard {
  total_users: number
  total_personal: number
  total_enterprise: number
  total_positions: number
  total_documents: number
  total_matches: number
}

export interface AdminUser {
  id: number
  email: string
  role: UserRole
  status: number
  last_login_at: string | null
  created_at: string
}
