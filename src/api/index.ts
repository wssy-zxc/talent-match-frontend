import client from './client'
import type {
  ApiResponse, TokenData, UserInfo,
  PersonalProfile, EnterpriseProfile,
  Document, ParsedResult,
  Position, PaginatedData,
  MatchRecommendation, MatchDetail,
  Dashboard, AdminUser, TalentProfile,
  PositionCompetencyMap, CompetencyComparison,
} from '@/types'

// ==================== Auth ====================
export const authApi = {
  register: (data: { email: string; password: string; role: string }) =>
    client.post<ApiResponse<TokenData>>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    client.post<ApiResponse<TokenData>>('/auth/login', data),

  me: () =>
    client.get<ApiResponse<UserInfo>>('/auth/me'),
}

// ==================== Users ====================
export const usersApi = {
  getProfile: () =>
    client.get<ApiResponse<PersonalProfile | EnterpriseProfile>>('/users/me/profile'),

  updateProfile: (data: Record<string, unknown>) =>
    client.put<ApiResponse<null>>('/users/me/profile', data),

}

// ==================== Documents ====================
export const documentsApi = {
  list: (params?: { page?: number; page_size?: number }) =>
    client.get<ApiResponse<PaginatedData<Document>>>('/documents', { params }),

  upload: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return client.post<ApiResponse<Document>>('/documents', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  getById: (id: number) =>
    client.get<ApiResponse<Document>>(`/documents/${id}`),

  delete: (id: number) =>
    client.delete(`/documents/${id}`),

  getParsed: (id: number) =>
    client.get<ApiResponse<ParsedResult>>(`/documents/${id}/parsed`),

}

// ==================== Positions ====================
export const positionsApi = {
  list: (params?: {
    page?: number; page_size?: number; keyword?: string
    city?: string; salary_min?: number; salary_max?: number; sort?: string
    experience_years?: string; education_req?: string
  }) => client.get<ApiResponse<PaginatedData<Position>>>('/positions', { params }),

  getById: (id: number) =>
    client.get<ApiResponse<Position>>(`/positions/${id}`),

  create: (data: Record<string, unknown>) =>
    client.post<ApiResponse<Position>>('/positions', data),

  update: (id: number, data: Record<string, unknown>) =>
    client.put<ApiResponse<Position>>(`/positions/${id}`, data),

  delete: (id: number) =>
    client.delete(`/positions/${id}`),

  mine: (params?: { page?: number; page_size?: number }) =>
    client.get<ApiResponse<PaginatedData<Position>>>('/positions/mine', { params }),
}

// ==================== Matches ====================
export const matchesApi = {
  recommendJobs: (params?: {
    page?: number; page_size?: number; min_score?: number; city?: string
  }) => client.get<ApiResponse<PaginatedData<MatchRecommendation>>>('/matches/recommend-jobs', { params }),

  recommendCandidates: (positionId: number, params?: {
    page?: number; page_size?: number; min_score?: number
  }) => client.get<ApiResponse<PaginatedData<MatchRecommendation>>>(
    `/matches/recommend-candidates/${positionId}`, { params }
  ),

  getDetail: (id: number) =>
    client.get<ApiResponse<MatchDetail>>(`/matches/${id}`),
}

// ==================== Graphs ====================
export const graphsApi = {
  talent: (id: number) =>
    client.get<ApiResponse<TalentProfile>>(`/graphs/talent/${id}`),
}

// ==================== Competency Map ====================
export const competencyMapApi = {
  get: (positionId: number) =>
    client.get<ApiResponse<PositionCompetencyMap>>(`/graphs/position/${positionId}`),

  update: (positionId: number, data: PositionCompetencyMap) =>
    client.put<ApiResponse<null>>(`/graphs/position/${positionId}`, data),
}

// ==================== Compare ====================
export const compareApi = {
  candidateVsPosition: (positionId: number, candidateId: number) =>
    client.get<ApiResponse<CompetencyComparison>>(`/graphs/compare/${positionId}/${candidateId}`),
}

// ==================== Admin ====================
export const adminApi = {
  dashboard: () =>
    client.get<ApiResponse<Dashboard>>('/admin/dashboard'),

  users: (params?: {
    page?: number; page_size?: number; role?: string; keyword?: string
  }) => client.get<ApiResponse<PaginatedData<AdminUser>>>('/admin/users', { params }),

  updateUserStatus: (id: number, status: number) =>
    client.put(`/admin/users/${id}/status`, { status }),

  deleteUser: (id: number) =>
    client.delete(`/admin/users/${id}`),
}
