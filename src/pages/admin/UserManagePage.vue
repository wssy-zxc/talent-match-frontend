<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon cyan"><TeamOutlined /></div>
        <div class="page-header-text">
          <h3>用户管理</h3>
          <div class="page-header-subtitle">管理平台所有注册用户的状态和权限</div>
        </div>
      </div>
    </div>

    <a-card :body-style="{ padding: 0 }" class="section-card">
      <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; gap: 12px">
        <a-select
          placeholder="角色筛选"
          allow-clear
          style="width: 120px"
          :value="role || undefined"
          @change="(v: string) => { role = v || ''; page = 1 }"
          :options="Object.entries(roleLabels).map(([k, v]) => ({ label: v, value: k }))"
        />
        <a-input-search
          placeholder="搜索邮箱"
          allow-clear
          @search="(v: string) => { keyword = v; page = 1 }"
          style="width: 250px"
        >
          <template #prefix><SearchOutlined style="color: #94A3B8" /></template>
        </a-input-search>
      </div>
      <a-table
        :columns="columns"
        :data-source="users"
        row-key="id"
        :loading="loading"
        :pagination="{ current: page, total, onChange: (p: number) => page = p, showTotal: (t: number) => `共 ${t} 条` }"
      />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, h } from 'vue'
import { Tag, Button, Popconfirm, Space } from 'ant-design-vue'
import { TeamOutlined, SearchOutlined, StopOutlined, DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons-vue'
import { adminApi } from '@/api'
import type { AdminUser } from '@/types'

const loading = ref(false)
const users = ref<AdminUser[]>([])
const total = ref(0)
const page = ref(1)
const role = ref('')
const keyword = ref('')

const roleLabels: Record<string, string> = { personal: '个人', enterprise: '企业', admin: '管理员' }
const roleColors: Record<string, string> = { personal: 'blue', enterprise: 'purple', admin: 'red' }

const fetchData = async () => {
  loading.value = true
  try {
    const res = await adminApi.users({ page: page.value, page_size: 10, role: role.value || undefined, keyword: keyword.value || undefined })
    users.value = res.data.data.items
    total.value = res.data.data.pagination.total
  } catch { /* ignore */ }
  finally { loading.value = false }
}

watch([page, role, keyword], fetchData, { immediate: true })

const toggleStatus = async (user: AdminUser) => {
  try {
    await adminApi.updateUserStatus(user.id, user.status === 1 ? 0 : 1)
    const { message } = await import('ant-design-vue')
    message.success('操作成功')
    fetchData()
  } catch {
    const { message } = await import('ant-design-vue')
    message.error('操作失败')
  }
}

const deleteUser = async (id: number) => {
  try {
    await adminApi.deleteUser(id)
    const { message } = await import('ant-design-vue')
    message.success('已删除')
    fetchData()
  } catch {
    const { message } = await import('ant-design-vue')
    message.error('删除失败')
  }
}

const columns = [
  {
    title: '邮箱',
    dataIndex: 'email',
    key: 'email',
    customRender: ({ text }: { text: string }) => h('span', { style: { fontWeight: 500, color: '#1E293B' } }, text),
  },
  {
    title: '角色',
    dataIndex: 'role',
    key: 'role',
    customRender: ({ text }: { text: string }) => h(Tag, { color: roleColors[text], style: { borderRadius: 6 } }, () => roleLabels[text] || text),
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    customRender: ({ text }: { text: number }) => h(Tag, { color: text === 1 ? 'green' : 'red', style: { borderRadius: 6 } }, () => text === 1 ? '正常' : '禁用'),
  },
  {
    title: '注册时间',
    dataIndex: 'created_at',
    key: 'created_at',
    customRender: ({ text }: { text: string }) => new Date(text).toLocaleDateString(),
  },
  {
    title: '操作',
    key: 'action',
    customRender: ({ record }: { record: AdminUser }) => h(Space, {}, () => [
      h(Button, {
        type: 'link',
        onClick: () => toggleStatus(record),
        style: { fontWeight: 500 },
      }, {
        default: () => [
          record.status === 1 ? h(StopOutlined) : h(CheckCircleOutlined),
          record.status === 1 ? ' 禁用' : ' 启用',
        ],
      }),
      h(Popconfirm, { title: '确定删除？', onConfirm: () => deleteUser(record.id) }, {
        default: () => h(Button, { type: 'link', danger: true }, { default: () => [h(DeleteOutlined), ' 删除'] }),
      }),
    ]),
  },
]
</script>
