<template>
  <div class="animate-fadeIn">
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon blue"><FileTextOutlined /></div>
        <div class="page-header-text">
          <h3>收到的简历</h3>
          <div class="page-header-subtitle">管理候选人投递的简历，及时处理每一份申请</div>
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

    <!-- Time Filter -->
    <div class="time-filter-row">
      <div
        v-for="item in timeFilters"
        :key="item.label"
        class="time-filter-tab"
        :class="{ active: timeFilter === item.value }"
        @click="timeFilter = timeFilter === item.value ? null : item.value"
      >
        {{ item.label }}
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="filteredApps.length === 0" class="empty-state">
      <div class="empty-icon">
        <InboxOutlined />
      </div>
      <p class="empty-text">{{ activeFilter || timeFilter ? '该条件下暂无记录' : '暂无投递记录' }}</p>
      <p class="empty-hint">{{ activeFilter || timeFilter ? '点击"全部"查看所有记录' : '等待候选人投递简历' }}</p>
    </div>

    <!-- Application List -->
    <div v-else class="app-list">
      <div
        v-for="(app, i) in filteredApps"
        :key="app.id"
        class="app-card animate-fadeInUp"
        :class="{ 'has-unread': getUnreadCount(app.id) > 0 }"
        :style="{ animationDelay: `${i * 60}ms` }"
        @click="detailApp = app"
      >
        <!-- Left: Avatar -->
        <div class="app-avatar-wrapper">
          <div class="app-avatar" :class="getAvatarColor(app.applicant_name)">
            {{ (app.applicant_name || '用').charAt(0) }}
          </div>
          <div v-if="getUnreadCount(app.id) > 0" class="unread-dot" />
        </div>

        <!-- Center: Info -->
        <div class="app-info">
          <div class="app-top-row">
            <span class="app-position">{{ app.applicant_name }}</span>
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
              {{ app.position_title }}
            </span>
            <span class="app-meta-dot">·</span>
            <span class="app-meta-item">
              <MailOutlined />
              {{ app.applicant_email }}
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
          <div class="action-item" @click="openChat(app)">
            <a-badge :count="getUnreadCount(app.id)" size="small">
              <div class="action-icon-btn" :class="{ 'has-unread': getUnreadCount(app.id) > 0 }">
                <MessageOutlined />
              </div>
            </a-badge>
            <span class="action-label">沟通</span>
          </div>
          <template v-if="app.status === 'pending'">
            <div class="action-item" @click="updateStatus(app.id, 'accepted')">
              <div class="action-icon-btn accept-btn">
                <CheckCircleOutlined />
              </div>
              <span class="action-label">通过</span>
            </div>
            <div class="action-item" @click="updateStatus(app.id, 'rejected')">
              <div class="action-icon-btn reject-btn">
                <CloseCircleOutlined />
              </div>
              <span class="action-label">拒绝</span>
            </div>
          </template>
          <a-popconfirm
            v-if="app.status !== 'pending'"
            title="确认删除"
            description="删除后将无法恢复，确认删除该投递记录？"
            ok-text="删除"
            cancel-text="取消"
            :ok-button-props="{ danger: true }"
            @confirm="() => deleteApplication(app.id)"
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

    <!-- Resume Detail Modal -->
    <a-modal :open="!!detailApp" @cancel="detailApp = null" :title="null" :footer="null" :width="960" :body-style="{ padding: 0, height: '78vh' }">
      <div v-if="detailApp" style="display: flex; height: 78vh">
        <!-- Left: Resume -->
        <div style="flex: 1; border-right: 1px solid #E2E8F0; overflow-y: auto">
          <div style="padding: 24px 28px 20px; background: linear-gradient(135deg, #EFF6FF, #F5F3FF); border-bottom: 1px solid #E2E8F0">
            <div style="display: flex; align-items: center; gap: 14px">
              <div class="app-avatar" :class="getAvatarColor(detailApp.applicant_name)" :style="{ width: 52, height: 52, borderRadius: 14, fontSize: 20 }">
                {{ (detailApp.applicant_name || '用').charAt(0) }}
              </div>
              <div style="flex: 1">
                <div style="display: flex; align-items: center; gap: 8px">
                  <span style="font-size: 22px; font-weight: 800; color: #0F172A">{{ detailApp.applicant_name }}</span>
                  <a-tag :color="getStatusInfo(detailApp.status).color">
                    <template #icon><component :is="getStatusInfo(detailApp.status).icon" /></template>
                    {{ getStatusInfo(detailApp.status).label }}
                  </a-tag>
                </div>
                <div style="display: flex; gap: 12px; margin-top: 6px; font-size: 12px; color: #64748B">
                  <span><MailOutlined style="margin-right: 3px" />{{ detailApp.applicant_email }}</span>
                  <span><PhoneOutlined style="margin-right: 3px" />{{ resumeData.phone }}</span>
                  <span><EnvironmentOutlined style="margin-right: 3px" />{{ resumeData.city }}</span>
                </div>
              </div>
            </div>
          </div>
          <div style="padding: 16px 24px 24px">
            <div style="margin-bottom: 18px">
              <div class="section-title"><TrophyOutlined style="color: #F59E0B" /> 个人简介</div>
              <div style="font-size: 13px; color: #374151; line-height: 1.8; padding: 10px 14px; background: #FFFBEB; border-radius: 8px; border: 1px solid #FDE68A">{{ resumeData.summary }}</div>
            </div>
            <div style="margin-bottom: 18px">
              <div class="section-title"><CheckCircleOutlined style="color: #8B5CF6" /> 专业技能</div>
              <div style="display: flex; gap: 6px; flex-wrap: wrap">
                <span v-for="s in resumeData.skills" :key="s" style="padding: 4px 12px; border-radius: 16px; background: #F5F3FF; color: #6D28D9; font-size: 12px; font-weight: 500; border: 1px solid #DDD6FE">{{ s }}</span>
              </div>
            </div>
            <div style="margin-bottom: 18px">
              <div class="section-title"><ReadOutlined style="color: #3B82F6" /> 教育经历</div>
              <div style="padding: 12px 16px; background: #F8FAFC; border-radius: 8px; border: 1px solid #E2E8F0">
                <div style="display: flex; justify-content: space-between">
                  <span style="font-weight: 600; font-size: 14px; color: #0F172A">{{ resumeData.school }}</span>
                  <span style="font-size: 11px; color: #94A3B8">{{ resumeData.education }}</span>
                </div>
                <div style="font-size: 12px; color: #64748B; margin-top: 2px">{{ resumeData.major }}</div>
              </div>
            </div>
            <div v-if="detailApp.status === 'pending'" style="display: flex; gap: 10px; padding-top: 16px; border-top: 1px solid #F1F5F9">
              <a-button type="primary" @click="updateStatus(detailApp!.id, 'accepted'); detailApp = null" style="flex: 1; height: 40px; border-radius: 10px; font-weight: 600; background: #16A34A"><CheckCircleOutlined /> 通过</a-button>
              <a-button danger @click="updateStatus(detailApp!.id, 'rejected'); detailApp = null" style="flex: 1; height: 40px; border-radius: 10px; font-weight: 600"><CloseCircleOutlined /> 拒绝</a-button>
            </div>
          </div>
        </div>
        <!-- Right: Chat -->
        <div style="width: 360px; display: flex; flex-direction: column; flex-shrink: 0">
          <div style="padding: 14px 18px; border-bottom: 1px solid #E2E8F0; display: flex; align-items: center; gap: 10px; background: #fff">
            <MessageOutlined style="color: #3B82F6; font-size: 16px" />
            <span style="font-weight: 700; font-size: 15px; color: #0F172A">与 {{ detailApp.applicant_name }} 沟通</span>
          </div>
          <div ref="chatContainerRef" style="flex: 1; overflow-y: auto; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; background: #F8FAFC">
            <div style="text-align: center; padding: 4px 0">
              <span style="font-size: 11px; color: #94A3B8; background: #E2E8F0; padding: 3px 12px; border-radius: 10px">{{ new Date(detailApp.created_at).toLocaleDateString('zh-CN') }} 投递简历</span>
            </div>
            <div v-for="msg in messages" :key="msg.id" :style="{ display: 'flex', justifyContent: msg.sender === 'hr' ? 'flex-end' : 'flex-start' }">
              <div :class="['chat-bubble', msg.sender === 'hr' ? 'mine' : 'other']">{{ msg.content }}</div>
            </div>
          </div>
          <div style="display: flex; gap: 8px; padding: 12px 14px; border-top: 1px solid #E2E8F0; background: #fff">
            <a-input v-model:value="inputMsg" placeholder="输入消息..." @press-enter="sendMessage" :bordered="false" style="flex: 1; font-size: 13px" />
            <a-button type="primary" @click="sendMessage" style="border-radius: 8px; font-weight: 600"><SendOutlined /> 发送</a-button>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- Chat Drawer -->
    <ChatDrawer
      v-if="chatApp"
      :open="!!chatApp"
      @close="chatApp = null"
      :storage-key="`chat_${chatApp.id}`"
      sender="hr"
      :unread-key="`unread_hr_${chatApp.id}`"
      :system-text="`${new Date(chatApp.created_at).toLocaleDateString('zh-CN')} 投递简历`"
    >
      <template #header>
        <div :style="{ display: 'flex', alignItems: 'center', gap: 12 }">
          <div class="app-avatar" :class="getAvatarColor(chatApp.applicant_name)" :style="{ width: 42, height: 42, borderRadius: 12, fontSize: 16 }">
            {{ (chatApp.applicant_name || '用').charAt(0) }}
          </div>
          <div :style="{ flex: 1 }">
            <div :style="{ fontWeight: 700, fontSize: 16, color: '#0F172A' }">{{ chatApp.applicant_name }}</div>
            <div :style="{ fontSize: 12, color: '#64748B', marginTop: 2 }">
              <BankOutlined :style="{ marginRight: 4 }" />
              {{ chatApp.position_title }}
            </div>
          </div>
          <a-tag :color="getStatusInfo(chatApp.status).color" :style="{ borderRadius: 6 }">
            <template #icon><component :is="getStatusInfo(chatApp.status).icon" /></template>
            {{ getStatusInfo(chatApp.status).label }}
          </a-tag>
        </div>
      </template>
    </ChatDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import {
  ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined,
  BankOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined,
  ReadOutlined, TrophyOutlined, SendOutlined, MessageOutlined,
  DeleteOutlined, FileTextOutlined, InboxOutlined,
  SafetyCertificateOutlined, StopOutlined,
} from '@ant-design/icons-vue'
import ChatDrawer from '@/components/common/ChatDrawer.vue'
import type { Application } from '@/types'

