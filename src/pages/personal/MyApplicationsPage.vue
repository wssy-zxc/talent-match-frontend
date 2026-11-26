<template>
  <div class="animate-fadeIn">
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon blue"><SendOutlined /></div>
        <div class="page-header-text">
          <h3>我的投递</h3>
          <div class="page-header-subtitle">查看投递进度，与 HR 在线沟通</div>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-row">
      <div
        v-for="(s, i) in statItems"
        :key="s.label"
        class="stat-card-item"
        :class="s.accent"
        :style="{ animationDelay: `${i * 80}ms` }"
      >
        <div class="stat-icon-box" :class="s.iconBg">
          <component :is="s.icon" />
        </div>
        <div class="stat-info">
          <div class="stat-label">{{ s.label }}</div>
          <div class="stat-value" :style="{ color: s.color }">{{ s.value }}</div>
        </div>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="filter-tabs">
      <div
        v-for="tab in filterTabs"
        :key="tab.key || 'all'"
        class="filter-tab"
        :class="{ active: activeFilter === tab.key }"
        @click="activeFilter = activeFilter === tab.key ? null : tab.key"
      >
        {{ tab.label }}
        <span v-if="tab.count > 0" class="tab-badge">{{ tab.count }}</span>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredApps.length === 0" class="empty-state">
      <div class="empty-icon">
        <InboxOutlined />
      </div>
      <p class="empty-text">{{ activeFilter ? '该状态下暂无记录' : '暂无投递记录' }}</p>
      <p class="empty-hint">{{ activeFilter ? '点击"全部"查看所有记录' : '去发现好职位，投递简历吧' }}</p>
    </div>

    <!-- Application List -->
    <div v-else class="app-list">
      <div
        v-for="(app, i) in filteredApps"
        :key="app.id"
        class="app-card animate-fadeInUp"
        :style="{ animationDelay: `${i * 60}ms` }"
        @click="() => { if (deletingId !== app.id) chatApp = app }"
      >
        <!-- Left: Avatar -->
        <div class="app-avatar" :class="getAvatarColor(app.company_name)">
          {{ (app.company_name || '企').charAt(0) }}
        </div>

        <!-- Center: Info -->
        <div class="app-info">
          <div class="app-top-row">
            <span class="app-position">{{ app.position_title }}</span>
            <a-tag :color="getStatusInfo(app.status).color" class="app-status-tag">
              <template #icon>
                <component :is="getStatusInfo(app.status).icon" />
              </template>
              {{ getStatusInfo(app.status).label }}
            </a-tag>
          </div>
          <div class="app-meta">
            <span class="app-meta-item">
              <BankOutlined />
              {{ app.company_name }}
            </span>
            <span class="app-meta-dot">·</span>
            <span class="app-meta-item">
              <ClockCircleOutlined />
              {{ new Date(app.created_at).toLocaleDateString('zh-CN') }}
            </span>
          </div>
          <div class="app-desc">{{ getStatusInfo(app.status).desc }}</div>
        </div>

        <!-- Right: Actions -->
        <div class="app-actions" @click.stop>
          <div class="action-item" @click="() => { if (deletingId !== app.id) chatApp = app }">
            <a-badge :count="getUnreadCount(app.id)" size="small">
              <div class="action-icon-btn" :class="{ 'has-unread': getUnreadCount(app.id) > 0 }">
                <MessageOutlined />
              </div>
            </a-badge>
            <span class="action-label">沟通</span>
          </div>
          <a-popconfirm
            v-if="app.status === 'accepted' || app.status === 'rejected'"
            title="确认删除"
            description="删除后将无法恢复，确认删除该投递记录？"
            ok-text="删除"
            cancel-text="取消"
            :ok-button-props="{ danger: true }"
            @confirm="() => { deleteApplication(app.id); deletingId = null }"
            @open-change="(open: boolean) => { deletingId = open ? app.id : null }"
          >
            <div class="action-item delete-action">
              <div class="action-icon-btn">
                <DeleteOutlined />
              </div>
              <span class="action-label">删除</span>
            </div>
          </a-popconfirm>
        </div>
      </div>
    </div>

    <!-- Chat Drawer -->
    <ChatDrawer
      v-if="chatApp"
      :open="!!chatApp"
      @close="chatApp = null"
      :storage-key="`chat_${chatApp.id}`"
      sender="user"
      :unread-key="`unread_user_${chatApp.id}`"
      :system-text="`${new Date(chatApp.created_at).toLocaleDateString('zh-CN')} 投递简历`"
      :initial-message="`您好，我对${chatApp.position_title}这个职位很感兴趣，已经投递了简历，期待您的回复。`"
    >
      <template #header>
        <div :style="{ display: 'flex', alignItems: 'center', gap: 12 }">
          <div class="app-avatar" :class="getAvatarColor(chatApp.company_name)" :style="{ width: 42, height: 42, borderRadius: 12, fontSize: 16 }">
            {{ (chatApp.company_name || '企').charAt(0) }}
          </div>
          <div :style="{ flex: 1 }">
            <div :style="{ fontWeight: 700, fontSize: 16, color: '#0F172A' }">
              {{ chatApp.position_title }}
            </div>
            <div :style="{ fontSize: 12, color: '#64748B', marginTop: 2 }">
              <BankOutlined :style="{ marginRight: 4 }" />
              {{ chatApp.company_name }}
            </div>
          </div>
          <a-tag :color="getStatusInfo(chatApp.status).color" :style="{ borderRadius: 6 }">
            <template #icon>
              <component :is="getStatusInfo(chatApp.status).icon" />
            </template>
            {{ getStatusInfo(chatApp.status).label }}
          </a-tag>
        </div>
      </template>
    </ChatDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  BankOutlined,
  MessageOutlined,
  DeleteOutlined,
  SendOutlined,
  InboxOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  StopOutlined,
} from '@ant-design/icons-vue'
import { useAuthStore } from '@/stores/authStore'
import ChatDrawer from '@/components/common/ChatDrawer.vue'
import type { Application } from '@/types'

