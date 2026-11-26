<template>
  <div class="animate-fadeIn" style="background: #F8FAFC; min-height: calc(100vh - 64px)">
    <!-- Hero Section -->
    <div style="background: linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 50%, #F0FDF4 100%); padding: 48px 24px 40px; text-align: center">
      <a-typography-title
        :level="1"
        style="margin: 0 0 8px; font-weight: 800; font-size: 32px; background: linear-gradient(135deg, #1E40AF, #7C3AED); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text"
      >
        海量岗位，精准匹配
      </a-typography-title>
      <a-typography-text style="color: #64748B; font-size: 16px; display: block; margin-bottom: 24px">
        探索数百个优质职位，找到最适合你的工作机会
      </a-typography-text>

      <!-- Search Bar -->
      <div style="max-width: 680px; margin: 0 auto; display: flex; gap: 10px; background: #fff; border-radius: 16px; padding: 8px; box-shadow: 0 4px 24px rgba(0,0,0,0.06); border: 1px solid #E2E8F0">
        <a-input
          v-model:value="keywordInput"
          :prefix="h(SearchOutlined, { style: { color: '#94A3B8' } })"
          placeholder="搜索职位名称、公司"
          :bordered="false"
          style="flex: 1; border-radius: 10px; font-size: 14px"
          size="large"
          @press-enter="updateParams({ keyword: keywordInput })"
        />
        <a-select
          v-model:value="cityInput"
          placeholder="全部城市"
          allow-clear
          :bordered="false"
          :options="cityOptions"
          style="width: 120px; border-radius: 10px"
          size="large"
          @change="(v: string | undefined) => updateParams({ city: v || '' })"
        />
        <a-button
          type="primary"
          size="large"
          @click="updateParams({ keyword: keywordInput })"
          style="border-radius: 12px; font-weight: 600; padding: 0 28px; height: 44px"
        >
          <template #icon><SearchOutlined /></template>
          搜索
        </a-button>
      </div>

      <!-- Hot Tags -->
      <div style="max-width: 680px; margin: 16px auto 0; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap">
        <span style="font-size: 13px; color: #94A3B8; line-height: 28px">热门搜索：</span>
        <span
          v-for="tag in hotTags"
          :key="tag"
          class="hot-tag"
          @click="updateParams({ keyword: tag })"
        >
          {{ tag }}
        </span>
      </div>
    </div>

    <!-- Filter Section -->
    <div style="max-width: 1100px; margin: 0 auto; padding: 0 24px; transform: translateY(-20px)">
      <div style="background: #fff; border-radius: 16px; padding: 20px 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); border: 1px solid #E2E8F0">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #F1F5F9">
          <FilterOutlined style="color: #3B82F6; font-size: 15px" />
          <span style="font-size: 15px; font-weight: 700; color: #0F172A">筛选条件</span>
          <span
            v-if="experience || education || salaryRange"
            style="font-size: 12px; color: #94A3B8; cursor: pointer; margin-left: auto; padding: 2px 8px; border-radius: 4px; background: #F8FAFC; border: 1px solid #E2E8F0"
            @click="clearFilters"
          >
            清除全部
          </span>
        </div>

        <!-- Work Experience -->
        <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px">
          <span style="font-size: 13px; color: #64748B; font-weight: 500; width: 72px; flex-shrink: 0; line-height: 32px">工作经验</span>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <a-tag
              v-for="opt in experienceOptions"
              :key="opt"
              :class="{ 'filter-tag-active': experience === (opt === '不限' ? '' : opt) }"
              class="filter-tag"
              @click="updateParams({ experience: opt === '不限' ? '' : opt })"
            >
              {{ opt }}
            </a-tag>
          </div>
        </div>

        <!-- Education -->
        <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px">
          <span style="font-size: 13px; color: #64748B; font-weight: 500; width: 72px; flex-shrink: 0; line-height: 32px">学历要求</span>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <a-tag
              v-for="opt in educationOptions"
              :key="opt"
              :class="{ 'filter-tag-active': education === (opt === '不限' ? '' : opt) }"
              class="filter-tag"
              @click="updateParams({ education: opt === '不限' ? '' : opt })"
            >
              {{ opt }}
            </a-tag>
          </div>
        </div>

        <!-- Salary Range -->
        <div style="display: flex; align-items: flex-start; gap: 12px">
          <span style="font-size: 13px; color: #64748B; font-weight: 500; width: 72px; flex-shrink: 0; line-height: 32px">薪资范围</span>
          <div style="display: flex; gap: 8px; flex-wrap: wrap">
            <a-tag
              v-for="opt in salaryFilterOptions"
              :key="opt"
              :class="{ 'filter-tag-active': salaryRange === (opt === '不限' ? '' : opt) }"
              class="filter-tag"
              @click="updateParams({ salary: opt === '不限' ? '' : opt })"
            >
              {{ opt }}
            </a-tag>
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div style="max-width: 1100px; margin: 0 auto; padding: 32px 24px 48px">
      <a-spin :spinning="loading">
        <template v-if="positions.length === 0 && !loading">
          <div style="background: #fff; border-radius: 16px; padding: 60px 0; border: 1px solid #E2E8F0">
            <a-empty description="暂无匹配职位" />
          </div>
        </template>
        <template v-else>
          <!-- 精选岗位 -->
          <div style="margin-bottom: 32px">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <span style="font-size: 20px">🔥</span>
              <span style="font-size: 18px; font-weight: 700; color: #0F172A">精选岗位</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px">
              <div
                v-for="p in hotPositions"
                :key="p.id"
                class="position-card"
                @click="router.push(`/positions/${p.id}`)"
              >
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px">
                  <span style="font-size: 15px; font-weight: 700; color: #0F172A; flex: 1; margin-right: 8px">{{ p.title }}</span>
                  <span v-if="p.salary_min" style="font-size: 14px; font-weight: 700; color: #F97316; white-space: nowrap">{{ formatSalary(p.salary_min, p.salary_max) }}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px; color: #94A3B8; font-size: 12px; margin-bottom: 10px">
                  <span style="color: #3B82F6; font-weight: 500">{{ p.enterprise?.company_name }}</span>
                  <span v-if="p.city" style="color: #E2E8F0">|</span>
                  <span v-if="p.city">{{ p.city }}</span>
                </div>
                <div v-if="p.requirements?.skills?.length" style="display: flex; gap: 6px; flex-wrap: wrap">
                  <span v-for="s in p.requirements.skills.slice(0, 3)" :key="s" style="padding: 3px 10px; border-radius: 6px; background: #F8FAFC; color: #64748B; font-size: 11px; font-weight: 500; border: 1px solid #E2E8F0">{{ s }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 最新岗位 -->
          <div style="margin-bottom: 32px">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <span style="font-size: 20px">✨</span>
              <span style="font-size: 18px; font-weight: 700; color: #0F172A">最新岗位</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px">
              <div
                v-for="p in newPositions"
                :key="p.id"
                class="position-card"
                @click="router.push(`/positions/${p.id}`)"
              >
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px">
                  <span style="font-size: 15px; font-weight: 700; color: #0F172A; flex: 1; margin-right: 8px">{{ p.title }}</span>
                  <span v-if="p.salary_min" style="font-size: 14px; font-weight: 700; color: #F97316; white-space: nowrap">{{ formatSalary(p.salary_min, p.salary_max) }}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px; color: #94A3B8; font-size: 12px; margin-bottom: 10px">
                  <span style="color: #3B82F6; font-weight: 500">{{ p.enterprise?.company_name }}</span>
                  <span v-if="p.city" style="color: #E2E8F0">|</span>
                  <span v-if="p.city">{{ p.city }}</span>
                </div>
                <div v-if="p.requirements?.skills?.length" style="display: flex; gap: 6px; flex-wrap: wrap">
                  <span v-for="s in p.requirements.skills.slice(0, 3)" :key="s" style="padding: 3px 10px; border-radius: 6px; background: #F8FAFC; color: #64748B; font-size: 11px; font-weight: 500; border: 1px solid #E2E8F0">{{ s }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </a-spin>

      <div v-if="total > 20" style="text-align: center; padding: 24px 0 16px">
        <a-pagination
          :current="page"
          :total="total"
          :page-size="20"
          :show-size-changer="false"
          @change="(p: number) => updateParams({ page: String(p) })"
        />
      </div>
    </div>

    <!-- Detail Drawer -->
    <a-drawer
      v-model:open="drawerOpen"
      :width="560"
      placement="right"
      :closable="false"
      :body-style="{ padding: 0 }"
    >
      <template v-if="!selectedPosition">
        <a-empty description="职位不存在" style="margin-top: 100px" />
      </template>
      <template v-else>
        <div style="padding: 24px">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px">
            <a-typography-title :level="4" style="margin: 0; font-weight: 700">{{ selectedPosition.title }}</a-typography-title>
            <span v-if="selectedPosition.salary_min" style="font-size: 18px; font-weight: 800; color: #F97316">{{ formatSalary(selectedPosition.salary_min, selectedPosition.salary_max) }}</span>
          </div>
          <div style="display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap">
            <a-tag v-if="selectedPosition.city" color="blue">{{ selectedPosition.city }}</a-tag>
            <a-tag v-if="selectedPosition.experience_years" color="cyan">{{ selectedPosition.experience_years }}</a-tag>
            <a-tag v-if="selectedPosition.education_req" color="purple">{{ selectedPosition.education_req }}</a-tag>
          </div>
          <div style="font-size: 13px; color: #374151; line-height: 1.8; margin-bottom: 16px">{{ selectedPosition.enterprise?.company_name }}</div>
          <div v-if="selectedPosition.requirements?.skills?.length" style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px">
            <a-tag v-for="s in selectedPosition.requirements.skills" :key="s">{{ s }}</a-tag>
          </div>
          <a-button type="primary" block @click="router.push(`/positions/${selectedPosition.id}`)" style="height: 40px; border-radius: 10px; font-weight: 600">查看详情</a-button>
        </div>
      </template>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { SearchOutlined, FilterOutlined } from '@ant-design/icons-vue'
import { positionsApi } from '@/api'
import type { Position } from '@/types'
import { formatSalary, getCompanyColor } from '@/utils'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const positions = ref<Position[]>([])
const total = ref(0)
const drawerOpen = ref(false)
const selectedPosition = ref<Position | null>(null)

const keywordInput = ref((route.query.keyword as string) || '')
const cityInput = ref<string | undefined>((route.query.city as string) || undefined)

const page = computed(() => Number(route.query.page) || 1)
const keyword = computed(() => (route.query.keyword as string) || '')
const city = computed(() => (route.query.city as string) || '')
const experience = computed(() => (route.query.experience as string) || '')
const education = computed(() => (route.query.education as string) || '')
const salaryRange = computed(() => (route.query.salary as string) || '')

const salaryOptions: Record<string, [number, number]> = {
  '0-5K': [0, 5000],
  '5-10K': [5000, 10000],
  '10-20K': [10000, 20000],
  '20-50K': [20000, 50000],
  '50K+': [50000, 0],
}

const cityOptions = ['北京', '上海', '深圳', '杭州', '广州'].map(c => ({ label: c, value: c }))
const hotTags = ['前端开发', '产品经理', 'Java', 'Python', 'UI设计', '数据分析', '运营']
const experienceOptions = ['不限', '应届生', '1-3年', '3-5年', '5-10年', '10年以上']
const educationOptions = ['不限', '大专', '本科', '硕士', '博士']
const salaryFilterOptions = ['不限', '0-5K', '5-10K', '10-20K', '20-50K', '50K+']

const fetchData = async () => {
  loading.value = true
  try {
    const params: Record<string, unknown> = { page: page.value, page_size: 20, keyword: keyword.value, city: city.value || undefined }
    if (experience.value) params.experience_years = experience.value
    if (education.value) params.education_req = education.value
    if (salaryRange.value && salaryOptions[salaryRange.value]) {
      params.salary_min = salaryOptions[salaryRange.value][0] || undefined
      params.salary_max = salaryOptions[salaryRange.value][1] || undefined
    }
    const res = await positionsApi.list(params as any)
    const d = res.data.data
    positions.value = d.items
    total.value = d.pagination.total
  } catch {
    positions.value = []
  } finally {
    loading.value = false
  }
}

watch(
  [page, keyword, city, experience, education, salaryRange],
  () => { fetchData() },
  { immediate: true }
)

const updateParams = (updates: Record<string, string>) => {
  const next = { ...route.query }
  Object.entries(updates).forEach(([k, v]) => {
    if (v) next[k] = v
    else delete next[k]
  })
  if (updates.page === undefined) next.page = '1'
  router.replace({ query: next })
}

const clearFilters = () => {
  const next = { ...route.query }
  delete next.experience
  delete next.education
  delete next.salary
  next.page = '1'
  router.replace({ query: next })
}

const hotPositions = computed(() => positions.value.slice(0, Math.min(positions.value.length, 8)))
const newPositions = computed(() => positions.value.slice(0, Math.min(positions.value.length, 12)))

const openDetail = (id: number) => {
  selectedPosition.value = positions.value.find(p => p.id === id) || null
  drawerOpen.value = true
}
</script>

<style scoped>
.hot-tag {
  padding: 3px 12px;
  border-radius: 14px;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.7);
  color: #475569;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.2s;
}
.hot-tag:hover {
  border-color: #3B82F6;
  color: #3B82F6;
  background: #fff;
}
.filter-tag {
  border-radius: 6px !important;
  font-size: 13px !important;
  padding: 4px 14px !important;
  cursor: pointer;
  border: 1px solid #E2E8F0 !important;
  background: #fff !important;
  color: #475569 !important;
  transition: all 0.2s;
}
.filter-tag-active {
  background: #EFF6FF !important;
  color: #2563EB !important;
  border-color: transparent !important;
}
.position-card {
  background: #fff;
  border-radius: 14px;
  padding: 18px 20px;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.position-card:hover {
  border-color: #BFDBFE;
  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.08);
  transform: translateY(-2px);
}
</style>
