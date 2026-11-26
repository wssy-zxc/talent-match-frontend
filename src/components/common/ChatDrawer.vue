<template>
  <a-drawer
    :open="open"
    @close="emit('close')"
    placement="right"
    :width="400"
    :closable="false"
    :body-style="{ padding: 0 }"
  >
    <div style="display: flex; flex-direction: column; height: 100%">
      <!-- Header -->
      <div style="padding: 16px 20px; border-bottom: 1px solid #E2E8F0; background: linear-gradient(135deg, #EFF6FF, #F5F3FF)">
        <slot name="header" />
      </div>

      <!-- Messages -->
      <div ref="chatContainerRef" style="flex: 1; overflow-y: auto; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; background: #F8FAFC">
        <div v-if="systemText" style="text-align: center; padding: 4px 0">
          <span style="font-size: 11px; color: #94A3B8; background: #E2E8F0; padding: 3px 12px; border-radius: 10px">
            {{ systemText }}
          </span>
        </div>

        <div v-if="initialMessage" style="display: flex; justify-content: flex-end">
          <div class="chat-bubble mine">
            {{ initialMessage }}
          </div>
        </div>

        <div
          v-for="msg in messages"
          :key="msg.id"
          :style="{ display: 'flex', justifyContent: msg.sender === sender ? 'flex-end' : 'flex-start' }"
        >
          <div
            class="chat-bubble"
            :class="{ mine: msg.sender === sender, other: msg.sender !== sender }"
          >
            {{ msg.content }}
          </div>
        </div>
        <div ref="chatEndRef" />
      </div>

      <!-- Input -->
      <div style="display: flex; gap: 8px; padding: 12px 14px; border-top: 1px solid #E2E8F0; background: #fff">
        <a-input
          placeholder="输入消息..."
          v-model:value="inputMsg"
          @press-enter="sendMessage"
          :bordered="false"
          style="flex: 1; font-size: 13px"
        />
        <a-button type="primary" @click="sendMessage" style="border-radius: 8px; font-weight: 600">
          <template #icon><SendOutlined /></template>
          发送
        </a-button>
      </div>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted, nextTick } from 'vue'
import { SendOutlined } from '@ant-design/icons-vue'
import type { ChatMessage } from '@/types'

const props = defineProps<{
  open: boolean
  storageKey: string
  sender: ChatMessage['sender']
  unreadKey?: string
  initialMessage?: string
  systemText?: string
}>()

const emit = defineEmits<{
  close: []
}>()

const messages = ref<ChatMessage[]>([])
const inputMsg = ref('')
const chatEndRef = ref<HTMLDivElement>()
const chatContainerRef = ref<HTMLDivElement>()
let pollTimer: ReturnType<typeof setInterval> | null = null

function loadMessages() {
  messages.value = JSON.parse(localStorage.getItem(props.storageKey) || '[]')
}

function scrollToBottom() {
  nextTick(() => {
    chatEndRef.value?.scrollIntoView({ behavior: 'smooth' })
  })
}

function startPolling() {
  stopPolling()
  pollTimer = setInterval(() => {
    const msgs: ChatMessage[] = JSON.parse(localStorage.getItem(props.storageKey) || '[]')
    if (msgs.length !== messages.value.length) {
      messages.value = msgs
    }
  }, 2000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

watch(() => props.open, (val) => {
  if (val) {
    loadMessages()
    if (props.unreadKey) localStorage.setItem(props.unreadKey, '0')
    scrollToBottom()
    startPolling()
  } else {
    stopPolling()
  }
}, { immediate: true })

onUnmounted(() => {
  stopPolling()
})

function sendMessage() {
  if (!inputMsg.value.trim()) return
  const msg: ChatMessage = {
    id: Date.now(),
    sender: props.sender,
    content: inputMsg.value.trim(),
    created_at: new Date().toISOString(),
  }
  const existing: ChatMessage[] = JSON.parse(localStorage.getItem(props.storageKey) || '[]')
  existing.push(msg)
  localStorage.setItem(props.storageKey, JSON.stringify(existing))
  // Increment unread for the other party
  const unreadKey = props.unreadKey
  if (unreadKey) {
    const otherUnreadKey = unreadKey.includes('hr') ? unreadKey.replace('hr', 'user') : unreadKey.includes('user') ? unreadKey.replace('user', 'hr') : null
    if (otherUnreadKey) {
      localStorage.setItem(otherUnreadKey, String(Number(localStorage.getItem(otherUnreadKey) || '0') + 1))
    }
  }
  messages.value = [...existing]
  inputMsg.value = ''
  scrollToBottom()
}
</script>

<style scoped>
.chat-bubble {
  max-width: 85%;
  padding: 8px 14px;
  font-size: 13px;
  line-height: 1.6;
}
.chat-bubble.mine {
  background: #2563EB;
  color: #fff;
  border-radius: 14px 14px 4px 14px;
}
.chat-bubble.other {
  background: #F1F5F9;
  color: #1E293B;
  border-radius: 14px 14px 14px 4px;
}
</style>
