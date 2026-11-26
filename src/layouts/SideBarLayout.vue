<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider
      breakpoint="lg"
      :collapsed-width="0"
      style="background: #fff; border-right: 1px solid #F1F5F9; box-shadow: 1px 0 8px rgba(0, 0, 0, 0.03)"
    >
      <div class="sidebar-logo" @click="router.push('/')">
        <img src="/logo.png" alt="logo" style="width: 30px; height: 30px; margin-right: 10px; border-radius: 8px" />
        AI智聘
      </div>
      <a-menu
        mode="inline"
        :selected-keys="[route.path]"
        :items="menuItems"
        @click="({ key }) => router.push(key as string)"
        style="border-right: 0; padding: 4px 12px; background: transparent"
      />
    </a-layout-sider>
    <a-layout>
      <a-layout-header
        style="background: rgba(255,255,255,0.9); backdrop-filter: blur(12px); border-bottom: 1px solid #E2E8F0; display: flex; justify-content: flex-end; align-items: center; padding: 0 28px; height: 56px; line-height: 56px; position: sticky; top: 0; z-index: 100"
      >
        <div style="display: flex; align-items: center; gap: 4px">
          <a-space :size="4">
            <a-button
              type="text"
              @click="router.push('/')"
              :style="{ fontWeight: route.path === '/' ? 600 : 400, color: route.path === '/' ? '#2563EB' : undefined, borderRadius: 8 }"
            >
              首页
            </a-button>
            <a-button
              type="text"
              @click="router.push('/positions')"
              :style="{ fontWeight: route.path.startsWith('/positions') ? 600 : 400, color: route.path.startsWith('/positions') ? '#2563EB' : undefined, borderRadius: 8 }"
            >
              职位
            </a-button>
          </a-space>
          <a-dropdown placement="bottomRight" trigger="click">
            <div class="user-dropdown-trigger">
              <a-avatar
                size="small"
                :style="{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }"
              >
                <template #icon><UserOutlined /></template>
              </a-avatar>
              <span style="font-size: 13px; color: #475569; font-weight: 500">{{ auth.user?.email }}</span>
            </div>
            <template #overlay>
              <a-menu @click="handleMenuClick">
                <a-menu-item key="role" disabled>{{ roleLabelMap[auth.user?.role || ''] || '' }}</a-menu-item>
                <a-menu-divider />
                <a-menu-item v-if="auth.user?.role === 'personal'" key="favorites">
                  <HeartFilled /> 我的收藏
                </a-menu-item>
                <a-menu-divider v-if="auth.user?.role === 'personal'" />
                <a-menu-item v-if="auth.user?.role === 'personal'" key="profile">
                  <UserOutlined /> 个人中心
                </a-menu-item>
                <a-menu-divider v-if="auth.user?.role === 'personal'" />
                <a-menu-item key="logout">
                  <LogoutOutlined /> 退出登录
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>
      <a-layout-content style="padding: 28px; background: #FAFBFE; overflow: auto; min-height: calc(100vh - 56px)">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  DashboardOutlined, UserOutlined, FileTextOutlined,
  NodeIndexOutlined, ThunderboltOutlined, TeamOutlined,
  ShopOutlined, UnorderedListOutlined, LogoutOutlined,
  BarChartOutlined, SolutionOutlined,
  SendOutlined, HeartFilled, MessageOutlined,
} from '@ant-design/icons-vue'
import { Badge } from 'ant-design-vue'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const tick = ref(0)
let timer: ReturnType<typeof setInterval>

onMounted(() => {
  timer = setInterval(() => { tick.value++ }, 2000)
})
onUnmounted(() => {
  clearInterval(timer)
})

// Compute unread counts (tick dependency forces re-compute)
const getPersonalUnread = (): number => {
  void tick.value
  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  const myApps = apps.filter((a: any) => a.applicant_email === auth.user?.email)
  return myApps.reduce((sum: number, a: any) => {
    return sum + Number(localStorage.getItem(`unread_user_${a.id}`) || '0')
  }, 0)
}

const getEnterpriseUnread = (): number => {
  void tick.value
  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  return apps.filter((a: any) => a.status === 'pending' && !a.deleted).length
}

const getEnterpriseMsgUnread = (): number => {
  void tick.value
  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  return apps.reduce((sum: number, a: any) => {
    return sum + Number(localStorage.getItem(`unread_hr_${a.id}`) || '0')
  }, 0)
}

const roleLabelMap: Record<string, string> = {
  personal: '个人用户',
  enterprise: '企业用户',
  admin: '管理员',
}

const profileRouteMap: Record<string, string> = {
  personal: '/personal/profile',
  enterprise: '/enterprise/profile',
  admin: '/admin',
}

const menuItems = computed(() => {
  const role = auth.user?.role || 'personal'

  const makeBadgeLabel = (text: string, count: number) => {
    if (count > 0) {
      return h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' } }, [
        h('span', text),
        h(Badge, { count, size: 'small' }),
      ])
    }
    return h('span', text)
  }

  const menuMap: Record<string, any[]> = {
    personal: [
      { key: '/personal', icon: h(DashboardOutlined), label: '概览' },
      { key: '/personal/documents', icon: h(FileTextOutlined), label: '文档管理' },
      { key: '/personal/graph', icon: h(NodeIndexOutlined), label: '能力图谱' },
      { key: '/personal/recommendations', icon: h(ThunderboltOutlined), label: '推荐职位' },
      { key: '/personal/applications', icon: h(SendOutlined), label: '我的投递' },
      { key: '/personal/messages', icon: h(MessageOutlined), label: makeBadgeLabel('消息中心', getPersonalUnread()) },
    ],
    enterprise: [
      { key: '/enterprise', icon: h(DashboardOutlined), label: '管理中心' },
      { key: '/enterprise/profile', icon: h(ShopOutlined), label: '企业档案' },
      { key: '/enterprise/positions/new', icon: h(TeamOutlined), label: '发布职位' },
      { key: '/enterprise/positions', icon: h(UnorderedListOutlined), label: '职位管理' },
      { key: '/enterprise/competency-map', icon: h(NodeIndexOutlined), label: '能力图谱' },
      { key: '/enterprise/resumes', icon: h(SolutionOutlined), label: makeBadgeLabel('收到的简历', getEnterpriseUnread()) },
      { key: '/enterprise/messages', icon: h(MessageOutlined), label: makeBadgeLabel('消息中心', getEnterpriseMsgUnread()) },
    ],
    admin: [
      { key: '/admin', icon: h(BarChartOutlined), label: '仪表盘' },
      { key: '/admin/users', icon: h(TeamOutlined), label: '用户管理' },
      { key: '/admin/positions', icon: h(UnorderedListOutlined), label: '职位管理' },
    ],
  }

  return menuMap[role] || menuMap.personal
})

function handleMenuClick({ key }: { key: string }) {
  if (key === 'logout') {
    auth.logout()
    router.push('/')
  } else if (key === 'favorites') {
    router.push('/personal/favorites')
  } else if (key === 'profile') {
    router.push(profileRouteMap[auth.user?.role || 'personal'] || '/personal/profile')
  }
}
</script>

<style scoped>
.user-dropdown-trigger {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 10px;
  transition: all 0.2s;
  border: 1px solid transparent;
}
.user-dropdown-trigger:hover {
  background: #F1F5F9;
  border-color: #E2E8F0;
}
</style>
