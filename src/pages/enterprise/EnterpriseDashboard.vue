<template>
  <div class="animate-fadeIn">
    <!-- Welcome Banner -->
    <div class="dashboard-welcome">
      <div class="welcome-inner">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
            <ShopOutlined style="font-size: 20px; color: #2563EB" />
            <span style="font-size: 13px; color: #64748B; font-weight: 500">管理中心</span>
          </div>
          <a-typography-title :level="3" style="margin-bottom: 6px; font-weight: 700">
            欢迎回来，{{ auth.user?.email?.split('@')[0] }}
          </a-typography-title>
          <p class="welcome-subtitle">管理您的职位和候选人推荐</p>
        </div>
        <a-button
          type="primary"
          @click="router.push('/enterprise/positions/new')"
          style="height: 42px; padding: 0 24px; font-size: 14px; font-weight: 600; border-radius: 10px; flex-shrink: 0"
        >
          <template #icon><PlusOutlined /></template>
          发布新职位
        </a-button>
      </div>
    </div>

    <!-- Stat Cards -->
    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :sm="12">
        <div class="stat-card-enhanced accent-blue" style="padding: 22px 24px">
          <div style="display: flex; align-items: center; gap: 16px">
            <div class="icon-wrapper icon-blue" style="width: 48px; height: 48px; border-radius: 12px; margin: 0; font-size: 22px">
              <UnorderedListOutlined />
            </div>
            <div>
              <a-typography-text style="color: #64748B; font-size: 13px; display: block">发布职位</a-typography-text>
              <div style="margin-top: 4px">
                <span style="font-size: 28px; font-weight: 800; color: #0F172A">{{ positions.length }}</span>
              </div>
              <a-typography-text style="color: #94A3B8; font-size: 12px; margin-top: 4px; display: block">
                累计发布的职位数
              </a-typography-text>
            </div>
          </div>
        </div>
      </a-col>
      <a-col :xs="24" :sm="12">
        <div class="stat-card-enhanced accent-green" style="padding: 22px 24px">
          <div style="display: flex; align-items: center; gap: 16px">
            <div class="icon-wrapper icon-green" style="width: 48px; height: 48px; border-radius: 12px; margin: 0; font-size: 22px">
              <CheckCircleOutlined />
            </div>
            <div>
              <a-typography-text style="color: #64748B; font-size: 13px; display: block">招聘中</a-typography-text>
              <div style="margin-top: 4px">
                <span style="font-size: 28px; font-weight: 800; color: #16A34A">{{ activeCount }}</span>
              </div>
              <a-typography-text style="color: #94A3B8; font-size: 12px; margin-top: 4px; display: block">
                当前活跃的职位
              </a-typography-text>
            </div>
          </div>
        </div>
      </a-col>
    </a-row>

    <!-- Positions List -->
    <a-card
      class="section-card"
    >
      <template #title>
        <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
          <FireOutlined style="color: #2563EB" />
          职位概览
        </span>
      </template>
      <template #extra>
        <a-button type="link" @click="router.push('/enterprise/positions')" style="font-weight: 500">
          管理职位 <ArrowRightOutlined />
        </a-button>
      </template>

      <a-list :data-source="positions">
        <template #renderItem="{ item }">
          <a-list-item
            class="dashboard-list-item"
          >
            <a-list-item-meta>
              <template #title>
                <a-space>
                  <span style="font-weight: 600; color: #1E293B">{{ item.title }}</span>
                  <a-tag
                    :color="item.status === 1 ? 'green' : 'default'"
                    style="border-radius: 6px"
                  >
                    {{ item.status === 1 ? '招聘中' : '已关闭' }}
                  </a-tag>
                </a-space>
              </template>
              <template #description>
                <span style="color: #94A3B8; font-size: 13px">
                  {{ [item.city, item.experience_years].filter(Boolean).join(' · ') || '暂无信息' }}
                </span>
              </template>
            </a-list-item-meta>
            <template #actions>
              <a-button
                type="link"
                @click.stop="router.push(`/enterprise/recommendations/${item.id}`)"
                style="font-weight: 500"
              >
                查看推荐 <ArrowRightOutlined />
              </a-button>
            </template>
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
  UnorderedListOutlined, CheckCircleOutlined, PlusOutlined,
  ArrowRightOutlined, ShopOutlined, FireOutlined,
} from '@ant-design/icons-vue'
import { positionsApi } from '@/api'
import { useAuthStore } from '@/stores/authStore'
import type { Position } from '@/types'

const router = useRouter()
const auth = useAuthStore()
const positions = ref<Position[]>([])

onMounted(() => {
  positionsApi.mine({ page: 1, page_size: 5 })
    .then(r => { positions.value = r.data.data.items })
    .catch(() => {})
})

const activeCount = computed(() => positions.value.filter(p => p.status === 1).length)
</script>

<style scoped>
.welcome-inner {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
