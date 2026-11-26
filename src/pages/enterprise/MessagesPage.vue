<template>
  <div class="animate-fadeIn">
    <!-- Page Header -->
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon purple"><MessageOutlined /></div>
        <div class="page-header-text">
          <h3>消息中心</h3>
          <div class="page-header-subtitle">
            {{ totalUnread > 0 ? `您有 ${totalUnread} 条未读消息` : '暂无未读消息' }}
          </div>
        </div>
      </div>
      <a-popconfirm
        v-if="chatEntries.length > 0"
        title="一键清空"
        description="确认清空所有对话记录？此操作不可恢复。"
        ok-text="清空"
        cancel-text="取消"
        :ok-button-props="{ danger: true }"
        @confirm="clearAllConversations"
      >
        <a-button
          :icon="h(ClearOutlined)"
          danger
          style="border-radius: 8px; font-weight: 500"
        >
          一键清空
        </a-button>
      </a-popconfirm>
    </div>

    <!-- Stats -->
    <div class="msg-stats" v-if="chatEntries.length > 0">
      <div class="msg-stat-item">
        <div class="msg-stat-icon icon-blue"><MessageOutlined /></div>
        <div class="msg-stat-info">
          <div class="msg-stat-label">会话总数</div>
          <div class="msg-stat-value">{{ chatEntries.length }}</div>
        </div>
      </div>
      <div class="msg-stat-item">
        <div class="msg-stat-icon icon-red"><BellOutlined /></div>
        <div class="msg-stat-info">
          <div class="msg-stat-label">未读消息</div>
          <div class="msg-stat-value" :style="{ color: totalUnread > 0 ? '#EF4444' : '#94A3B8' }">{{ totalUnread }}</div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="chatEntries.length === 0" class="empty-state">
      <div class="empty-icon">
        <InboxOutlined />
      </div>
      <p class="empty-text">暂无消息</p>
      <p class="empty-hint">收到简历或推荐候选人后可在此沟通</p>
    </div>

    <!-- Message List -->
    <div v-else class="msg-list">
      <div
        v-for="(entry, i) in chatEntries"
        :key="entry.key"
        class="msg-card animate-fadeInUp"
        :class="{ 'has-unread': getUnread(entry) > 0 }"
        :style="{ animationDelay: `${i * 60}ms` }"
        @click="activeChat = entry"
      >
        <!-- Avatar -->
        <div class="msg-avatar-wrapper">
          <div class="msg-avatar" :class="getAvatarColor(entry.name)">
            {{ (entry.name || '用').charAt(0) }}
          </div>
          <div v-if="getUnread(entry) > 0" class="unread-dot" />
        </div>

        <!-- Content -->
        <div class="msg-content">
          <div class="msg-top-row">
            <span class="msg-company">{{ entry.name }}</span>
            <span class="msg-time" v-if="entry.time">{{ entry.time }}</span>
          </div>
          <div class="msg-mid-row">
            <span class="msg-position">
              <BankOutlined />
              {{ entry.subtitle }}
            </span>
          </div>
          <div class="msg-preview">
            <span v-if="getUnread(entry) > 0" class="unread-count">{{ getUnread(entry) }} 条新消息</span>
            <span v-else>{{ entry.lastMsg || '点击进入对话' }}</span>
          </div>
        </div>

        <!-- Unread Badge -->
        <div v-if="getUnread(entry) > 0" class="msg-unread-badge">
          {{ getUnread(entry) > 99 ? '99+' : getUnread(entry) }}
        </div>

        <!-- Delete -->
        <a-popconfirm
          title="删除对话"
          description="确认删除该对话记录？"
          ok-text="删除"
          cancel-text="取消"
          :ok-button-props="{ danger: true }"
          @confirm="(e: Event) => { e?.stopPropagation(); deleteConversation(entry) }"
          @cancel="(e: Event) => e?.stopPropagation()"
        >
          <div class="msg-delete-btn" @click.stop>
            <DeleteOutlined />
          </div>
        </a-popconfirm>
      </div>
    </div>

    <!-- Chat Drawer -->
    <ChatDrawer
      v-if="activeChat"
      :open="!!activeChat"
      @close="activeChat = null"
      :storageKey="getChatStorageKey(activeChat)"
      sender="hr"
      :unreadKey="activeChat.unreadKey || undefined"
      :systemText="`开始与 ${activeChat.name} 沟通`"
    >
      <template #header>
        <div :style="{ display: 'flex', alignItems: 'center', gap: 12 }">
          <div class="msg-avatar" :class="getAvatarColor(activeChat.name)" :style="{ width: 42, height: 42, borderRadius: 12, fontSize: 16 }">
            {{ (activeChat.name || '用').charAt(0) }}
          </div>
          <div :style="{ flex: 1 }">
            <div :style="{ fontWeight: 700, fontSize: 16, color: '#0F172A' }">{{ activeChat.name }}</div>
            <div :style="{ fontSize: 12, color: '#64748B', marginTop: 2 }">{{ activeChat.subtitle }}</div>
          </div>
        </div>
      </template>
    </ChatDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, h } from 'vue'