const auth = useAuthStore()
const user = computed(() => auth.user)

const applications = ref<Application[]>([])
const chatApp = ref<Application | null>(null)
const deletingId = ref<number | null>(null)
const tick = ref(0)
const activeFilter = ref<string | null>(null)

let tickTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  loadApplications()
  tickTimer = setInterval(() => { tick.value++ }, 3000)
})

onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
})

const getUnreadCount = (appId: number): number => {
  return Number(localStorage.getItem(`unread_user_${appId}`) || '0')
}

const loadApplications = () => {
  const all: Application[] = JSON.parse(localStorage.getItem('applications') || '[]')
  applications.value = all.filter(a => a.applicant_email === user.value?.email)
}

const deleteApplication = (appId: number) => {
  const all: Application[] = JSON.parse(localStorage.getItem('applications') || '[]')
  const next = all.filter(a => a.id !== appId)
  localStorage.setItem('applications', JSON.stringify(next))
  localStorage.removeItem(`chat_${appId}`)
  localStorage.removeItem(`unread_user_${appId}`)
  localStorage.removeItem(`unread_hr_${appId}`)
  applications.value = applications.value.filter(a => a.id !== appId)
  if (chatApp.value?.id === appId) chatApp.value = null
}

const pendingCount = computed(() => applications.value.filter(a => a.status === 'pending').length)
const acceptedCount = computed(() => applications.value.filter(a => a.status === 'accepted').length)
const rejectedCount = computed(() => applications.value.filter(a => a.status === 'rejected').length)

const statItems = computed(() => [
  { label: '全部投递', value: applications.value.length, color: '#475569', accent: 'accent-gray', iconBg: 'icon-gray', icon: FileTextOutlined },
  { label: '审核中', value: pendingCount.value, color: '#2563EB', accent: 'accent-blue', iconBg: 'icon-blue', icon: ClockCircleOutlined },
  { label: '已通过', value: acceptedCount.value, color: '#16A34A', accent: 'accent-green', iconBg: 'icon-green', icon: SafetyCertificateOutlined },
  { label: '未通过', value: rejectedCount.value, color: '#EF4444', accent: 'accent-red', iconBg: 'icon-red', icon: StopOutlined },
])

const filterTabs = computed(() => [
  { key: null, label: '全部', count: applications.value.length },
  { key: 'pending', label: '审核中', count: pendingCount.value },
  { key: 'accepted', label: '已通过', count: acceptedCount.value },
  { key: 'rejected', label: '未通过', count: rejectedCount.value },
])

const filteredApps = computed(() => {
  if (!activeFilter.value) return applications.value
  return applications.value.filter(a => a.status === activeFilter.value)
})

const getStatusInfo = (status: string) => {
  const map: Record<string, { color: string; label: string; icon: any; desc: string }> = {
    pending: { color: 'processing', label: '审核中', icon: ClockCircleOutlined, desc: 'HR 正在查看您的简历' },
    accepted: { color: 'success', label: '已通过', icon: CheckCircleOutlined, desc: '恭喜通过，请查看 HR 消息安排面试' },
    rejected: { color: 'error', label: '未通过', icon: CloseCircleOutlined, desc: '很遗憾，继续加油' },
  }
  return map[status] || map.pending
}

const avatarColors = ['blue', 'purple', 'green', 'cyan', 'orange']
const getAvatarColor = (name: string | undefined) => {
  const idx = (name || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0)
  return `avatar-${avatarColors[idx % avatarColors.length]}`
}
</script>

