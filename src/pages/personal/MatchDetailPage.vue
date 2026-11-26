<template>
  <div class="animate-fadeIn">
    <button class="back-btn" @click="router.back()">
      <ArrowLeftOutlined /> 返回
    </button>

    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon purple"><NodeIndexOutlined /></div>
        <div class="page-header-text">
          <h3>匹配详情</h3>
          <div class="page-header-subtitle">AI 多维度分析匹配程度</div>
        </div>
      </div>
    </div>

    <a-spin v-if="loading" size="large" :style="{ display: 'block', margin: '100px auto' }" />
    <a-empty v-else-if="!detail" description="匹配记录不存在" />
    <template v-else>
      <a-row :gutter="24">
        <!-- Left: Score Card -->
        <a-col flex="280px" :style="{ minWidth: 0 }">
          <div
            :style="{
              borderRadius: 14,
              border: `1px solid ${scoreBorderColor}`,
              background: scoreBgGradient,
              overflow: 'hidden',
              textAlign: 'center',
              padding: '32px 24px',
            }"
          >
            <div
              :style="{
                width: 110, height: 110, borderRadius: '50%', margin: '0 auto 18px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
                background: getBg(detail.score),
                border: `4px solid ${getColor(detail.score)}`,
              }"
            >
              <span :style="{ fontSize: 34, fontWeight: 800, color: getColor(detail.score), lineHeight: 1 }">
                {{ detail.score }}
              </span>
              <span :style="{ fontSize: 12, color: getColor(detail.score), fontWeight: 600 }">%</span>
            </div>
            <div :style="{ fontSize: 18, fontWeight: 700, color: '#0F172A', marginBottom: 6 }">
              {{ getLabel(detail.score) }}
            </div>
            <div v-if="dm?.overall_reason" :style="{ fontSize: 13, color: '#64748B', lineHeight: 1.6 }">
              {{ dm.overall_reason }}
            </div>
          </div>

          <!-- Dimension mini cards -->
          <div :style="{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }">
            <div
              v-for="(dim, i) in dimensions"
              :key="i"
              :style="{
                borderRadius: 10, padding: '12px 14px',
                background: getBg(dim.score),
                border: `1px solid ${getColor(dim.score)}22`,
                textAlign: 'center',
              }"
            >
              <div :style="{ fontSize: 11, color: '#64748B', marginBottom: 4 }">{{ dim.icon }} {{ dim.label }}</div>
              <div :style="{ fontSize: 20, fontWeight: 800, color: getColor(dim.score) }">{{ dim.score }}%</div>
            </div>
          </div>
        </a-col>

        <!-- Right: Dimension Details -->
        <a-col flex="1" :style="{ minWidth: 0 }">
          <div :style="{ borderRadius: 14, border: '1px solid #e2e8f0', background: '#fff', overflow: 'hidden' }">
            <div
              :style="{
                padding: '14px 20px', fontWeight: 600, fontSize: 14,
                borderBottom: '1px solid #f1f5f9',
                display: 'flex', alignItems: 'center', gap: 8,
              }"
            >
              <span
                :style="{
                  width: 4, height: 16, borderRadius: 2,
                  background: 'linear-gradient(180deg, #2563EB, #7C3AED)',
                  display: 'inline-block',
                }"
              />
              各维度详情
            </div>
            <div :style="{ padding: '16px 20px' }">
              <div
                v-for="(dim, i) in dimensions"
                :key="i"
                :style="{
                  marginBottom: i < dimensions.length - 1 ? 16 : 0,
                  paddingBottom: i < dimensions.length - 1 ? 16 : 0,
                  borderBottom: i < dimensions.length - 1 ? '1px solid #f1f5f9' : 'none',
                }"
              >
                <div :style="{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }">
                  <span :style="{ fontWeight: 600, fontSize: 14, color: '#1e293b' }">
                    {{ dim.icon }} {{ dim.label }}匹配
                  </span>
                  <span
                    :style="{
                      padding: '2px 10px', borderRadius: 6, fontSize: 13, fontWeight: 700,
                      background: getBg(dim.score), color: getColor(dim.score),
                    }"
                  >
                    {{ dim.score }}%
                  </span>
                </div>
                <a-progress
                  :percent="dim.score"
                  :show-info="false"
                  :stroke-color="getColor(dim.score)"
                  trail-color="#f1f5f9"
                  :size="'small'"
                  :style="{ marginBottom: 8 }"
                />
                <div v-if="dim.matched && dim.matched.length > 0" :style="{ marginBottom: 4 }">
                  <span :style="{ fontSize: 12, color: '#64748b', marginRight: 6 }">
                    <CheckCircleOutlined :style="{ color: '#22C55E', marginRight: 3 }" />匹配
                  </span>
                  <a-tag v-for="s in dim.matched" :key="s" color="green" :style="{ borderRadius: 6, fontSize: 12, padding: '0 8px' }">{{ s }}</a-tag>
                </div>
                <div v-if="dim.missing && dim.missing.length > 0">
                  <span :style="{ fontSize: 12, color: '#64748b', marginRight: 6 }">
                    <CloseCircleOutlined :style="{ color: '#EF4444', marginRight: 3 }" />缺失
                  </span>
                  <a-tag v-for="s in dim.missing" :key="s" color="red" :style="{ borderRadius: 6, fontSize: 12, padding: '0 8px' }">{{ s }}</a-tag>
                </div>
                <div v-if="dim.detail" :style="{ fontSize: 12, color: '#94a3b8', marginTop: 4 }">{{ dim.detail }}</div>
              </div>
            </div>
          </div>
        </a-col>
      </a-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  NodeIndexOutlined,
} from '@ant-design/icons-vue'
import { matchesApi } from '@/api'
import type { MatchDetail } from '@/types'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const detail = ref<MatchDetail | null>(null)

