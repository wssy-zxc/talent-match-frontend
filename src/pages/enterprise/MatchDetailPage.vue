<template>
  <div style="background: #F8FAFC; min-height: calc(100vh - 56px)">
    <div style="max-width: 900px; margin: 0 auto; padding: 24px">
      <a-button type="text" @click="router.back()" style="font-weight: 500; color: #94A3B8; margin-bottom: 16px; padding: 0 4px">
        <ArrowLeftOutlined /> 返回
      </a-button>

      <a-spin v-if="loading" size="large" style="display: block; margin: 100px auto" />
      <a-empty v-else-if="!matchDetail" description="匹配详情不存在" style="margin-top: 80px" />

      <template v-else>
        <!-- Score Header -->
        <div style="background: #fff; border-radius: 14px; padding: 28px; border: 1px solid #E2E8F0; margin-bottom: 16px; text-align: center">
          <div :style="{ width: 100, height: 100, borderRadius: '50%', border: `4px solid ${scoreColor}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }">
            <div :style="{ fontSize: 28, fontWeight: 800, color: scoreColor }">{{ matchDetail.score }}</div>
            <div style="font-size: 11px; color: #94A3B8">分</div>
          </div>
          <a-typography-title :level="4" style="margin: 0; color: #0F172A">匹配详情</a-typography-title>
          <a-typography-text style="color: #64748B; font-size: 14px">综合评分 {{ matchDetail.score }} 分</a-typography-text>
        </div>

        <!-- Dimension Breakdown -->
        <div style="background: #fff; border-radius: 14px; padding: 24px; border: 1px solid #E2E8F0">
          <a-typography-title :level="5" style="margin: 0 0 16px; font-weight: 700; color: #0F172A">维度评分</a-typography-title>
          <div v-for="dim in dimensions" :key="dim.key" style="margin-bottom: 16px">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px">
              <span style="font-size: 14px; font-weight: 600; color: '#374151'">{{ dim.label }}</span>
              <span :style="{ fontSize: 14, fontWeight: 700, color: dim.color }">{{ dim.score }}%</span>
            </div>
            <a-progress :percent="dim.score" :show-info="false" :stroke-color="dim.color" size="small" />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import { matchesApi } from '@/api'
import type { MatchDetail } from '@/types'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const matchDetail = ref<MatchDetail | null>(null)

const scoreColor = computed(() => {
  const s = matchDetail.value?.score || 0
  if (s >= 80) return '#16A34A'
  if (s >= 60) return '#F59E0B'
  return '#EF4444'
})

const dimensions = computed(() => {
  if (!matchDetail.value?.match_details) return []
  const d = matchDetail.value.match_details
  return [
    { key: 'skill', label: '技能匹配', score: d.skill_match?.score ?? 0, color: '#2563EB' },
    { key: 'experience', label: '经验匹配', score: d.experience_match?.score ?? 0, color: '#7C3AED' },
    { key: 'education', label: '学历匹配', score: d.education_match?.score ?? 0, color: '#0891B2' },
    { key: 'city', label: '城市匹配', score: d.city_match?.score ?? 0, color: '#16A34A' },
  ]
})

onMounted(async () => {
  const id = route.params.id as string
  if (!id) { loading.value = false; return }
  try {
    const res = await matchesApi.getDetail(id)
    matchDetail.value = res.data.data
  } catch { /* ignore */ }
  finally { loading.value = false }
})
</script>
