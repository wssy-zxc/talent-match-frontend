<template>
  <div class="animate-fadeIn">
    <button class="back-btn" @click="router.back()">
      <ArrowLeftOutlined /> 返回
    </button>

    <div class="page-header" style="margin-bottom: 20px">
      <div class="page-header-left">
        <div class="page-header-icon purple">
          <NodeIndexOutlined />
        </div>
        <div class="page-header-text">
          <h3>能力对比分析</h3>
          <div class="page-header-subtitle">
            {{ position?.title }} · {{ comparison?.candidate_name }}
          </div>
        </div>
      </div>
    </div>

    <template v-if="loading">
      <a-spin size="large" style="display: block; margin: 100px auto" />
    </template>
    <template v-else-if="!mapData || !comparison">
      <a-empty description="数据加载失败" />
    </template>
    <template v-else>
      <!-- Score Banner -->
      <a-card style="margin-bottom: 16px; border-radius: 12px" :styles="{ body: { padding: '20px 28px' } }">
        <a-row :gutter="24" align="middle">
          <a-col>
            <div :style="{
              width: '100px', height: '100px', borderRadius: '50%',
              background: `${scoreColor}10`, border: `3px solid ${scoreColor}`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }">
              <div :style="{ fontSize: '28px', fontWeight: 800, color: scoreColor }">
                {{ comparison.match_percentage }}%
              </div>
              <div style="font-size: 11px; color: #64748B; font-weight: 500">匹配度</div>
            </div>
          </a-col>
          <a-col flex="auto">
            <a-typography-title :level="5" style="margin-bottom: 8px">
              {{ position?.title }} vs {{ comparison.candidate_name }}
            </a-typography-title>
            <div style="display: flex; gap: 24px; flex-wrap: wrap">
              <div style="display: flex; align-items: center; gap: 6px">
                <CheckCircleOutlined style="color: #16A34A; font-size: 16px" />
                <a-typography-text style="font-size: 14px">
                  完全匹配: <strong style="color: #16A34A">{{ comparison.matched_count }}</strong> 项
                </a-typography-text>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <ExclamationCircleOutlined style="color: #D97706; font-size: 16px" />
                <a-typography-text style="font-size: 14px">
                  部分匹配: <strong style="color: #D97706">{{ comparison.partial_count }}</strong> 项
                </a-typography-text>
              </div>
              <div style="display: flex; align-items: center; gap: 6px">
                <CloseCircleOutlined style="color: #EF4444; font-size: 16px" />
                <a-typography-text style="font-size: 14px">
                  未匹配: <strong style="color: #EF4444">{{ comparison.missing_count }}</strong> 项
                </a-typography-text>
              </div>
            </div>
          </a-col>
        </a-row>
      </a-card>

      <a-row :gutter="16">
        <!-- Graph -->
        <a-col flex="auto">
          <a-card style="border-radius: 12px" :styles="{ body: { padding: 0 } }">
            <CompetencyGraph
              :data="mapData"
              mode="compare"
              :candidateOverlays="comparison.skill_overlays"
              :height="520"
            />
          </a-card>
        </a-col>

        <!-- Detail Panel -->
        <a-col flex="320px">
          <a-card
            style="border-radius: 12px; position: sticky; top: 72px"
            :styles="{ body: { padding: '12px 16px' } }"
          >
            <template #title>
              <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
                <NodeIndexOutlined style="color: #2563EB" />
                匹配详情
              </span>
            </template>

            <!-- Matched -->
            <div v-if="matchedNodes.length > 0" style="margin-bottom: 16px">
              <div style="
                font-size: 12px; font-weight: 600; color: #16A34A; margin-bottom: 8px;
                display: flex; align-items: center; gap: 4px;
              ">
                <CheckCircleOutlined /> 完全匹配 ({{ matchedNodes.length }})
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <a-tag
                  v-for="n in matchedNodes"
                  :key="n!.id"
                  color="green"
                  style="border-radius: 6px; font-size: 12px"
                >
                  {{ n!.label }}
                </a-tag>
              </div>
            </div>

            <!-- Partial -->
            <div v-if="partialNodes.length > 0" style="margin-bottom: 16px">
              <div style="
                font-size: 12px; font-weight: 600; color: #D97706; margin-bottom: 8px;
                display: flex; align-items: center; gap: 4px;
              ">
                <ExclamationCircleOutlined /> 部分匹配 ({{ partialNodes.length }})
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <a-tag
                  v-for="n in partialNodes"
                  :key="n!.id"
                  color="orange"
                  style="border-radius: 6px; font-size: 12px"
                >
                  {{ n!.label }}
                  <span v-if="(n as any)._candidateLevel !== undefined" style="margin-left: 4px; opacity: 0.7">
                    Lv.{{ (n as any)._candidateLevel }}
                  </span>
                </a-tag>
              </div>
            </div>

            <!-- Missing -->
            <div v-if="missingNodes.length > 0" style="margin-bottom: 16px">
              <div style="
                font-size: 12px; font-weight: 600; color: #EF4444; margin-bottom: 8px;
                display: flex; align-items: center; gap: 4px;
              ">
                <CloseCircleOutlined /> 未匹配 ({{ missingNodes.length }})
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px">
                <a-tag
                  v-for="n in missingNodes"
                  :key="n!.id"
                  color="red"
                  style="border-radius: 6px; font-size: 12px"
                >
                  {{ n!.label }}
                </a-tag>
              </div>
            </div>

            <!-- Category Breakdown -->
            <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #F1F5F9">
              <div style="font-size: 12px; font-weight: 600; color: #64748B; margin-bottom: 10px">
                按类别统计
              </div>
              <template v-for="cat in (Object.keys(categoryLabel) as (keyof typeof categoryLabel)[])" :key="cat">
                <div
                  v-if="mapData!.nodes.filter(n => n.category === cat).length > 0"
                  style="
                    display: flex; justify-content: space-between; align-items: center;
                    padding: 6px 0; border-bottom: 1px solid #F8FAFC;
                  "
                >
                  <span style="font-size: 12px; color: #475569">{{ categoryLabel[cat] }}</span>
                  <span style="font-size: 12px; font-weight: 600; color: #0F172A">
                    {{ getCategoryMatched(cat) }}/{{ mapData!.nodes.filter(n => n.category === cat).length }}
                  </span>
                </div>
              </template>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeftOutlined, NodeIndexOutlined, CheckCircleOutlined,
  ExclamationCircleOutlined, CloseCircleOutlined,
} from '@ant-design/icons-vue'
import CompetencyGraph from '@/components/graph/CompetencyGraph.vue'
import { categoryLabel } from '@/components/graph/nodeStyles'
import { competencyMapApi, compareApi, positionsApi } from '@/api'
import type { PositionCompetencyMap, CompetencyComparison, Position, CompetencyCategory } from '@/types'

