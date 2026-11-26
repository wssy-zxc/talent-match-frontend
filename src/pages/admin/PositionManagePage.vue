<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon green"><UnorderedListOutlined /></div>
        <div class="page-header-text">
          <h3>职位管理</h3>
          <div class="page-header-subtitle">查看和管理平台上所有企业的招聘职位</div>
        </div>
      </div>
    </div>

    <a-card :body-style="{ padding: 0 }" class="section-card">
      <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; gap: 12px">
        <a-input-search
          placeholder="搜索职位名称或企业"
          allow-clear
          @search="(v: string) => { keyword = v; page = 1 }"
          style="width: 250px"
        >
          <template #prefix><SearchOutlined style="color: #94A3B8" /></template>
        </a-input-search>
        <a-select
          placeholder="城市筛选"
          allow-clear
          style="width: 120px"
          :value="city || undefined"
          @change="(v: string) => { city = v || ''; page = 1 }"
          :options="cityOptions"
        />
      </div>
      <a-table
        :columns="columns"
        :data-source="positions"
        row-key="id"
        :loading="loading"
        :pagination="{ current: page, total, onChange: (p: number) => page = p, showTotal: (t: number) => `共 ${t} 条` }"
      />
    </a-card>

    <!-- Detail Modal -->
    <a-modal
      :open="!!detail"
      @cancel="detail = null"
      :title="null"
      :footer="null"
      :width="680"
      :body-style="{ padding: 0 }"
    >
      <div v-if="detail">
        <div style="padding: 24px 28px; background: linear-gradient(135deg, #EFF6FF, #F5F3FF); border-bottom: 1px solid #E2E8F0">
          <div style="display: flex; justify-content: space-between; align-items: flex-start">
            <div>
              <h3 style="margin: 0; font-size: 20px; font-weight: 800; color: #0F172A">{{ detail.title }}</h3>
              <div style="margin-top: 8px; display: flex; align-items: center; gap: 8px">
                <ShopOutlined style="color: #7C3AED; font-size: 13px" />
                <span style="color: #6D28D9; font-weight: 600">{{ detail.enterprise?.company_name || '-' }}</span>
                <a-tag v-if="detail.city" style="border-radius: 6px">{{ detail.city }}</a-tag>
              </div>
            </div>
            <span style="font-size: 22px; font-weight: 800; color: #F97316; white-space: nowrap">
              {{ formatSalary(detail.salary_min, detail.salary_max) }}
            </span>
          </div>
        </div>

        <div style="padding: 20px 28px">
          <a-descriptions :column="2" size="small" :label-style="{ color: '#94A3B8', fontSize: 12 }">
            <a-descriptions-item label="部门">{{ detail.department || '-' }}</a-descriptions-item>
            <a-descriptions-item label="工作城市">{{ detail.city || '-' }}</a-descriptions-item>
            <a-descriptions-item label="经验要求">{{ detail.experience_years || '不限' }}</a-descriptions-item>
            <a-descriptions-item label="学历要求">{{ detail.education_req || '不限' }}</a-descriptions-item>
            <a-descriptions-item label="薪资范围">{{ formatSalary(detail.salary_min, detail.salary_max) }}</a-descriptions-item>
            <a-descriptions-item label="发布时间">{{ new Date(detail.created_at).toLocaleString() }}</a-descriptions-item>
          </a-descriptions>

          <template v-if="skills.length > 0">
            <a-divider style="margin: 16px 0" />
            <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 10px">技能要求</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap">
              <a-tag v-for="s in skills" :key="s" color="blue" style="border-radius: 6px; padding: 3px 12px; font-size: 13px">{{ s }}</a-tag>
            </div>
          </template>

          <template v-if="responsibilities.length > 0">
            <a-divider style="margin: 16px 0" />
            <div style="font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 10px">岗位职责</div>
            <div style="font-size: 13px; color: #374151; line-height: 2.2">
              <div v-for="(r, i) in responsibilities" :key="i" style="display: flex; gap: 8px">
                <span style="color: #94A3B8; flex-shrink: 0">{{ i + 1 }}.</span>
                <span>{{ r }}</span>
              </div>
            </div>
          </template>

          <div style="margin-top: 20px; display: flex; justify-content: flex-end; gap: 10px">
            <a-popconfirm title="确定删除该职位？" @confirm="handleDelete(detail!.id)">
              <a-button danger><DeleteOutlined /> 删除职位</a-button>
            </a-popconfirm>
            <a-button @click="detail = null">关闭</a-button>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { Tag, Space, Button, Popconfirm } from 'ant-design-vue'
