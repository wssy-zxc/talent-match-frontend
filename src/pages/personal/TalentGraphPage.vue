<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon purple"><NodeIndexOutlined /></div>
        <div class="page-header-text">
          <h3>能力图谱</h3>
          <div class="page-header-subtitle">基于 AI 解析生成的能力评估与可视化</div>
        </div>
      </div>
    </div>

    <a-spin v-if="loading" size="large" style="display: block; margin: 100px auto" />
    <a-empty v-else-if="!profile" description="暂无数据，请先上传简历或完善档案" />

    <template v-else>
      <a-card
        v-if="skills.length > 0"
        class="section-card"
        style="margin-bottom: 24px"
      >
        <template #title>
          <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
            <NodeIndexOutlined style="color: #7c3aed" />
            能力雷达图
          </span>
        </template>
        <div ref="chartRef" style="height: 350px; width: 100%"></div>
      </a-card>

      <a-card
        v-if="skills.length > 0"
        class="section-card"
        style="margin-bottom: 24px"
      >
        <template #title>
          <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
            <FireOutlined style="color: #2563eb" />
            技能详情
          </span>
        </template>
        <div
          v-for="(s, i) in skills"
          :key="s.name"
          class="dashboard-list-item"
          :style="{ cursor: 'default', animationDelay: `${i * 50}ms` }"
        >
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div style="display: flex; align-items: center; gap: 12px">
              <div class="skill-badge">
                {{ s.name.slice(0, 2).toUpperCase() }}
              </div>
              <div>
                <a-typography-text strong style="font-size: 14px">{{ s.name }}</a-typography-text>
                <div style="color: #94a3b8; font-size: 12px">{{ s.years }}年经验</div>
              </div>
            </div>
            <a-rate :default-value="s.level" disabled character="★" style="color: #2563eb; font-size: 16px" />
          </div>
        </div>
      </a-card>

      <a-card
        v-if="talent && talent.experience.length > 0"
        class="section-card"
        style="margin-bottom: 24px"
      >
        <template #title>
          <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
            <ExperimentOutlined style="color: #eab308" />
            工作经历
          </span>
        </template>
        <div
          v-for="(exp, i) in talent.experience"
          :key="i"
          class="dashboard-list-item"
          style="cursor: default"
        >
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div>
              <a-typography-text strong style="font-size: 14px">{{ exp.company }}</a-typography-text>
              <div style="color: #94a3b8; font-size: 13px">{{ exp.title }}</div>
            </div>
            <a-tag color="blue" style="border-radius: 6px">{{ exp.years }}年</a-tag>
          </div>
        </div>
      </a-card>

      <a-card
        v-if="talent && talent.education.length > 0"
        class="section-card"
      >
        <template #title>
          <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
            <ReadOutlined style="color: #16a34a" />
            教育经历
          </span>
        </template>
        <div
          v-for="(edu, i) in talent.education"
          :key="i"
          class="dashboard-list-item"
          style="cursor: default"
        >
          <div>
            <a-typography-text strong style="font-size: 14px">{{ edu.school }}</a-typography-text>
            <div style="color: #94a3b8; font-size: 13px">
              {{ edu.major }} · {{ edu.degree }}
            </div>
          </div>
        </div>
      </a-card>

      <a-empty v-if="skills.length === 0" description="暂无能力数据，请先上传简历等待 AI 解析" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { NodeIndexOutlined, FireOutlined, ExperimentOutlined, ReadOutlined } from '@ant-design/icons-vue'
import { graphsApi, usersApi } from '@/api'
import type { PersonalProfile, TalentProfile } from '@/types'

const loading = ref(true)
const profile = ref<PersonalProfile | null>(null)
const talent = ref<TalentProfile | null>(null)
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null

onMounted(async () => {
  try {
    const profileRes = await usersApi.getProfile()
    const p = profileRes.data.data as PersonalProfile
    profile.value = p
    if (p?.id) {
      const talentRes = await graphsApi.talent(p.id)
      talent.value = talentRes.data.data
    }
  } catch { /* ignore */ }
  finally {
    loading.value = false
  }
})

onUnmounted(() => {
  chartInstance?.dispose()
})

const skills = computed(() => talent.value?.skills || [])

const initChart = () => {
  if (!chartRef.value || skills.value.length === 0) return
  if (chartInstance) chartInstance.dispose()
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    tooltip: {
      backgroundColor: '#fff',
      borderColor: '#e2e8f0',
      textStyle: { color: '#1e293b', fontSize: 13 },
      borderRadius: 8,
    },
    radar: {
      indicator: skills.value.map(s => ({ name: s.name, max: 5 })),
      shape: 'polygon',
      radius: '70%',
      axisName: { color: '#475569', fontSize: 13 },
      splitArea: { areaStyle: { color: ['#f8fafc', '#f1f5f9'] } },
      splitLine: { lineStyle: { color: '#e2e8f0' } },
      axisLine: { lineStyle: { color: '#e2e8f0' } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: skills.value.map(s => s.level),
        name: profile.value?.name,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37,99,235,0.2)' },
              { offset: 1, color: 'rgba(124,58,237,0.1)' },
            ],
          },
        },
        lineStyle: { color: '#2563eb', width: 2.5 },
        itemStyle: { color: '#2563eb' },
      }],
    }],
  })
}

watch(skills, async () => {
  await nextTick()
  initChart()
})
</script>

<style scoped>
.skill-badge {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #2563eb;
}
</style>
