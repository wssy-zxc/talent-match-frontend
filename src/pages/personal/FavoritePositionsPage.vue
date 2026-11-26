<template>
  <div class="animate-fadeIn">
    <div :style="{ marginBottom: 24 }">
      <a-typography-title :level="3" :style="{ margin: '0 0 4px', fontWeight: 800, color: '#0F172A' }">
        我的收藏
      </a-typography-title>
      <a-typography-text :style="{ color: '#64748B', fontSize: 14 }">
        已收藏 {{ positions.length }} 个职位
      </a-typography-text>
    </div>

    <a-spin :spinning="loading">
      <template v-if="positions.length === 0 && !loading">
        <div :style="{ background: '#fff', borderRadius: 14, padding: '60px 0', border: '1px solid #E2E8F0' }">
          <a-empty description="暂无收藏职位，去发现好职位吧" />
        </div>
      </template>
      <template v-else>
        <div class="positions-grid">
          <div
            v-for="p in positions"
            :key="p.id"
            class="position-card"
            :style="{ '--company-color': getCompanyColor(p.enterprise?.company_name || 'A') }"
            @click="router.push(`/positions/${p.id}`)"
          >
            <!-- Unfavorite button -->
            <a-button
              type="text"
              :style="{
                position: 'absolute', top: 12, right: 12,
                width: 32, height: 32, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }"
              @click.stop="removeFavorite(p.id)"
            >
              <HeartFilled :style="{ color: '#EF4444', fontSize: 16 }" />
            </a-button>

            <!-- Company + Title -->
            <div :style="{ display: 'flex', gap: 12, alignItems: 'flex-start' }">
              <div class="company-logo">
                {{ (p.enterprise?.company_name || '企').charAt(0) }}
              </div>
              <div :style="{ flex: 1, minWidth: 0 }">
                <div :style="{ fontSize: 15, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }">
                  {{ p.title }}
                </div>
                <div v-if="p.salary_min" :style="{ fontSize: 15, fontWeight: 700, color: '#F97316', marginTop: 2 }">
                  {{ formatSalary(p.salary_min, p.salary_max) }}
                </div>
              </div>
            </div>

            <!-- Company name -->
            <div v-if="p.enterprise?.company_name" :style="{ fontSize: 13, color: '#64748B', fontWeight: 500 }">
              <BankOutlined :style="{ marginRight: 5, opacity: 0.5 }" />
              {{ p.enterprise.company_name }}
            </div>

            <!-- Meta info -->
            <div :style="{ display: 'flex', gap: 12, flexWrap: 'wrap' }">
              <span v-if="p.city" class="meta-tag">
                <EnvironmentOutlined :style="{ marginRight: 3 }" />{{ p.city }}
              </span>
              <span v-if="p.experience_years" class="meta-tag">
                <ClockCircleOutlined :style="{ marginRight: 3 }" />{{ p.experience_years }}
              </span>
              <span v-if="p.education_req" class="meta-tag">
                <ReadOutlined :style="{ marginRight: 3 }" />{{ p.education_req }}
              </span>
            </div>

            <!-- Skills -->
            <div v-if="p.requirements?.skills && p.requirements.skills.length > 0" :style="{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }">
              <span
                v-for="s in p.requirements.skills.slice(0, 3)"
                :key="s"
                class="skill-tag"
              >
                {{ s }}
              </span>
              <span v-if="p.requirements.skills.length > 3" :style="{ color: '#94A3B8', fontSize: 11, lineHeight: '18px' }">
                +{{ p.requirements.skills.length - 3 }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  BankOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  ReadOutlined,
  HeartFilled,
} from '@ant-design/icons-vue'
import { positionsApi } from '@/api'
import type { Position } from '@/types'
import { formatSalary, getCompanyColor } from '@/utils'

const router = useRouter()

const loading = ref(true)
const positions = ref<Position[]>([])

onMounted(() => {
  loadFavorites()
})

const loadFavorites = async () => {
  loading.value = true
  const favList: number[] = JSON.parse(localStorage.getItem('favorite_positions') || '[]')
  if (favList.length === 0) {
    positions.value = []
    loading.value = false
    return
  }
  try {
    const res = await positionsApi.list({ page: 1, page_size: 100 })
    const all: Position[] = res.data.data.items
    positions.value = all.filter(p => favList.includes(p.id))
  } catch {
    positions.value = []
  } finally {
    loading.value = false
  }
}

const removeFavorite = (id: number) => {
  const favList: number[] = JSON.parse(localStorage.getItem('favorite_positions') || '[]')
  const next = favList.filter(fid => fid !== id)
  localStorage.setItem('favorite_positions', JSON.stringify(next))
  positions.value = positions.value.filter(p => p.id !== id)
}
</script>

<style scoped>
.positions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.position-card {
  background: #fff;
  border-radius: 14px;
  padding: 20px;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
}
.position-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--company-color) 25%, transparent);
}
.company-logo {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  flex-shrink: 0;
  background: color-mix(in srgb, var(--company-color) 8%, transparent);
  border: 1.5px solid color-mix(in srgb, var(--company-color) 18%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 700;
  color: var(--company-color);
}
.meta-tag {
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
  background: #F1F5F9;
  color: #475569;
  font-weight: 500;
}
.skill-tag {
  padding: 2px 8px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--company-color) 7%, transparent);
  color: var(--company-color);
  font-size: 11px;
  font-weight: 500;
}
</style>