import { UnorderedListOutlined, SearchOutlined, DeleteOutlined, EyeOutlined, ShopOutlined } from '@ant-design/icons-vue'
import { positionsApi } from '@/api'
import { formatSalary } from '@/utils'
import type { Position } from '@/types'

const loading = ref(false)
const positions = ref<Position[]>([])
const total = ref(0)
const page = ref(1)
const keyword = ref('')
const city = ref('')
const detail = ref<Position | null>(null)

const skills = computed(() => detail.value?.requirements?.skills || [])
const responsibilities = computed(() => {
  const raw = detail.value?.responsibilities
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string' && raw) return [raw]
  return []
})

const cityOptions = computed(() =>
  Array.from(new Set(positions.value.map(p => p.city).filter(Boolean))).map(c => ({ label: c, value: c }))
)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await positionsApi.list({ page: page.value, page_size: 10, keyword: keyword.value || undefined, city: city.value || undefined })
    positions.value = res.data.data.items
    total.value = res.data.data.pagination.total
  } catch { /* ignore */ }
  finally { loading.value = false }
}

watch([page, keyword, city], fetchData, { immediate: true })

const handleDelete = async (id: number) => {
  try {
    await positionsApi.delete(id)
    const { message } = await import('ant-design-vue')
    message.success('已删除')
    detail.value = null
    fetchData()
  } catch {
    const { message } = await import('ant-design-vue')
    message.error('删除失败')
  }
}

const columns = [
  {
    title: '职位名称',
    dataIndex: 'title',
    key: 'title',
    customRender: ({ text }: { text: string }) => h('span', { style: { fontWeight: 600, color: '#1E293B' } }, text),
  },
  {
    title: '企业',
    key: 'company',
    customRender: ({ record }: { record: Position }) => h(Space, {}, () => [
      h(ShopOutlined, { style: { color: '#7C3AED', fontSize: 12 } }),
      h('span', { style: { color: '#475569' } }, record.enterprise?.company_name || '-'),
    ]),
  },
  { title: '城市', dataIndex: 'city', key: 'city', customRender: ({ text }: { text: string }) => text || '-' },
  {
    title: '薪资',
    key: 'salary',
    customRender: ({ record }: { record: Position }) => record.salary_min
      ? h('span', { style: { color: '#16A34A', fontWeight: 600 } }, `${record.salary_min / 1000}-${(record.salary_max || record.salary_min) / 1000}K`)
      : '-',
  },
  { title: '学历', dataIndex: 'education_req', key: 'education_req', customRender: ({ text }: { text: string }) => text || '-' },
  { title: '经验', dataIndex: 'experience_years', key: 'experience_years', customRender: ({ text }: { text: string }) => text || '-' },
  {
    title: '状态',
    key: 'status',
    customRender: ({ record }: { record: Position }) => h(Tag, { color: record.status === 1 ? 'green' : 'default', style: { borderRadius: 6 } }, () => record.status === 1 ? '招聘中' : '已关闭'),
  },
  {
    title: '发布时间',
    dataIndex: 'created_at',
    key: 'created_at',
    customRender: ({ text }: { text: string }) => new Date(text).toLocaleDateString(),
  },
  {
    title: '操作',
    key: 'action',
    customRender: ({ record }: { record: Position }) => h(Space, {}, () => [
      h(Button, { type: 'link', onClick: () => { detail.value = record }, style: { fontWeight: 500 } }, { default: () => [h(EyeOutlined), ' 查看'] }),
      h(Popconfirm, { title: '确定删除该职位？', onConfirm: () => handleDelete(record.id) }, {
        default: () => h(Button, { type: 'link', danger: true }, { default: () => [h(DeleteOutlined), ' 删除'] }),
      }),
    ]),
  },
]
</script>
