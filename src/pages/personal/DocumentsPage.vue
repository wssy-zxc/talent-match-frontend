<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon blue"><FileTextOutlined /></div>
        <div class="page-header-text">
          <h3>文档管理</h3>
          <div class="page-header-subtitle">上传简历，AI 将自动解析并匹配最佳职位</div>
        </div>
      </div>
    </div>

    <div class="upload-card">
      <a-upload
        accept=".pdf,.doc,.docx"
        :show-upload-list="false"
        :before-upload="handleUpload"
        :disabled="uploading"
        draggable
        class="upload-area"
      >
        <div class="upload-body">
          <div class="upload-icon-wrapper">
            <CloudUploadOutlined />
          </div>
          <p class="upload-title">拖拽或点击上传简历</p>
          <p class="upload-hint">支持 PDF / DOC / DOCX 格式，最大 10MB</p>
          <div class="upload-badge">AI 智能解析</div>
        </div>
      </a-upload>
    </div>

    <a-card class="section-card">
      <template #title>
        <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
          <FileTextOutlined style="color: #2563eb" />
          我的文档
        </span>
      </template>
      <a-spin :spinning="loading">
        <a-empty v-if="docs.length === 0" description="暂无文档，请上传简历" />
        <a-list v-else :data-source="docs">
          <template #renderItem="{ item: doc }">
            <a-list-item
              class="dashboard-list-item"
              :style="{
                background: selectedDoc?.id === doc.id ? 'linear-gradient(135deg, #EFF6FF, #F5F3FF)' : undefined,
                borderColor: selectedDoc?.id === doc.id ? '#BFDBFE' : undefined,
              }"
              @click="viewParsed(doc)"
            >
              <template #actions>
                <a-button type="link" @click.stop="viewParsed(doc)" style="font-weight: 500">查看解析</a-button>
                <a-popconfirm
                  title="确认删除该文档？"
                  ok-text="删除"
                  cancel-text="取消"
                  :ok-button-props="{ danger: true }"
                  @confirm="handleDelete(doc.id)"
                >
                  <a-button type="link" danger @click.stop>删除</a-button>
                </a-popconfirm>
              </template>
              <a-list-item-meta>
                <template #title>
                  <a-space>
                    <span style="font-weight: 600; color: #1e293b">{{ doc.file_name }}</span>
                    <a-tag :color="statusConfig[doc.parse_status]?.color" style="border-radius: 6px">
                      <component :is="statusConfig[doc.parse_status]?.icon" />
                      {{ statusConfig[doc.parse_status]?.text }}
                    </a-tag>
                  </a-space>
                </template>
                <template #description>
                  <span style="color: #94a3b8; font-size: 13px">
                    {{ (doc.file_size / 1024).toFixed(0) }}KB · {{ new Date(doc.created_at).toLocaleDateString() }}
                  </span>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </template>
        </a-list>
      </a-spin>
    </a-card>

    <a-card
      v-if="parsed?.structured_data"
      class="section-card"
    >
      <template #title>
        <span style="font-weight: 600; font-size: 15px; display: flex; align-items: center; gap: 8px">
          <CheckCircleOutlined style="color: #16a34a" />
          解析结果
        </span>
      </template>
      <a-descriptions :column="1" bordered size="small">
        <a-descriptions-item
          v-for="(value, key) in parsed.structured_data"
          :key="key"
          :label="fieldLabels[key] || key"
        >
          <template v-if="Array.isArray(value)">
            <template v-for="(v, i) in value" :key="i">
              <div v-if="typeof v === 'object'" style="margin-bottom: 8px; padding: 8px 12px; background: #f8fafc; border-radius: 8px">
                <div v-for="(val, k) in v" :key="k" style="margin-bottom: 2px">
                  <a-typography-text type="secondary" style="font-size: 12px">{{ k }}:</a-typography-text> {{ String(val) }}
                </div>
              </div>
              <a-tag v-else style="border-radius: 6px; margin-bottom: 4px">{{ v }}</a-tag>
            </template>
          </template>
          <template v-else>{{ String(value) }}</template>
        </a-descriptions-item>
      </a-descriptions>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { message, notification, Button } from 'ant-design-vue'
import {
  CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined,
  SyncOutlined, FileTextOutlined, CloudUploadOutlined, RightOutlined,
} from '@ant-design/icons-vue'
import { documentsApi } from '@/api'
import type { Document, ParsedResult } from '@/types'