const applications = ref<Application[]>([])
const detailApp = ref<Application | null>(null)
const chatApp = ref<Application | null>(null)
const messages = ref<any[]>([])
const inputMsg = ref('')
const activeFilter = ref<string | null>(null)
const timeFilter = ref<number | null>(null)
const chatContainerRef = ref<HTMLDivElement>()

const timeFilters = [
  { label: '三天内', value: 3 },
  { label: '七天内', value: 7 },
  { label: '一个月内', value: 30 },
]

function loadApps() { applications.value = JSON.parse(localStorage.getItem('applications') || '[]') }
loadApps()

const pendingCount = computed(() => applications.value.filter(a => a.status === 'pending').length)
const acceptedCount = computed(() => applications.value.filter(a => a.status === 'accepted').length)
const rejectedCount = computed(() => applications.value.filter(a => a.status === 'rejected').length)

const statItems = computed(() => [
  { label: '全部简历', value: applications.value.length, color: '#475569', accent: 'accent-gray', iconBg: 'icon-gray', icon: FileTextOutlined },
  { label: '待处理', value: pendingCount.value, color: '#2563EB', accent: 'accent-blue', iconBg: 'icon-blue', icon: ClockCircleOutlined },
  { label: '已通过', value: acceptedCount.value, color: '#16A34A', accent: 'accent-green', iconBg: 'icon-green', icon: SafetyCertificateOutlined },
  { label: '已拒绝', value: rejectedCount.value, color: '#EF4444', accent: 'accent-red', iconBg: 'icon-red', icon: StopOutlined },
])