const route = useRoute()
const router = useRouter()

const positionId = computed(() => route.params.positionId as string)
const candidateId = computed(() => route.params.candidateId as string)

const loading = ref(true)
const position = ref<Position | null>(null)
const mapData = ref<PositionCompetencyMap | null>(null)
const comparison = ref<CompetencyComparison | null>(null)

const scoreColor = computed(() => {
  if (!comparison.value) return '#94A3B8'
  return comparison.value.match_percentage >= 70 ? '#16A34A'
    : comparison.value.match_percentage >= 40 ? '#D97706' : '#EF4444'
})

const matchedNodes = computed(() => {
  if (!comparison.value || !mapData.value) return []
  return comparison.value.skill_overlays
    .filter(o => o.match_status === 'full')
    .map(o => mapData.value!.nodes.find(n => n.id === o.node_id))
    .filter(Boolean)
})

const partialNodes = computed(() => {
  if (!comparison.value || !mapData.value) return []
  return comparison.value.skill_overlays
    .filter(o => o.match_status === 'partial')
    .map(o => {
      const node = mapData.value!.nodes.find(n => n.id === o.node_id)
      return node ? { ...node, _candidateLevel: o.candidate_level } : null
    })
    .filter(Boolean)
})

const missingNodes = computed(() => {
  if (!comparison.value || !mapData.value) return []
  return comparison.value.skill_overlays
    .filter(o => o.match_status === 'missing')
    .map(o => mapData.value!.nodes.find(n => n.id === o.node_id))
    .filter(Boolean)
})

const getCategoryMatched = (cat: string) => {
  if (!mapData.value || !comparison.value) return 0
  const catNodes = mapData.value.nodes.filter(n => n.category === cat)
  const catOverlays = comparison.value.skill_overlays.filter(o =>
    catNodes.some(n => n.id === o.node_id)
  )
  return catOverlays.filter(o => o.match_status === 'full').length
}

const loadData = () => {
  if (!positionId.value || !candidateId.value) return
  loading.value = true
  const pid = Number(positionId.value)
  const cid = Number(candidateId.value)

  Promise.all([
    positionsApi.getById(pid),
    competencyMapApi.get(pid),
    compareApi.candidateVsPosition(pid, cid),
  ])
    .then(([posRes, mapRes, compRes]) => {
      position.value = posRes.data.data
      mapData.value = mapRes.data.data
      comparison.value = compRes.data.data
    })
    .catch(() => {})
    .finally(() => { loading.value = false })
}

watch([positionId, candidateId], loadData, { immediate: true })
</script>
