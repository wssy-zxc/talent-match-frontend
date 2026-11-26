<template>
  <div style="min-height: 100vh; display: flex; flex-direction: column">
    <!-- Header -->
    <div class="pub-header">
      <div class="pub-header-inner">
        <!-- Left: Logo -->
        <div class="pub-logo" @click="router.push('/')">
          <img src="/logo.png" alt="logo" style="width: 32px; height: 32px; margin-right: 10px; border-radius: 8px" />
          <span class="pub-logo-text">AI智聘</span>
        </div>

        <!-- Right: Nav + User -->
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

          <!-- Not logged in -->
          <template v-if="!auth.accessToken">
            <a-button type="text" @click="router.push('/login')" style="border-radius: 8px">登录</a-button>
            <a-button type="primary" @click="router.push('/register')" style="border-radius: 8px; font-weight: 600">注册</a-button>
          </template>

          <!-- Logged in: same user dropdown as SideBarLayout -->
          <template v-else>
            <a-button type="text" @click="goDashboard" style="border-radius: 8px; font-weight: 500">
              控制台
            </a-button>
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
                  <a-menu-item key="logout">
                    <LogoutOutlined /> 退出登录
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </template>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div style="flex: 1">
      <router-view />
    </div>

    <!-- Footer -->
    <div style="background: #fff; border-top: 1px solid #E2E8F0; padding: 20px 24px; text-align: center">
      <div style="color: #94A3B8; font-size: 13px">AI智聘 - 基于能力图谱的智能招聘匹配平台</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { UserOutlined, LogoutOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const roleLabelMap: Record<string, string> = {
  personal: '个人用户',
  enterprise: '企业用户',
  admin: '管理员',
}

function goDashboard() {
  const role = auth.user?.role
  router.push(role === 'admin' ? '/admin' : role === 'enterprise' ? '/enterprise' : '/personal')
}

function handleMenuClick({ key }: { key: string }) {
  if (key === 'logout') {
    auth.logout()
    router.push('/')
  }
}
</script>

<style scoped>
.pub-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #E2E8F0;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 28px;
}

.pub-header-inner {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pub-logo {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.pub-logo-text {
  font-size: 18px;
  font-weight: 800;
  background: linear-gradient(135deg, #2563EB, #7C3AED);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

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
