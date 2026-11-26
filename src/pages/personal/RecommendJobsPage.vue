<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon green"><ThunderboltOutlined /></div>
        <div class="page-header-text">
          <h3>推荐职位</h3>
          <div class="page-header-subtitle">基于您的档案和能力图谱，AI 智能匹配最佳机会</div>
        </div>
      </div>
    </div>

    <a-card class="section-card" :styles="{ body: { padding: '16px 24px' } }">
      <div class="filter-row">
        <span class="filter-label">最低匹配度</span>
        <a-slider
          :min="0"
          :max="100"
          v-model:value="sliderValue"
          class="score-slider"
          :tooltip-formatter="(v: number) => `${v}%`"
          @afterChange="onMinScoreChange"
        />
        <span class="filter-value">{{ sliderValue }}%</span>
      </div>
    </a-card>

    <a-spin :spinning="loading">
      <template v-if="data.length === 0">
        <a-empty description="暂无推荐，请先上传简历" :style="{ marginTop: 40 }" />
      </template>
      <template v-else>
        <a-space direction="vertical" :size="12" :style="{ width: '100%', marginTop: 20 }">
          <a-card
            v-for="item in data"
            :key="item.match_id"
            hoverable
            class="card-hover"
            :style="{ borderRadius: 12, cursor: 'pointer', border: '1px solid #E2E8F0' }"
            :styles="{ body: { padding: '20px 24px' } }"
            @click="router.push(`/positions/${item.position?.id}`)"
          >
            <a-row :gutter="16" align="middle">
              <a-col flex="none">
                <div :class="`score-circle ${getScoreClass(item.score)}`">
                  {{ item.score.toFixed(0) }}
                  <span :style="{ fontSize: 11, fontWeight: 600 }">%</span>
                </div>
              </a-col>
              <a-col flex="auto">
                <a-typography-title :level="4" :style="{ margin: '0 0 6px', fontWeight: 600, color: '#0F172A' }">
                  {{ item.position?.title }}
                </a-typography-title>
                <a-space size="small" wrap :style="{ marginBottom: 8 }">
                  <a-typography-text v-if="item.position?.enterprise?.company_name" :style="{ color: '#2563EB', fontWeight: 500 }">
                    <BankOutlined :style="{ marginRight: 4 }" />{{ item.position.enterprise.company_name }}
                  </a-typography-text>
                  <a-typography-text v-if="item.position?.city" type="secondary">
                    <EnvironmentOutlined :style="{ marginRight: 2 }" />{{ item.position.city }}
                  </a-typography-text>
                  <a-typography-text v-if="item.position?.salary_min" :style="{ color: '#16A34A', fontWeight: 600 }">
                    {{ item.position.salary_min / 1000 }}-{{ (item.position.salary_max || item.position.salary_min) / 1000 }}K
                  </a-typography-text>
                </a-space>
                <a-typography-paragraph
                  v-if="item.overall_reason"
                  :style="{ color: '#64748B', margin: '0 0 8px', fontSize: 13 }"
                  :ellipsis="{ rows: 2 }"
                >
                  {{ item.overall_reason }}
                </a-typography-paragraph>
                <div>
                  <a-tag v-for="s in item.position?.requirements?.skills" :key="s" color="blue" :style="{ borderRadius: 6 }">{{ s }}</a-tag>
                </div>
              </a-col>
            </a-row>
          </a-card>
        </a-space>
      </template>
    </a-spin>

    <div v-if="total > 20" :style="{ textAlign: 'center', marginTop: 28 }">
      <a-pagination
        :current="page"
        :total="total"
        :page-size="20"
        :show-size-changer="false"
        @change="onPageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ThunderboltOutlined,
  BankOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons-vue'
import { matchesApi } from '@/api'
import type { MatchRecommendation } from '@/types'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const data = ref<MatchRecommendation[]>([])
const total = ref(0)

const page = computed(() => Number(route.query.page) || 1)
const minScore = computed(() => Number(route.query.min_score) || 0)
const sliderValue = ref(minScore.value)

const fetchData = () => {
  loading.value = true
  matchesApi.recommendJobs({ page: page.value, page_size: 20, min_score: minScore.value || undefined })
    .then(r => { data.value = r.data.data.items; total.value = r.data.data.pagination.total })
    .catch(() => { data.value = [] })
    .finally(() => { loading.value = false })
}

watch([page, minScore], fetchData, { immediate: true })

watch(minScore, (v) => { sliderValue.value = v })

const getScoreClass = (score: number) => score >= 80 ? 'score-high' : score >= 60 ? 'score-medium' : 'score-low'

const onMinScoreChange = (v: number) => {
  router.push({ query: { ...route.query, min_score: String(v), page: '1' } })
}

const onPageChange = (p: number) => {
  router.push({ query: { ...route.query, page: String(p) } })
}
</script>

<style scoped>
.filter-row {
  display: flex;
  align-items: center;
  gap: 20px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  flex-shrink: 0;
}

.score-slider {
  flex: 1;
  max-width: 300px;
}

.filter-value {
  font-size: 15px;
  font-weight: 700;
  color: #2563EB;
  min-width: 44px;
  text-align: right;
  flex-shrink: 0;
}
</style>
