import type { CompetencyCategory, CompetencyRelation } from '@/types'

interface CategoryConfig {
  color: string
  bgColor: string
  borderColor: string
}

export const categoryConfig: Record<CompetencyCategory, CategoryConfig> = {
  core_skill:       { color: '#2563EB', bgColor: '#EFF6FF', borderColor: '#93C5FD' },
  soft_skill:       { color: '#7C3AED', bgColor: '#F5F3FF', borderColor: '#C4B5FD' },
  knowledge_domain: { color: '#0891B2', bgColor: '#ECFEFF', borderColor: '#67E8F9' },
  certification:    { color: '#D97706', bgColor: '#FFFBEB', borderColor: '#FCD34D' },
  bonus:            { color: '#16A34A', bgColor: '#F0FDF4', borderColor: '#86EFAC' },
}

export const categoryLabel: Record<CompetencyCategory, string> = {
  core_skill: '核心技能',
  soft_skill: '软技能',
  knowledge_domain: '知识领域',
  certification: '认证资质',
  bonus: '加分项',
}

export const relationConfig: Record<CompetencyRelation, { stroke: string; lineDash: number[] }> = {
  requires:     { stroke: '#94A3B8', lineDash: [] },
  enhances:     { stroke: '#A78BFA', lineDash: [6, 4] },
  prerequisite: { stroke: '#F59E0B', lineDash: [2, 3] },
  related:      { stroke: '#CBD5E1', lineDash: [4, 4] },
}

export const relationLabel: Record<CompetencyRelation, string> = {
  requires: '需要',
  enhances: '增强',
  prerequisite: '前置',
  related: '关联',
}