import {
  MessageOutlined, BankOutlined, UserOutlined,
  DeleteOutlined, ClearOutlined, InboxOutlined, BellOutlined,
} from '@ant-design/icons-vue'
import ChatDrawer from '@/components/common/ChatDrawer.vue'

interface ChatEntry {
  key: string
  name: string
  subtitle: string
  unreadKey: string
  lastMsg?: string
  time?: string
}

const chatEntries = ref<ChatEntry[]>([])
const activeChat = ref<ChatEntry | null>(null)

const loadEntries = () => {
  const entries: ChatEntry[] = []

  // 从投递记录中获取对话
  const apps = JSON.parse(localStorage.getItem('applications') || '[]')
  for (const app of apps) {
    const msgs = JSON.parse(localStorage.getItem(`chat_${app.id}`) || '[]')
    const lastMsg = msgs[msgs.length - 1]
    entries.push({
      key: `app_${app.id}`,
      name: app.applicant_name,
      subtitle: `${app.position_title} · ${app.company_name}`,
      unreadKey: `unread_hr_${app.id}`,
      lastMsg: lastMsg?.content,
      time: lastMsg
        ? new Date(lastMsg.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        : undefined,
    })
  }

  // 从推荐候选人对话中获取
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i) || ''
    if (key.startsWith('chat_recommend_')) {
      const matchId = key.replace('chat_recommend_', '')
      const msgs = JSON.parse(localStorage.getItem(key) || '[]')
      if (msgs.length > 0) {
        const lastMsg = msgs[msgs.length - 1]
        entries.push({
          key: `recommend_${matchId}`,
          name: `候选人 #${matchId}`,
          subtitle: 'AI推荐候选人',
          unreadKey: '',
          lastMsg: lastMsg?.content,
          time: lastMsg
            ? new Date(lastMsg.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
            : undefined,
        })
      }
    }
  }

  chatEntries.value = entries
}

