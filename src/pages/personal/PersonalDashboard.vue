<template>
  <div class="animate-fadeIn">
    <!-- Welcome Banner -->
    <div class="dashboard-welcome">
      <div style="position: relative; z-index: 1">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
          <RocketOutlined style="font-size: 20px; color: #2563eb" />
          <span style="font-size: 13px; color: #64748b; font-weight: 500">个人概览</span>
        </div>
        <a-typography-title :level="3" style="margin-bottom: 6px; font-weight: 700">
          欢迎回来，{{ profile?.name || auth.user?.email?.split('@')[0] }}
        </a-typography-title>
        <p class="welcome-subtitle">这是您的个人概览，查看最新推荐和档案状态</p>
      </div>
    </div>

    <!-- Stat Cards -->
    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :sm="8">
        <div class="stat-card-enhanced accent-blue" style="padding: 22px 24px">
          <div style="display: flex; align-items: center; gap: 16px">
            <div class="icon-wrapper icon-blue" style="width: 48px; height: 48px; border-radius: 12px; margin: 0; font-size: 22px">
              <UserOutlined />
            </div>
            <div style="flex: 1">
              <a-typography-text style="color: #64748b; font-size: 13px; display: block">档案完整度</a-typography-text>
              <div style="display: flex; align-items: baseline; gap: 4px; margin-top: 4px">
                <span :style="{ fontSize: '28px', fontWeight: 800, color: completenessColor }">
                  {{ Math.round(profileCompleteness) }}
                </span>
                <span style="font-size: 14px; color: #94a3b8; font-weight: 500">%</span>
              </div>
              <a-progress
                :percent="Math.round(profileCompleteness)"
                :show-info="false"
                :stroke-color="completenessColor"
                size="small"
                style="margin-top: 8px"
              />
            </div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="8">
        <div class="stat-card-enhanced accent-green" style="padding: 22px 24px">
          <div style="display: flex; align-items: center; gap: 16px">
            <div class="icon-wrapper icon-green" style="width: 48px; height: 48px; border-radius: 12px; margin: 0; font-size: 22px">
              <ThunderboltOutlined />
            </div>
            <div>
              <a-typography-text style="color: #64748b; font-size: 13px; display: block">推荐职位</a-typography-text>
              <div style="display: flex; align-items: baseline; gap: 4px; margin-top: 4px">
                <span style="font-size: 28px; font-weight: 800; color: #0f172a">{{ recommendations.length }}</span>
                <span style="font-size: 14px; color: #94a3b8; font-weight: 500">+</span>
              </div>
              <a-typography-text style="color: #94a3b8; font-size: 12px; margin-top: 4px; display: block">
                基于您的档案智能推荐
              </a-typography-text>
            </div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="8">
        <div class="stat-card-enhanced accent-purple" style="padding: 22px 24px">
          <div style="display: flex; align-items: center; gap: 16px">
            <div class="icon-wrapper icon-purple" style="width: 48px; height: 48px; border-radius: 12px; margin: 0; font-size: 22px">
              <FileTextOutlined />
            </div>
            <div style="flex: 1">
              <a-typography-text style="color: #64748b; font-size: 13px; display: block; margin-bottom: 12px">快捷操作</a-typography-text>
              <a-space direction="vertical" :size="8" style="width: 100%">
                <button class="quick-action-btn" @click="router.push('/personal/documents')">
                  <span class="action-icon" style="background: #eff6ff; color: #2563eb">
                    <UploadOutlined />
                  </span>
                  上传简历
                  <ArrowRightOutlined style="margin-left: auto; font-size: 11px; opacity: 0.5" />
                </button>
                <button class="quick-action-btn" @click="router.push('/personal/graph')">
                  <span class="action-icon" style="background: #f5f3ff; color: #7c3aed">
                    <NodeIndexOutlined />
                  </span>
                  查看图谱
                  <ArrowRightOutlined style="margin-left: auto; font-size: 11px; opacity: 0.5" />
                </button>
              </a-space>
            </div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- Quick Entry Cards -->
    <a-row :gutter="[16, 16]" style="margin-top: 16px">
      <a-col :xs="24" :sm="12">
        <div class="quick-entry-card" @click="router.push('/personal/profile')">
          <div class="quick-entry-icon" style="background: #eff6ff; color: #2563eb">
            <IdcardOutlined />
          </div>
          <div style="flex: 1">
            <div style="font-size: 15px; font-weight: 700; color: #0f172a">我的档案</div>
            <div style="font-size: 13px; color: #64748b; margin-top: 2px">编辑个人信息、工作经历和教育背景</div>
          </div>
          <ArrowRightOutlined style="color: #94a3b8; font-size: 14px" />
        </div>
      </a-col>
      <a-col :xs="24" :sm="12">
        <div class="quick-entry-card" @click="router.push('/personal/documents')">
          <div class="quick-entry-icon" style="background: #eff6ff; color: #2563eb">
            <FileTextOutlined />
          </div>
          <div style="flex: 1">
            <div style="font-size: 15px; font-weight: 700; color: #0f172a">文档管理</div>
            <div style="font-size: 13px; color: #64748b; margin-top: 2px">上传和管理您的简历、证书等文档</div>
          </div>
          <ArrowRightOutlined style="color: #94a3b8; font-size: 14px" />
        </div>
      </a-col>
    </a-row>

    <!-- Recommendations -->
    <a-card
      class="section-card"
    >
      <template #title>
        <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
          <FireOutlined style="color: #2563eb" />
          最新推荐职位
        </span>
      </template>
      <template #extra>
        <a-button type="link" @click="router.push('/personal/recommendations')" style="font-weight: 500">
          查看全部 <ArrowRightOutlined />
        </a-button>
      </template>
      <a-list :data-source="recommendations">
        <template #renderItem="{ item }">
          <a-list-item
            class="dashboard-list-item"
            @click="router.push(`/positions/${item.position?.id}`)"
          >
            <a-list-item-meta>
              <template #title>
                <a-space>
                  <span style="font-weight: 600; color: #1e293b">{{ item.position?.title }}</span>
                  <span :class="['score-badge', item.score >= 80 ? 'high' : item.score >= 60 ? 'medium' : 'low']">
                    匹配 {{ item.score }}%
                  </span>
                </a-space>
              </template>
              <template #description>
                <span style="color: #94a3b8; font-size: 13px">
                  {{ item.position?.enterprise?.company_name }}
                  <template v-if="item.position?.city">
                    <span style="margin: 0 6px; opacity: 0.4">·</span>
                  </template>
                  {{ item.position?.city }}
                </span>
              </template>
            </a-list-item-meta>
          </a-list-item>
        </template>
      </a-list>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserOutlined, FileTextOutlined, ThunderboltOutlined,
  ArrowRightOutlined, RocketOutlined, UploadOutlined,
  NodeIndexOutlined, FireOutlined, IdcardOutlined,
} from '@ant-design/icons-vue'
import { usersApi, matchesApi } from '@/api'
import { useAuthStore } from '@/stores/authStore'
import type { PersonalProfile, MatchRecommendation } from '@/types'

const router = useRouter()
const auth = useAuthStore()
const profile = ref<PersonalProfile | null>(null)
const recommendations = ref<MatchRecommendation[]>([])

onMounted(() => {
  usersApi.getProfile().then(r => { profile.value = r.data.data as PersonalProfile }).catch(() => {})
  matchesApi.recommendJobs({ page: 1, page_size: 3 }).then(r => { recommendations.value = r.data.data.items }).catch(() => {})
})

const profileCompleteness = computed(() =>
  profile.value
    ? [
        profile.value.name, profile.value.phone, profile.value.city,
        profile.value.intent_job, profile.value.years_of_exp, profile.value.education,
      ].filter(Boolean).length * (100 / 6)
    : 0
)

const completenessColor = computed(() =>
  profileCompleteness.value >= 80 ? '#22C55E' : profileCompleteness.value >= 50 ? '#F59E0B' : '#EF4444'
)
</script>

<style scoped>
.quick-entry-card {
  padding: 18px 24px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.25s;
  display: flex;
  align-items: center;
  gap: 16px;
}
.quick-entry-card:hover {
  border-color: #bfdbfe;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.06);
  transform: translateY(-1px);
}
.quick-entry-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
</style>
