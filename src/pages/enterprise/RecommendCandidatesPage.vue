<template>
  <div class="animate-fadeIn">
    <button class="back-btn" @click="router.back()">
      <ArrowLeftOutlined /> 返回
    </button>

    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon purple"><TeamOutlined /></div>
        <div class="page-header-text">
          <h3>推荐候选人</h3>
          <div class="page-header-subtitle">AI 根据职位要求，为您匹配最合适的人才</div>
        </div>
      </div>
    </div>

    <a-card class="section-card" :styles="{ body: { padding: '16px 24px' } }">
      <a-space>
        <a-typography-text style="font-weight: 500">最低匹配度：</a-typography-text>
        <a-slider
          :min="0"
          :max="100"
          v-model:value="minScore"
          @change="page = 1"
          style="width: 200px"
        />
        <a-typography-text strong style="color: #2563EB; min-width: 40px">{{ minScore }}%</a-typography-text>
      </a-space>
    </a-card>

    <a-spin :spinning="loading">
      <template v-if="data.length === 0">
        <a-empty description="暂无推荐候选人" style="margin-top: 40px" />
      </template>
      <template v-else>
        <a-space direction="vertical" :size="12" style="width: 100%; margin-top: 20px">
          <a-card
            v-for="item in data"
            :key="item.match_id"
            hoverable
            class="card-hover"
            style="border-radius: 12px; border: 1px solid #E2E8F0"
            :styles="{ body: { padding: '20px 24px' } }"
          >
            <a-row :gutter="16" align="middle">
              <a-col flex="none">
                <div :class="['score-circle', getScoreClass(item.score)]">
                  {{ item.score.toFixed(0) }}
                  <span style="font-size: 11px; font-weight: 600">%</span>
                </div>
              </a-col>
              <a-col flex="auto" style="cursor: pointer" @click="router.push(`/enterprise/matches/${item.match_id}`)">
                <a-typography-title :level="4" style="margin: 0 0 6px; font-weight: 600; color: #0F172A">
                  {{ item.candidate?.name }}
                </a-typography-title>
                <a-space :size="'small'" wrap style="margin-bottom: 8px">
                  <a-typography-text v-if="item.candidate?.city" type="secondary">
                    <EnvironmentOutlined style="margin-right: 2px" />{{ item.candidate.city }}
                  </a-typography-text>
                  <a-typography-text v-if="item.candidate?.years_of_exp != null" type="secondary">
                    · {{ item.candidate.years_of_exp }}年经验
                  </a-typography-text>
                  <a-typography-text v-if="item.candidate?.education" type="secondary">
                    · {{ item.candidate.education }}
                  </a-typography-text>
                </a-space>
                <a-typography-text
                  v-if="item.overall_reason"
                  style="color: #64748B; font-size: 13px; display: block; margin-bottom: 8px"
                >
                  {{ item.overall_reason }}
                </a-typography-text>
                <div>
                  <a-tag
                    v-for="s in item.candidate?.skills?.slice(0, 6)"
                    :key="s"
                    color="blue"
                    style="border-radius: 6px"
                  >
                    {{ s }}
                  </a-tag>
                </div>
              </a-col>
              <a-col flex="none">
                <a-space direction="vertical" :size="8">
                  <a-button
                    type="primary"
                    @click.stop="chatCandidate = item"
                    style="border-radius: 8px; font-weight: 600"
                  >
                    <template #icon><MessageOutlined /></template>
                    沟通
                  </a-button>
                  <a-button
                    @click.stop="router.push(`/enterprise/compare/${positionId}/${item.candidate?.talent_profile_id}`)"
                    style="border-radius: 8px; font-weight: 500"
                  >
                    <template #icon><NodeIndexOutlined /></template>
                    对比
                  </a-button>
                </a-space>
              </a-col>
            </a-row>
          </a-card>
        </a-space>
      </template>
    </a-spin>

    <div v-if="total > 20" style="text-align: center; margin-top: 28px">
      <a-pagination
        v-model:current="page"
        :total="total"
        :page-size="20"
        :show-size-changer="false"
      />
    </div>

    <!-- Chat Drawer -->
    <ChatDrawer
      v-if="chatCandidate"
      :open="!!chatCandidate"
      @close="chatCandidate = null"
      :storageKey="`chat_recommend_${chatCandidate.match_id}`"
      sender="hr"
      :systemText="`开始与 ${chatCandidate.candidate?.name} 沟通`"
    >
      <template #header>
        <div style="display: flex; align-items: center; gap: 12px">
          <div style="
            width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
            background: linear-gradient(135deg, #2563EB, #7C3AED);
            display: flex; align-items: center; justify-content: center;
            font-size: 17px; font-weight: 700; color: #fff;
          ">
            {{ (chatCandidate.candidate?.name || '?').charAt(0) }}
          </div>
          <div style="flex: 1">
            <div style="font-weight: 700; font-size: 16px; color: #0F172A">
              {{ chatCandidate.candidate?.name }}
            </div>
            <div style="font-size: 12px; color: #64748B; margin-top: 2px">
              {{ chatCandidate.candidate?.city }} · {{ chatCandidate.candidate?.years_of_exp }}年经验 · 匹配度 {{ chatCandidate.score.toFixed(0) }}%
            </div>
          </div>
          <div
            :class="['score-circle', getScoreClass(chatCandidate.score)]"
            style="width: 48px; height: 48px; font-size: 16px"
          >
            {{ chatCandidate.score.toFixed(0) }}%
          </div>
        </div>
      </template>
    </ChatDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeftOutlined, EnvironmentOutlined, TeamOutlined,
  MessageOutlined, NodeIndexOutlined,
} from '@ant-design/icons-vue'
import { matchesApi } from '@/api'
import type { MatchRecommendation } from '@/types'
import ChatDrawer from '@/components/common/ChatDrawer.vue'

const route = useRoute()
const router = useRouter()

const positionId = computed(() => route.params.positionId as string)

const loading = ref(false)
const data = ref<MatchRecommendation[]>([])
const total = ref(0)
const page = ref(1)
const minScore = ref(0)
const chatCandidate = ref<MatchRecommendation | null>(null)

const getScoreClass = (score: number) =>
  score >= 80 ? 'score-high' : score >= 60 ? 'score-medium' : 'score-low'

const loadData = () => {
  if (!positionId.value) return
  loading.value = true
  matchesApi.recommendCandidates(Number(positionId.value), {
    page: page.value,
    page_size: 20,
    min_score: minScore.value || undefined,
  })
    .then(r => {
      data.value = r.data.data.items
      total.value = r.data.data.pagination.total
    })
    .catch(() => { data.value = [] })
    .finally(() => { loading.value = false })
}

watch(positionId, loadData, { immediate: true })
watch([page, minScore], loadData)
</script>