let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  loadEntries()
  timer = setInterval(() => { loadEntries() }, 3000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const getUnread = (entry: ChatEntry) => {
  if (!entry.unreadKey) return 0
  return Number(localStorage.getItem(entry.unreadKey) || '0')
}

const totalUnread = computed(() =>
  chatEntries.value.reduce((sum, e) => sum + getUnread(e), 0)
)

const deleteConversation = (entry: ChatEntry) => {
  if (entry.key.startsWith('app_')) {
    const appId = entry.key.replace('app_', '')
    localStorage.removeItem(`chat_${appId}`)
    localStorage.removeItem(`unread_hr_${appId}`)
    localStorage.removeItem(`unread_user_${appId}`)
  } else {
    const matchId = entry.key.replace('recommend_', '')
    localStorage.removeItem(`chat_recommend_${matchId}`)
  }
  chatEntries.value = chatEntries.value.filter(e => e.key !== entry.key)
  if (activeChat.value?.key === entry.key) activeChat.value = null
}

const clearAllConversations = () => {
  for (const entry of chatEntries.value) {
    if (entry.key.startsWith('app_')) {
      const appId = entry.key.replace('app_', '')
      localStorage.removeItem(`chat_${appId}`)
      localStorage.removeItem(`unread_hr_${appId}`)
      localStorage.removeItem(`unread_user_${appId}`)
    } else {
      const matchId = entry.key.replace('recommend_', '')
      localStorage.removeItem(`chat_recommend_${matchId}`)
    }
  }
  chatEntries.value = []
  activeChat.value = null
}

const getChatStorageKey = (entry: ChatEntry) =>
  entry.key.startsWith('app_')
    ? `chat_${entry.key.replace('app_', '')}`
    : `chat_recommend_${entry.key.replace('recommend_', '')}`

const avatarColors = ['blue', 'purple', 'green', 'cyan', 'orange']
const getAvatarColor = (name: string | undefined) => {
  const idx = (name || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0)
  return `avatar-${avatarColors[idx % avatarColors.length]}`
}
</script>

<style scoped>
/* ==================== Stats ==================== */
.msg-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.msg-stat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  flex: 1;
  transition: all 0.25s ease;
}

.msg-stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
}

.msg-stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.msg-stat-icon.icon-blue { background: #EFF6FF; color: #2563EB; }
.msg-stat-icon.icon-red { background: #FEF2F2; color: #EF4444; }

.msg-stat-label {
  font-size: 12px;
  color: #94A3B8;
  font-weight: 500;
  margin-bottom: 2px;
}

.msg-stat-value {
  font-size: 26px;
  font-weight: 800;
  color: #0F172A;
  line-height: 1.2;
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

/* ==================== Message List ==================== */
.msg-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.msg-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #E2E8F0;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
}

.msg-card:hover {
  border-color: #BFDBFE;
  box-shadow: 0 4px 20px rgba(37, 99, 235, 0.07);
  transform: translateY(-1px);
}

.msg-card.has-unread {
  background: linear-gradient(135deg, #FEFEFF 0%, #F8FAFF 100%);
  border-color: #DBEAFE;
}

/* ==================== Avatar ==================== */
.msg-avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.msg-avatar {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  font-weight: 700;
  transition: transform 0.2s ease;
}

.msg-card:hover .msg-avatar { transform: scale(1.05); }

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

/* ==================== Content ==================== */
.msg-content { flex: 1; min-width: 0; }

.msg-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.msg-company {
  font-size: 15px;
  font-weight: 700;
  color: #0F172A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.msg-time {
  font-size: 12px;
  color: #94A3B8;
  flex-shrink: 0;
  margin-left: 12px;
}

.msg-mid-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.msg-position {
  font-size: 13px;
  color: #64748B;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.msg-preview {
  font-size: 12px;
  color: #94A3B8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.msg-card.has-unread .msg-preview { color: #2563EB; font-weight: 500; }

.unread-count { color: #2563EB; font-weight: 600; }

/* ==================== Unread Badge ==================== */
.msg-unread-badge {
  min-width: 22px;
  height: 22px;
  border-radius: 11px;
  background: #EF4444;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  flex-shrink: 0;
}

/* ==================== Delete ==================== */
.msg-delete-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  cursor: pointer;
  color: #CBD5E1;
  font-size: 14px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.msg-delete-btn:hover { color: #EF4444; background: #FEF2F2; }

/* ==================== Responsive ==================== */
@media (max-width: 768px) {
  .msg-stats { flex-direction: column; gap: 10px; }
  .msg-card { padding: 14px 16px; }
  .msg-preview { display: none; }
}
</style>