const id = computed(() => route.params.id as string)

onMounted(() => {
  if (!id.value) return
  matchesApi.getDetail(Number(id.value))
    .then(r => { detail.value = r.data.data })
    .catch(() => { detail.value = null })
    .finally(() => { loading.value = false })
})

const dm = computed(() => detail.value?.match_details)

const getColor = (s: number) => s >= 80 ? '#22C55E' : s >= 60 ? '#F59E0B' : '#EF4444'
const getBg = (s: number) => s >= 80 ? 'rgba(34,197,94,0.08)' : s >= 60 ? 'rgba(245,158,11,0.08)' : 'rgba(239,68,68,0.08)'
const getLabel = (s: number) => s >= 80 ? '高度匹配' : s >= 60 ? '中度匹配' : '低度匹配'

const scoreBorderColor = computed(() => {
  if (!detail.value) return '#e2e8f0'
  return detail.value.score >= 80 ? '#bbf7d0' : detail.value.score >= 60 ? '#fed7aa' : '#fecaca'
})

const scoreBgGradient = computed(() => {
  if (!detail.value) return '#fff'
  return detail.value.score >= 80
    ? 'linear-gradient(135deg, #f0fdf4, #ecfdf5)'
    : detail.value.score >= 60
      ? 'linear-gradient(135deg, #fffbeb, #fef3c7)'
      : 'linear-gradient(135deg, #fef2f2, #fff1f2)'
})

interface Dimension {
  label: string
  icon: string
  score: number
  detail?: string
  matched?: string[]
  missing?: string[]
}

const dimensions = computed<Dimension[]>(() => {
  const d = dm.value
  if (!d) return []
  return [
    d.skill_match ? { label: '技能', icon: ' ', ...d.skill_match } : null,
    d.experience_match ? { label: '经验', icon: ' ', score: d.experience_match.score, detail: d.experience_match.detail, matched: [], missing: [] } : null,
    d.education_match ? { label: '学历', icon: ' ', score: d.education_match.score, detail: d.education_match.detail, matched: [], missing: [] } : null,
    d.city_match ? { label: '城市', icon: ' ', score: d.city_match.score, detail: d.city_match.detail, matched: [], missing: [] } : null,
  ].filter(Boolean) as Dimension[]
})
</script>
