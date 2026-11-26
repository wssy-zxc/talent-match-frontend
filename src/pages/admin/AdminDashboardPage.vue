<template>
  <div class="animate-fadeIn">
    <!-- Welcome Banner -->
    <div class="dashboard-welcome">
      <div style="position: relative; z-index: 1">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
          <BarChartOutlined style="font-size: 20px; color: #2563EB" />
          <span style="font-size: 13px; color: #64748B; font-weight: 500">管理后台</span>
        </div>
        <a-typography-title :level="3" style="margin-bottom: 6px; font-weight: 700">仪表盘</a-typography-title>
        <p class="welcome-subtitle">平台运营数据概览</p>
      </div>
    </div>

    <a-spin v-if="loading" size="large" style="display: block; margin: 100px auto" />

    <template v-else>
      <!-- Top Stat Cards -->
      <a-row :gutter="[16, 16]">
        <a-col v-for="item in statCards" :key="item.key" :xs="12" :sm="6">
          <div :class="['stat-card-enhanced', item.accent]" style="padding: 20px">
            <div style="display: flex; align-items: center; gap: 14px">
              <div :class="['icon-wrapper', item.iconClass]" style="width: 44px; height: 44px; border-radius: 12px; margin: 0; font-size: 20px">
                <component :is="item.icon" />
              </div>
              <div>
                <a-typography-text style="color: #64748B; font-size: 12px; display: block">{{ item.label }}</a-typography-text>
                <div style="font-size: 24px; font-weight: 800; color: #0F172A; margin-top: 2px">
                  {{ (dashboard as any)?.[item.key] ?? 0 }}
                </div>
              </div>
            </div>
          </div>
        </a-col>
      </a-row>

      <!-- Chart -->
      <a-card class="section-card" style="margin-top: 20px">
        <template #title>
          <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
            <BarChartOutlined style="color: #2563EB" /> 用户增长趋势
          </span>
        </template>
        <div ref="chartRef" style="height: 320px" />
      </a-card>

      <!-- Bottom Stat Cards -->
      <a-row :gutter="[16, 16]" style="margin-top: 20px">
        <a-col v-for="item in bottomCards" :key="item.key" :xs="12">
          <div :class="['stat-card-enhanced', item.accent]" style="padding: 20px">
            <div style="display: flex; align-items: center; gap: 14px">
              <div :class="['icon-wrapper', item.iconClass]" style="width: 44px; height: 44px; border-radius: 12px; margin: 0; font-size: 20px">
                <component :is="item.icon" />
              </div>
              <div>
                <a-typography-text style="color: #64748B; font-size: 12px; display: block">{{ item.label }}</a-typography-text>
                <div style="font-size: 24px; font-weight: 800; color: #0F172A; margin-top: 2px">
                  {{ (dashboard as any)?.[item.key] ?? 0 }}
                </div>
              </div>
            </div>
          </div>
        </a-col>
      </a-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, h } from 'vue'
import * as echarts from 'echarts'
import {
  TeamOutlined, UserOutlined, ShopOutlined,
  UnorderedListOutlined, FileTextOutlined, NodeIndexOutlined,
  BarChartOutlined,
} from '@ant-design/icons-vue'
import { adminApi } from '@/api'
import type { Dashboard } from '@/types'

const loading = ref(true)
const dashboard = ref<Dashboard | null>(null)
const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const statCards = [
  { key: 'total_users', label: '总用户', icon: h(TeamOutlined), iconClass: 'icon-blue', accent: 'accent-blue' },
  { key: 'total_personal', label: '个人用户', icon: h(UserOutlined), iconClass: 'icon-cyan', accent: 'accent-cyan' },
  { key: 'total_enterprise', label: '企业用户', icon: h(ShopOutlined), iconClass: 'icon-purple', accent: 'accent-purple' },
  { key: 'total_positions', label: '职位数', icon: h(UnorderedListOutlined), iconClass: 'icon-green', accent: 'accent-green' },
]

const bottomCards = [
  { key: 'total_documents', label: '总文档数', icon: h(FileTextOutlined), iconClass: 'icon-orange', accent: 'accent-orange' },
  { key: 'total_matches', label: '总匹配数', icon: h(NodeIndexOutlined), iconClass: 'icon-pink', accent: 'accent-pink' },
]

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#E2E8F0',
      textStyle: { color: '#1E293B', fontSize: 13 },
      borderRadius: 8,
      shadowBlur: 12,
      shadowColor: 'rgba(0,0,0,0.06)',
    },
    grid: { top: 20, right: 20, bottom: 30, left: 50 },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: '#E2E8F0' } },
      axisLabel: { color: '#64748B' },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLabel: { color: '#64748B' },
    },
    series: [{
      type: 'line',
      smooth: true,
      data: [120, 200, 350, 500, 780, dashboard.value?.total_users || 1000],
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(37,99,235,0.15)' },
            { offset: 1, color: 'rgba(37,99,235,0.02)' },
          ],
        },
      },
      lineStyle: { color: '#2563EB', width: 3 },
      itemStyle: { color: '#2563EB' },
      symbol: 'circle',
      symbolSize: 8,
    }],
  })
}

onMounted(async () => {
  try {
    const r = await adminApi.dashboard()
    dashboard.value = r.data.data
  } catch { /* ignore */ }
  finally { loading.value = false }
  setTimeout(initChart, 100)
})

onUnmounted(() => {
  chartInstance?.dispose()
})
</script>