const fieldLabels: Record<string, string> = {
  name: '姓名', phone: '电话', email: '邮箱', city: '城市',
  skills: '技能', experience: '工作经历', education: '教育经历',
}

const statusConfig: Record<string, { color: string; icon: any; text: string }> = {
  pending: { color: 'default', icon: ClockCircleOutlined, text: '等待解析' },
  processing: { color: 'blue', icon: SyncOutlined, text: '解析中...' },
  success: { color: 'green', icon: CheckCircleOutlined, text: '解析成功' },
  failed: { color: 'red', icon: CloseCircleOutlined, text: '解析失败' },
}

const router = useRouter()
const docs = ref<Document[]>([])
const loading = ref(true)
const selectedDoc = ref<Document | null>(null)
const parsed = ref<ParsedResult | null>(null)
const uploading = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

const fetchDocs = async () => {
  try {
    const res = await documentsApi.list({ page: 1, page_size: 20 })
    docs.value = res.data.data.items
  } catch { /* ignore */ }
  finally { loading.value = false }
}

const clearPoll = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

onUnmounted(() => { clearPoll() })

const startPolling = () => {
  clearPoll()
  if (!selectedDoc.value || selectedDoc.value.parse_status !== 'processing') return
  pollTimer = setInterval(async () => {
    if (!selectedDoc.value) return
    try {
      const res = await documentsApi.getById(selectedDoc.value.id)
      const updated = res.data.data
      docs.value = docs.value.map(d => d.id === updated.id ? updated : d)
      if (updated.parse_status !== 'processing') {
        clearPoll()
        viewParsed(updated)
      }
    } catch { /* ignore */ }
  }, 3000)
}

watch(
  () => [selectedDoc.value?.id, selectedDoc.value?.parse_status],
  () => { startPolling() },
)

const handleUpload = async (file: File) => {
  uploading.value = true
  try {
    await documentsApi.upload(file)
    message.success('上传成功')
    fetchDocs()
    notification.info({
      key: 'profile-tip',
      message: '上传成功！',
      description: '请先完善个人档案信息，以便 AI 更精准地为您匹配职位。',
      btn: h(
        Button,
        {
          type: 'primary',
          size: 'small',
          onClick: () => {
            notification.destroy('profile-tip')
            router.push('/personal/profile')
          },
          style: { borderRadius: 6, fontWeight: 500 },
        },
        () => ['去完善档案 ', h(RightOutlined)],
      ),
      duration: 0,
    })
  } catch (e: any) {
    message.error(e?.message || '上传失败')
  } finally {
    uploading.value = false
  }
  return false
}

const handleDelete = async (id: number) => {
  await documentsApi.delete(id)
  message.success('删除成功')
  if (selectedDoc.value?.id === id) {
    selectedDoc.value = null
    parsed.value = null
  }
  fetchDocs()
}

const viewParsed = async (doc: Document) => {
  selectedDoc.value = doc
  if (doc.parse_status === 'success') {
    try {
      const res = await documentsApi.getParsed(doc.id)
      parsed.value = res.data.data
    } catch {
      parsed.value = null
    }
  } else {
    parsed.value = null
  }
}

fetchDocs()
</script>

<style scoped>
.upload-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: 2px dashed #CBD5E1;
  background: linear-gradient(180deg, #F8FAFC 0%, #fff 100%);
  transition: all 0.3s ease;
  overflow: hidden;
}
.upload-card:hover {
  border-color: #93C5FD;
  background: linear-gradient(180deg, #EFF6FF 0%, #fff 100%);
  box-shadow: 0 4px 20px rgba(37, 99, 235, 0.08);
}
:deep(.upload-area) {
  width: 100%;
}
:deep(.upload-area .ant-upload) {
  width: 100%;
}
.upload-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  text-align: center;
  cursor: pointer;
}
.upload-icon-wrapper {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, #DBEAFE, #BFDBFE);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  font-size: 30px;
  color: #2563EB;
  transition: transform 0.3s ease;
}
.upload-card:hover .upload-icon-wrapper {
  transform: scale(1.08);
}
.upload-title {
  font-size: 16px;
  font-weight: 600;
  color: #0F172A;
  margin: 0 0 6px;
}
.upload-hint {
  font-size: 13px;
  color: #94A3B8;
  margin: 0 0 16px;
}
.upload-badge {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  color: #2563EB;
  background: #EFF6FF;
  border: 1px solid #BFDBFE;
}
</style>
