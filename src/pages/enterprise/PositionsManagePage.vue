<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon blue"><UnorderedListOutlined /></div>
        <div class="page-header-text">
          <h3>职位管理</h3>
          <div class="page-header-subtitle">管理和编辑您发布的所有职位</div>
        </div>
      </div>
      <a-button
        type="primary"
        @click="router.push('/enterprise/positions/new')"
        style="height: 40px; font-weight: 600; border-radius: 10px"
      >
        <template #icon><PlusOutlined /></template>
        发布新职位
      </a-button>
    </div>

    <a-card :body-style="{ padding: 0 }" class="section-card">
      <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9">
        <a-input-search
          placeholder="搜索职位"
          allow-clear
          v-model:value="keyword"
          @search="() => { page = 1; fetchData() }"
          style="width: 300px"
        >
          <template #prefix>
            <SearchOutlined style="color: #94A3B8" />
          </template>
        </a-input-search>
      </div>
      <a-table
        :columns="columns"
        :data-source="positions"
        row-key="id"
        :loading="loading"
        :pagination="{ current: page, total, onChange: setPage, showTotal: (t: number) => `共 ${t} 条` }"
      />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import { message, Tag, Popconfirm } from 'ant-design-vue'
import {
  PlusOutlined, SearchOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons-vue'
import { positionsApi } from '@/api'
import type { Position } from '@/types'

const router = useRouter()
const loading = ref(false)
const positions = ref<Position[]>([])
const total = ref(0)
const page = ref(1)
const keyword = ref('')

const fetchData = async () => {
  loading.value = true
  try {
    const res = await positionsApi.mine({ page: page.value, page_size: 10 })
    positions.value = res.data.data.items
    total.value = res.data.data.pagination.total
  } catch {}
  finally { loading.value = false }
}

const setPage = (p: number) => { page.value = p }

watch(page, () => { fetchData() }, { immediate: true })

const handleDelete = async (id: number) => {
  try {
    await positionsApi.delete(id)
    message.success('已删除')
    fetchData()
  } catch { message.error('删除失败') }
}

const columns = [
  {
    title: '职位名称',
    dataIndex: 'title',
    key: 'title',
    customRender: ({ text }: { text: string }) => h('span', { style: 'font-weight: 600; color: #1E293B' }, text),
  },
  {
    title: '城市',
    dataIndex: 'city',
    key: 'city',
    customRender: ({ text }: { text: string }) => text || '-',
  },
  {
    title: '薪资',
    key: 'salary',
    customRender: ({ record }: { record: Position }) => record.salary_min
      ? h('span', { style: 'color: #16A34A; font-weight: 600' }, `${record.salary_min / 1000}-${(record.salary_max || record.salary_min) / 1000}K`)
      : '-',
  },
  {
    title: '状态',
    key: 'status',
    customRender: ({ record }: { record: Position }) => h(Tag, {
      color: record.status === 1 ? 'green' : 'default',
      style: 'border-radius: 6px',
    }, () => record.status === 1 ? '招聘中' : '已关闭'),
  },
  {
    title: '创建时间',
    dataIndex: 'created_at',
    key: 'created_at',
    customRender: ({ text }: { text: string }) => h('span', { style: 'color: #64748B; font-size: 13px' }, new Date(text).toLocaleDateString()),
  },
  {
    title: '操作',
    key: 'action',
    width: 280,
    customRender: ({ record }: { record: Position }) => h('div', { style: 'display: flex; gap: 16px' }, [
      h('span', {
        style: 'font-weight: 500; color: #2563EB; cursor: pointer',
        onClick: () => router.push(`/enterprise/positions/${record.id}/edit`),
      }, '编辑'),
      h('span', {
        style: 'font-weight: 500; color: #2563EB; cursor: pointer',
        onClick: () => router.push(`/enterprise/recommendations/${record.id}`),
      }, '推荐'),
      h('span', {
        style: 'font-weight: 500; color: #2563EB; cursor: pointer',
        onClick: () => router.push(`/enterprise/competency-map?positionId=${record.id}&from=positions`),
      }, '图谱'),
      h(Popconfirm, {
        title: '确定删除？',
        onConfirm: () => handleDelete(record.id),
      }, {
        default: () => h('span', {
          style: 'font-weight: 500; color: #EF4444; cursor: pointer',
        }, '删除'),
      }),
    ]),
  },
]
</script>