<style scoped>
/* ==================== Stats Row ==================== */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.stat-card-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  transition: all 0.25s ease;
  animation: fadeInUp 0.5s ease both;
}

.stat-card-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
}

.stat-card-item.accent-gray:hover { border-color: #CBD5E1; }
.stat-card-item.accent-blue:hover { border-color: #93C5FD; }
.stat-card-item.accent-green:hover { border-color: #86EFAC; }
.stat-card-item.accent-red:hover { border-color: #FCA5A5; }

.stat-icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.stat-icon-box.icon-gray { background: #F1F5F9; color: #64748B; }
.stat-icon-box.icon-blue { background: #EFF6FF; color: #2563EB; }
.stat-icon-box.icon-green { background: #F0FDF4; color: #16A34A; }
.stat-icon-box.icon-red { background: #FEF2F2; color: #EF4444; }

.stat-info {
  min-width: 0;
}

.stat-label {
  font-size: 12px;
  color: #94A3B8;
  font-weight: 500;
  margin-bottom: 2px;
}

.stat-value {
  font-size: 26px;
  font-weight: 800;
  line-height: 1.2;
}

/* ==================== Filter Tabs ==================== */
.filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #64748B;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tab:hover {
  border-color: #BFDBFE;
  color: #2563EB;
}

.filter-tab.active {
  background: #EFF6FF;
  color: #2563EB;
  border-color: #BFDBFE;
  font-weight: 600;
}

.tab-badge {
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  background: #E2E8F0;
  color: #64748B;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

.filter-tab.active .tab-badge {
  background: #2563EB;
  color: #fff;
}

.list-title {
  font-size: 16px;
  font-weight: 700;
  color: #0F172A;
}

.list-count {
  font-size: 13px;
  color: #94A3B8;
}

/* ==================== Empty State ==================== */
.empty-state {
  text-align: center;
  padding: 72px 24px;
  background: #fff;
  border-radius: 16px;
  border: 1px solid #E2E8F0;
}

.empty-icon {
  font-size: 52px;
  color: #CBD5E1;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 0 0 6px;
}

.empty-hint {
  font-size: 13px;
  color: #94A3B8;
  margin: 0;
}

/* ==================== App List ==================== */
.app-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.app-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.25s ease;
}

.app-card:hover {
  border-color: #BFDBFE;
  box-shadow: 0 4px 20px rgba(37, 99, 235, 0.07);
  transform: translateY(-1px);
}

/* ==================== Avatar ==================== */
.app-avatar {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  font-weight: 700;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.app-card:hover .app-avatar {
  transform: scale(1.05);
}

.avatar-blue { background: linear-gradient(135deg, #DBEAFE, #BFDBFE); color: #2563EB; }
.avatar-purple { background: linear-gradient(135deg, #EDE9FE, #DDD6FE); color: #7C3AED; }
.avatar-green { background: linear-gradient(135deg, #DCFCE7, #BBF7D0); color: #16A34A; }
.avatar-cyan { background: linear-gradient(135deg, #CFFAFE, #A5F3FC); color: #0891B2; }
.avatar-orange { background: linear-gradient(135deg, #FEF3C7, #FDE68A); color: #D97706; }

/* ==================== App Info ==================== */
.app-info {
  flex: 1;
  min-width: 0;
}

.app-top-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.app-position {
  font-weight: 700;
  font-size: 15px;
  color: #0F172A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-status-tag {
  flex-shrink: 0;
  font-size: 12px;
  border-radius: 6px;
}

.app-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748B;
  margin-bottom: 6px;
}

.app-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.app-meta-dot {
  color: #CBD5E1;
}

.app-desc {
  font-size: 12px;
  color: #94A3B8;
}

/* ==================== Actions ==================== */
.app-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 10px;
  transition: all 0.2s ease;
}

.action-item:hover {
  background: #F1F5F9;
}

.action-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #64748B;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  transition: all 0.2s ease;
}

.action-icon-btn.has-unread {
  color: #EF4444;
  background: #FEF2F2;
  border-color: #FECACA;
}

.action-item:hover .action-icon-btn {
  color: #2563EB;
  background: #EFF6FF;
  border-color: #BFDBFE;
}

.delete-action:hover .action-icon-btn {
  color: #EF4444;
  background: #FEF2F2;
  border-color: #FECACA;
}

.action-label {
  font-size: 11px;
  color: #94A3B8;
  font-weight: 500;
}

/* ==================== Responsive ==================== */
@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .app-card {
    padding: 16px;
    gap: 12px;
  }

  .app-desc {
    display: none;
  }
}
</style>