const filterTabs = computed(() => [
  { key: null, label: '全部', count: applications.value.length },
  { key: 'pending', label: '待处理', count: pendingCount.value },
  { key: 'accepted', label: '已通过', count: acceptedCount.value },
  { key: 'rejected', label: '已拒绝', count: rejectedCount.value },
])

const filteredApps = computed(() => applications.value.filter(a => {
  if (activeFilter.value && a.status !== activeFilter.value) return false
  if (timeFilter.value && new Date(a.created_at).getTime() < Date.now() - timeFilter.value * 86400000) return false
  return true
}))

const resumeData = computed(() => {
  if (!detailApp.value) return { phone: '-', city: '-', years_of_exp: 0, education: '-', school: '-', major: '-', skills: [], summary: '-', experience: [] }
  return detailApp.value.resume || { phone: '未填写', city: '未填写', years_of_exp: 0, education: '未填写', school: '未填写', major: '未填写', skills: [], summary: '暂无', experience: [] }
})

function getStatusInfo(status: string) {
  const map: Record<string, any> = {
    pending: { color: 'processing', label: '待处理', icon: ClockCircleOutlined, desc: '等待您的审核处理' },
    accepted: { color: 'success', label: '已通过', icon: CheckCircleOutlined, desc: '已通过，可以安排面试' },
    rejected: { color: 'error', label: '已拒绝', icon: CloseCircleOutlined, desc: '已拒绝该申请' },
  }
  return map[status] || map.pending
}

