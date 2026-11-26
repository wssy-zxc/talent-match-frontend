<template>
  <div style="background: #F8FAFC; min-height: calc(100vh - 64px)">
    <div style="max-width: 1060px; margin: 0 auto; padding: 0 24px 48px">
      <!-- Back -->
      <div style="padding: 16px 0">
        <a-button type="text" @click="router.back()" style="font-weight: 500; color: #94A3B8; padding: 0 4px">
          <ArrowLeftOutlined /> 返回
        </a-button>
      </div>

      <!-- Loading -->
      <div v-if="loading" style="display: flex; justify-content: center; align-items: center; min-height: 400px">
        <a-spin size="large" />
      </div>

      <!-- Not Found -->
      <a-empty v-else-if="!position" description="职位不存在" style="margin-top: 100px" />

      <!-- Main Layout -->
      <div v-else style="display: flex; gap: 20px; align-items: flex-start">
        <!-- Left: Main Content -->
        <div style="flex: 1; min-width: 0">
          <!-- Header -->
          <div style="margin-bottom: 20px">
            <div style="display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap">
              <a-typography-title :level="2" style="margin: 0; font-weight: 800; color: #0F172A; font-size: 26px">
                {{ position.title }}
              </a-typography-title>
              <span v-if="position.salary_min" style="font-size: 22px; font-weight: 800; color: #F97316">
                {{ formatSalary(position.salary_min, position.salary_max) }}
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px; margin-top: 8px; color: #64748B; font-size: 14px">
              <span style="color: #3B82F6; font-weight: 500">{{ companyName }}</span>
              <template v-if="position.city">
                <span style="color: #CBD5E1; margin: 0 2px">|</span>
                <span>{{ position.city }}</span>
              </template>
            </div>
          </div>

          <!-- Job Description -->
          <div style="background: #fff; border-radius: 14px; padding: 24px 28px; margin-bottom: 14px; border: 1px solid #E2E8F0">
            <a-typography-title :level="4" style="margin: 0 0 16px; font-weight: 700; color: #0F172A; font-size: 17px">
              职位描述
            </a-typography-title>

            <template v-if="descLines.length > 0">
              <div style="font-size: 14px; color: #374151; line-height: 2; white-space: pre-line">
                {{ displayLines.join('\n') }}
              </div>
              <a-button v-if="shouldTruncate" type="link" @click="descExpanded = !descExpanded" style="padding: 0; margin-top: 8px; font-weight: 500; font-size: 13px; height: auto">
                <template v-if="descExpanded"><UpOutlined style="margin-right: 4px" />收起</template>
                <template v-else><DownOutlined style="margin-right: 4px" />展开</template>
              </a-button>
            </template>
            <a-typography-text v-else type="secondary">暂无职位描述</a-typography-text>

            <!-- Skills -->
            <div v-if="skills.length > 0" style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #F1F5F9; display: flex; gap: 8px; flex-wrap: wrap">
              <span v-for="s in skills" :key="s" style="padding: 5px 14px; border-radius: 20px; background: #F8FAFC; color: #475569; font-size: 13px; font-weight: 500; border: 1px solid #E2E8F0">
                {{ s }}
              </span>
            </div>

            <!-- Actions -->
            <div style="display: flex; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #F1F5F9">
              <a-button v-if="applied" icon="" disabled style="height: 40px; border-radius: 10px; font-weight: 600; padding: 0 28px; font-size: 14px; background: #F0FDF4; color: #16A34A; border-color: #BBF7D0">
                <CheckCircleOutlined /> 已投递
              </a-button>
              <a-button v-else type="primary" :loading="applying" @click="handleApply" style="height: 40px; border-radius: 10px; font-weight: 600; padding: 0 28px; font-size: 14px; box-shadow: 0 4px 14px rgba(37,99,235,0.3)">
                <SendOutlined /> {{ applying ? '投递中...' : '投递简历' }}
              </a-button>
              <a-button @click="toggleFavorite" :style="{
                height: '40px', borderRadius: 10, fontWeight: 500, padding: '0 20px',
                ...(favorited ? { background: '#FEF2F2', borderColor: '#FECACA', color: '#EF4444' } : {}),
              }">
                <HeartFilled v-if="favorited" style="color: #EF4444" />
                <HeartOutlined v-else />
                {{ favorited ? '已收藏' : '收藏' }}
              </a-button>
            </div>
          </div>
        </div>

        <!-- Right: Company Sidebar -->
        <div style="width: 280px; flex-shrink: 0; background: #fff; border-radius: 14px; padding: 24px; border: 1px solid #E2E8F0; position: sticky; top: 80px">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #F1F5F9">
            <div style="width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #EFF6FF, #DBEAFE); display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; color: #2563EB">
              {{ (companyName || '企').charAt(0) }}
            </div>
            <div>
              <div style="font-weight: 700; font-size: 15px; color: #0F172A">{{ companyName }}</div>
              <div v-if="position.enterprise?.industry" style="font-size: 12px; color: #94A3B8; margin-top: 2px">
                {{ position.enterprise.industry }}
              </div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px">
            <div style="display: flex; align-items: center; gap: 10px">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: #F0FDF4; display: flex; align-items: center; justify-content: center; color: #16A34A; font-size: 14px; flex-shrink: 0">
                <EnvironmentOutlined />
              </div>
              <div>
                <div style="font-size: 11px; color: #94A3B8">所在城市</div>
                <div style="font-weight: 600; font-size: 13px; color: #374151">{{ position.enterprise?.city || position.city || '-' }}</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: #EFF6FF; display: flex; align-items: center; justify-content: center; color: #2563EB; font-size: 14px; flex-shrink: 0">
                <ClockCircleOutlined />
              </div>
              <div>
                <div style="font-size: 11px; color: #94A3B8">经验要求</div>
                <div style="font-weight: 600; font-size: 13px; color: #374151">{{ position.experience_years || '不限' }}</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px">
              <div style="width: 32px; height: 32px; border-radius: 8px; background: #F5F3FF; display: flex; align-items: center; justify-content: center; color: #7C3AED; font-size: 14px; flex-shrink: 0">
                <ReadOutlined />
              </div>
              <div>
                <div style="font-size: 11px; color: #94A3B8">学历要求</div>
                <div style="font-weight: 600; font-size: 13px; color: #374151">{{ position.education_req || '不限' }}</div>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; margin-top: 18px; padding-top: 16px; border-top: 1px solid #F1F5F9; flex-wrap: wrap">
            <span style="padding: 4px 12px; border-radius: 20px; background: #F0FDF4; color: #16A34A; font-size: 12px; font-weight: 500; border: 1px solid #BBF7D0">已上线</span>
            <span style="padding: 4px 12px; border-radius: 20px; background: #EFF6FF; color: #2563EB; font-size: 12px; font-weight: 500; border: 1px solid #BFDBFE">24h回复率高</span>
          </div>
        </div>
      </div>

      <!-- Similar Positions -->
      <div v-if="similar.length > 0" style="margin-top: 28px">
        <a-typography-title :level="4" style="margin: 0 0 16px; font-weight: 700; color: #0F172A; font-size: 17px">
          相似职位推荐
        </a-typography-title>

        <div style="display: flex; gap: 12px; overflow: auto">
          <div
            v-for="p in similar"
            :key="p.id"
            @click="router.push(`/positions/${p.id}`)"
            class="similar-card"
          >
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px">
              <a-typography-text style="font-size: 15px; font-weight: 700; color: #0F172A; flex: 1; margin-right: 8px" :ellipsis="true">
                {{ p.title }}
              </a-typography-text>
              <span v-if="p.salary_min" style="font-size: 14px; font-weight: 700; color: #F97316; white-space: nowrap; flex-shrink: 0">
                {{ formatSalary(p.salary_min, p.salary_max) }}
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px; color: #94A3B8; font-size: 12px">
              <span style="color: #3B82F6; font-weight: 500">{{ p.enterprise?.company_name }}</span>
              <template v-if="p.city">
                <span style="color: #E2E8F0">|</span>
                <span>{{ p.city }}</span>
              </template>
              <template v-if="p.experience_years">
                <span style="color: #E2E8F0">|</span>
                <span>{{ p.experience_years }}</span>
              </template>
            </div>
            <div v-if="p.requirements?.skills?.length" style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px">
              <span v-for="s in p.requirements.skills.slice(0, 4)" :key="s" style="padding: 3px 10px; border-radius: 6px; background: #F8FAFC; color: #64748B; font-size: 11px; font-weight: 500; border: 1px solid #E2E8F0">
                {{ s }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import {
  EnvironmentOutlined, ClockCircleOutlined, ReadOutlined,
  ArrowLeftOutlined, HeartOutlined, HeartFilled, SendOutlined,
  DownOutlined, UpOutlined, CheckCircleOutlined,
} from '@ant-design/icons-vue'
import { positionsApi, usersApi } from '@/api'
import { useAuthStore } from '@/stores/authStore'
import type { Position } from '@/types'
import { formatSalary } from '@/utils'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const loading = ref(true)
const position = ref<Position | null>(null)
const similar = ref<Position[]>([])
const descExpanded = ref(false)
const applied = ref(false)
const favorited = ref(false)
const applying = ref(false)

const id = computed(() => route.params.id as string)
const skills = computed(() => position.value?.requirements?.skills || [])
const companyName = computed(() => position.value?.enterprise?.company_name || '')
const descLines = computed(() => {
  const raw = position.value?.responsibilities
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string' && raw) return [raw]
  return []
})
const shouldTruncate = computed(() => descLines.value.length > 4)
const displayLines = computed(() => descExpanded.value ? descLines.value : descLines.value.slice(0, 4))

function loadAppliedFavorited() {
  if (!id.value || !auth.isLoggedIn()) {
    applied.value = false
    favorited.value = false
    return
  }
  const numId = Number(id.value)
  const applications: any[] = JSON.parse(localStorage.getItem('applications') || '[]')
  const favList: number[] = JSON.parse(localStorage.getItem('favorite_positions') || '[]')
  applied.value = applications.some(a => a.position_id === numId && a.applicant_email === auth.user?.email && a.status !== 'rejected')
  favorited.value = favList.includes(numId)
}

async function fetchPosition() {
  if (!id.value) return
  window.scrollTo(0, 0)
  loading.value = true
  const numId = Number(id.value)
  try {
    const r = await positionsApi.list({ page: 1, page_size: 100 })
    const items: Position[] = r.data.data.items
    position.value = items.find(p => p.id === numId) || null
    similar.value = items.filter(p => p.id !== numId).slice(0, 3)
  } catch {
    position.value = null
  } finally {
    loading.value = false
  }
}

watch(id, () => {
  loadAppliedFavorited()
  fetchPosition()
}, { immediate: true })

function toggleFavorite() {
  if (!auth.isLoggedIn()) {
    Modal.confirm({
      title: '请先登录',
      content: '收藏职位需要先登录账号，是否前往登录？',
      okText: '去登录',
      cancelText: '取消',
      onOk: () => router.push('/login'),
    })
    return
  }
  const numId = Number(id.value)
  const favList: number[] = JSON.parse(localStorage.getItem('favorite_positions') || '[]')
  if (favorited.value) {
    localStorage.setItem('favorite_positions', JSON.stringify(favList.filter(fid => fid !== numId)))
    favorited.value = false
    message.success('已取消收藏')
  } else {
    favList.push(numId)
    localStorage.setItem('favorite_positions', JSON.stringify(favList))
    favorited.value = true
    message.success('收藏成功，可在"我的收藏"中查看')
  }
}

function handleApply() {
  if (!auth.isLoggedIn()) {
    Modal.confirm({
      title: '请先登录',
      content: '投递简历需要先登录账号，是否前往登录？',
      okText: '去登录',
      cancelText: '取消',
      onOk: () => router.push('/login'),
    })
    return
  }
  if (applied.value) {
    message.info('您已经投递过该职位了')
    return
  }
  Modal.confirm({
    title: '确认投递简历',
    content: () => {
      return [
        `即将向 ${position.value?.enterprise?.company_name} 投递您的简历`,
      ]
    },
    okText: '确认投递',
    cancelText: '再想想',
    onOk: async () => {
      applying.value = true
      await new Promise(r => setTimeout(r, 800))
      const numId = Number(id.value)
      let profileData: any = {}
      try {
        const res = await usersApi.getProfile()
        profileData = res.data.data || {}
      } catch { /* ignore */ }
      const applications: any[] = JSON.parse(localStorage.getItem('applications') || '[]')
      applications.push({
        id: Date.now(),
        position_id: numId,
        position_title: position.value?.title,
        company_name: position.value?.enterprise?.company_name,
        applicant_email: auth.user?.email || 'unknown',
        applicant_name: profileData.name || auth.user?.email?.split('@')[0] || '求职者',
        status: 'pending',
        created_at: new Date().toISOString(),
        resume: {
          phone: profileData.phone || '',
          city: profileData.city || '',
          years_of_exp: profileData.years_of_exp ?? null,
          education: profileData.education || '',
          school: '',
          major: '',
          skills: profileData.skills || [],
          summary: profileData.summary || '',
          experience: [],
        },
      })
      localStorage.setItem('applications', JSON.stringify(applications))
      applied.value = true
      applying.value = false
      message.success('简历投递成功！HR会尽快查看您的简历')
    },
  })
}
</script>

<style scoped>
.similar-card {
  flex: 1 1 0;
  min-width: 240px;
  background: #fff;
  border-radius: 14px;
  padding: 20px 22px;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.similar-card:hover {
  border-color: #BFDBFE;
  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.08);
  transform: translateY(-2px);
}
</style>
