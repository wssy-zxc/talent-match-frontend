<template>
  <div class="animate-fadeIn">
    <!-- Profile Header -->
    <div class="profile-header">
      <div class="header-circle header-circle-1"></div>
      <div class="header-circle header-circle-2"></div>
      <a-avatar
        :size="72"
        style="background: rgba(255,255,255,0.2); flex-shrink: 0; font-size: 30px"
      >
        <template #icon><UserOutlined /></template>
      </a-avatar>
      <div style="flex: 1">
        <a-typography-title :level="3" style="margin: 0; color: #fff; font-weight: 700">
          {{ profile?.name || auth.user?.email }}
        </a-typography-title>
        <a-typography-text style="color: rgba(255,255,255,0.75); font-size: 14px">
          {{ auth.user?.email }}
        </a-typography-text>
        <div style="margin-top: 12px; max-width: 300px">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px">
            <span style="color: rgba(255,255,255,0.8); font-size: 12px">档案完整度</span>
            <span style="color: #fff; font-size: 12px; font-weight: 600">{{ completeness }}%</span>
          </div>
          <a-progress
            :percent="completeness"
            :show-info="false"
            stroke-color="rgba(255,255,255,0.9)"
            trail-color="rgba(255,255,255,0.2)"
            size="small"
          />
        </div>
      </div>
    </div>

    <!-- Section Title -->
    <div style="margin-bottom: 16px">
      <a-typography-title :level="4" style="margin: 0; font-weight: 700; color: #0f172a">
        我的功能
      </a-typography-title>
    </div>

    <a-spin :spinning="loading">
      <div class="cards-grid">
        <div
          v-for="card in cards"
          :key="card.route"
          class="function-card"
          @click="router.push(card.route)"
        >
          <div class="function-icon" :style="{ background: card.bg, color: card.color }">
            <component :is="card.icon" />
          </div>
          <div style="flex: 1">
            <div style="font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 4px">
              {{ card.title }}
            </div>
            <div style="font-size: 13px; color: #64748b">
              {{ card.desc }}
            </div>
          </div>
          <ArrowRightOutlined style="color: #cbd5e1; font-size: 14px" />
        </div>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  UserOutlined, SendOutlined, HeartFilled, FileTextOutlined,
  IdcardOutlined, ArrowRightOutlined,
} from '@ant-design/icons-vue'
import { usersApi, documentsApi } from '@/api'
import { useAuthStore } from '@/stores/authStore'
import type { PersonalProfile } from '@/types'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(true)
const profile = ref<PersonalProfile | null>(null)
const appCount = ref(0)
const favCount = ref(0)
const docCount = ref(0)

const loadData = async () => {
  loading.value = true
  try {
    const [profileRes, docRes] = await Promise.all([
      usersApi.getProfile().catch(() => null),
      documentsApi.list({ page: 1, page_size: 1 }).catch(() => null),
    ])
    if (profileRes) profile.value = profileRes.data.data as PersonalProfile
    if (docRes) docCount.value = docRes.data.data.total || 0
  } catch { /* ignore */ }

  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  appCount.value = apps.filter((a: any) => a.applicant_email === auth.user?.email).length
  const favs = JSON.parse(localStorage.getItem('favorite_positions') || '[]')
  favCount.value = favs.length
  loading.value = false
}

onMounted(() => { loadData() })

const completeness = computed(() => {
  if (!profile.value) return 0
  const fields = [
    profile.value.name, profile.value.phone, profile.value.city,
    profile.value.intent_job, profile.value.years_of_exp, profile.value.education,
  ]
  return Math.round((fields.filter(Boolean).length / 6) * 100)
})

const pendingCount = computed(() => {
  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  return apps.filter((a: any) => a.applicant_email === auth.user?.email && a.status === 'pending').length
})

const cards = computed(() => [
  {
    icon: SendOutlined,
    title: '我的投递',
    desc: `${appCount.value} 个投递，${pendingCount.value} 个审核中`,
    color: '#2563eb',
    bg: '#eff6ff',
    route: '/personal/applications',
  },
  {
    icon: HeartFilled,
    title: '我的收藏',
    desc: `已收藏 ${favCount.value} 个职位`,
    color: '#ef4444',
    bg: '#fef2f2',
    route: '/personal/favorites',
  },
  {
    icon: FileTextOutlined,
    title: '文档管理',
    desc: `已上传 ${docCount.value} 份文档`,
    color: '#8b5cf6',
    bg: '#f5f3ff',
    route: '/personal/documents',
  },
  {
    icon: IdcardOutlined,
    title: '个人档案',
    desc: `档案完整度 ${completeness.value}%`,
    color: '#10b981',
    bg: '#f0fdf4',
    route: '/personal/profile',
  },
])
</script>

<style scoped>
.profile-header {
  background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
  border-radius: 16px;
  padding: 32px 36px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 24px;
  position: relative;
  overflow: hidden;
}
.header-circle {
  position: absolute;
  border-radius: 50%;
}
.header-circle-1 {
  top: -40px;
  right: -40px;
  width: 160px;
  height: 160px;
  background: rgba(255, 255, 255, 0.08);
}
.header-circle-2 {
  bottom: -30px;
  right: 60px;
  width: 100px;
  height: 100px;
  background: rgba(255, 255, 255, 0.05);
}
.cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.function-card {
  background: #fff;
  border-radius: 14px;
  padding: 24px 28px;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  transition: all 0.25s;
  display: flex;
  align-items: center;
  gap: 18px;
}
.function-card:hover {
  border-color: #bfdbfe;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.08);
  transform: translateY(-2px);
}
.function-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}
</style>