function getUnreadCount(appId: number) { return Number(localStorage.getItem(`unread_hr_${appId}`) || '0') }

function updateStatus(id: number, status: string) {
  const app = applications.value.find(a => a.id === id)
  const next = applications.value.map(a => a.id === id ? { ...a, status } : a)
  if (status === 'accepted' && app) {
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    if (!filled.includes(app.position_id)) { filled.push(app.position_id); localStorage.setItem('filled_positions', JSON.stringify(filled)) }
    for (const a of next) { if (a.id !== id && a.position_id === app.position_id && a.status === 'pending') a.status = 'rejected' }
  }
  applications.value = next; localStorage.setItem('applications', JSON.stringify(next))
}

function deleteApplication(id: number) {
  const next = applications.value.filter(a => a.id !== id)
  localStorage.setItem('applications', JSON.stringify(next))
  localStorage.removeItem(`chat_${id}`); localStorage.removeItem(`unread_user_${id}`); localStorage.removeItem(`unread_hr_${id}`)
  applications.value = next
  if (detailApp.value?.id === id) detailApp.value = null
  if (chatApp.value?.id === id) chatApp.value = null
}

function openChat(app: Application) {
  detailApp.value = null; chatApp.value = app
  messages.value = JSON.parse(localStorage.getItem(`chat_${app.id}`) || '[]')
  localStorage.setItem(`unread_hr_${app.id}`, '0')
}

function sendMessage() {
  if (!inputMsg.value.trim() || !detailApp.value) return
  const msg = { id: Date.now(), sender: 'hr', content: inputMsg.value.trim(), created_at: new Date().toISOString() }
  const key = `chat_${detailApp.value.id}`
  const existing = JSON.parse(localStorage.getItem(key) || '[]'); existing.push(msg)
  localStorage.setItem(key, JSON.stringify(existing))
  localStorage.setItem(`unread_user_${detailApp.value.id}`, String(Number(localStorage.getItem(`unread_user_${detailApp.value.id}`) || '0') + 1))
  messages.value = [...existing]; inputMsg.value = ''
}

watch(detailApp, (val) => {
  if (val) {
    messages.value = JSON.parse(localStorage.getItem(`chat_${val.id}`) || '[]')
    localStorage.setItem(`unread_hr_${val.id}`, '0')
  }
})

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

.stat-info { min-width: 0; }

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
  margin-bottom: 12px;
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

.filter-tab:hover { border-color: #BFDBFE; color: #2563EB; }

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

.filter-tab.active .tab-badge { background: #2563EB; color: #fff; }

/* ==================== Time Filter ==================== */
.time-filter-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.time-filter-tab {
  padding: 5px 14px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #94A3B8;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.2s;
}

.time-filter-tab:hover { border-color: #BFDBFE; color: #2563EB; }

.time-filter-tab.active {
  background: #EFF6FF;
  color: #2563EB;
  border-color: #BFDBFE;
}

/* ==================== Empty State ==================== */
.empty-state {
  text-align: center;
  padding: 72px 24px;
  background: #fff;
  border-radius: 16px;
  border: 1px solid #E2E8F0;
}

.empty-icon { font-size: 52px; color: #CBD5E1; margin-bottom: 16px; }

.empty-text {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 0 0 6px;
}

.empty-hint { font-size: 13px; color: #94A3B8; margin: 0; }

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

.app-card.has-unread {
  background: linear-gradient(135deg, #FEFEFF 0%, #F8FAFF 100%);
  border-color: #DBEAFE;
}

/* ==================== Avatar ==================== */
.app-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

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

.app-card:hover .app-avatar { transform: scale(1.05); }

.avatar-blue { background: linear-gradient(135deg, #DBEAFE, #BFDBFE); color: #2563EB; }
.avatar-purple { background: linear-gradient(135deg, #EDE9FE, #DDD6FE); color: #7C3AED; }
.avatar-green { background: linear-gradient(135deg, #DCFCE7, #BBF7D0); color: #16A34A; }
.avatar-cyan { background: linear-gradient(135deg, #CFFAFE, #A5F3FC); color: #0891B2; }
.avatar-orange { background: linear-gradient(135deg, #FEF3C7, #FDE68A); color: #D97706; }

.unread-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #EF4444;
  border: 2px solid #fff;
  animation: pulse-dot 2s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

/* ==================== App Info ==================== */
.app-info { flex: 1; min-width: 0; }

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
  flex-wrap: wrap;
}

.app-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.app-meta-dot { color: #CBD5E1; }

.app-desc { font-size: 12px; color: #94A3B8; }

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

.action-item:hover { background: #F1F5F9; }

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

.action-icon-btn.has-unread { color: #EF4444; background: #FEF2F2; border-color: #FECACA; }

.action-item:hover .action-icon-btn { color: #2563EB; background: #EFF6FF; border-color: #BFDBFE; }

.accept-btn { color: #16A34A; background: #F0FDF4; border-color: #BBF7D0; }
.action-item:hover .accept-btn { color: #16A34A; background: #DCFCE7; border-color: #86EFAC; }

.reject-btn { color: #EF4444; background: #FEF2F2; border-color: #FECACA; }
.action-item:hover .reject-btn { color: #EF4444; background: #FEE2E2; border-color: #FCA5A5; }

.delete-action:hover .action-icon-btn { color: #EF4444; background: #FEF2F2; border-color: #FECACA; }

.action-label {
  font-size: 11px;
  color: #94A3B8;
  font-weight: 500;
}

/* ==================== Section Title (Modal) ==================== */
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: #0F172A;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ==================== Chat Bubbles ==================== */
.chat-bubble { max-width: 85%; padding: 8px 14px; font-size: 13px; line-height: 1.6; }
.chat-bubble.mine { background: #2563EB; color: #fff; border-radius: 14px 14px 4px 14px; }
.chat-bubble.other { background: #F1F5F9; color: #1E293B; border-radius: 14px 14px 14px 4px; }

/* ==================== Responsive ==================== */
@media (max-width: 768px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .app-card { padding: 16px; gap: 12px; }
  .app-desc { display: none; }
  .time-filter-row { flex-wrap: wrap; }
}
</style>
