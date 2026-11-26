<template>
  <div class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon blue"><UserOutlined /></div>
        <div class="page-header-text">
          <h3>个人档案</h3>
          <div class="page-header-subtitle">基本信息从简历自动提取，求职意向手动填写</div>
        </div>
      </div>
      <a-button
        type="primary"
        :loading="saving"
        @click="handleSave"
        style="height: 36px; border-radius: 8px; font-weight: 600"
      >
        <template #icon><SaveOutlined /></template>
        保存
      </a-button>
    </div>

    <a-spin v-if="loading" style="display: block; margin: 100px auto" />

    <template v-else>
      <a-row :gutter="24">
        <a-col flex="1" style="min-width: 0">
          <a-form :model="formData" layout="vertical" size="middle">
            <!-- Basic Info - read only -->
            <div class="info-section info-section-blue">
              <div class="info-section-header header-blue">
                <span class="header-bar bar-blue"></span>
                基本信息
                <a-tag color="blue" style="border-radius: 6px; margin-left: 4px; font-size: 11px">简历提取</a-tag>
              </div>
              <div style="padding: 20px 24px">
                <a-row :gutter="16">
                  <a-col :span="12">
                    <div class="readonly-field">
                      <div class="readonly-label"><UserOutlined style="font-size: 12px" /> 姓名</div>
                      <div :class="['readonly-value', { filled: profile?.name }]">{{ profile?.name || '上传简历后自动提取' }}</div>
                    </div>
                  </a-col>
                  <a-col :span="12">
                    <div class="readonly-field">
                      <div class="readonly-label"><PhoneOutlined style="font-size: 12px" /> 手机号</div>
                      <div :class="['readonly-value', { filled: profile?.phone }]">{{ profile?.phone || '上传简历后自动提取' }}</div>
                    </div>
                  </a-col>
                  <a-col :span="12">
                    <div class="readonly-field">
                      <div class="readonly-label"><EnvironmentOutlined style="font-size: 12px" /> 居住城市</div>
                      <div :class="['readonly-value', { filled: profile?.city }]">{{ profile?.city || '上传简历后自动提取' }}</div>
                    </div>
                  </a-col>
                  <a-col :span="12">
                    <div class="readonly-field">
                      <div class="readonly-label"><ReadOutlined style="font-size: 12px" /> 最高学历</div>
                      <div :class="['readonly-value', { filled: profile?.education }]">{{ profile?.education || '上传简历后自动提取' }}</div>
                    </div>
                  </a-col>
                </a-row>
              </div>
            </div>

            <!-- Job Intent - editable -->
            <div class="info-section info-section-purple">
              <div class="info-section-header header-purple">
                <span class="header-bar bar-purple"></span>
                求职意向
              </div>
              <div style="padding: 20px 24px">
                <a-row :gutter="16">
                  <a-col :span="8">
                    <a-form-item name="intent_job" label="意向岗位" style="margin-bottom: 0">
                      <a-input v-model:value="formData.intent_job" placeholder="如：后端工程师" />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item name="intent_city" label="意向城市" style="margin-bottom: 0">
                      <a-input v-model:value="formData.intent_city" placeholder="如：北京,上海" />
                    </a-form-item>
                  </a-col>
                  <a-col :span="8">
                    <a-form-item name="years_of_exp" label="工作年限" style="margin-bottom: 0">
                      <a-input-number v-model:value="formData.years_of_exp" :min="0" :max="50" style="width: 100%" placeholder="年" />
                    </a-form-item>
                  </a-col>
                </a-row>
              </div>
            </div>

            <!-- Summary - read only -->
            <div class="info-section info-section-green">
              <div class="info-section-header header-green">
                <span class="header-bar bar-green"></span>
                个人简介
                <a-tag color="green" style="border-radius: 6px; margin-left: 4px; font-size: 11px">简历提取</a-tag>
              </div>
              <div style="padding: 20px 24px">
                <div :class="['summary-content', { filled: profile?.summary }]">
                  {{ profile?.summary || '暂无简介，上传简历后自动提取' }}
                </div>
              </div>
            </div>
          </a-form>
        </a-col>

        <a-col flex="260px" style="min-width: 0">
          <div class="sidebar-card sidebar-orange">
            <div class="sidebar-card-header header-orange">档案标签</div>
            <div style="padding: 16px 20px; display: flex; flex-wrap: wrap; gap: 8px">
              <a-tag v-if="formData.intent_job" color="blue" style="border-radius: 6px; padding: 2px 12px">{{ formData.intent_job }}</a-tag>
              <span v-else style="color: #cbd5e1; font-size: 13px">暂无标签</span>
              <a-tag v-if="formData.intent_city" color="purple" style="border-radius: 6px; padding: 2px 12px">{{ formData.intent_city }}</a-tag>
              <a-tag v-if="formData.education" color="cyan" style="border-radius: 6px; padding: 2px 12px">{{ formData.education }}</a-tag>
              <a-tag v-if="formData.years_of_exp != null" color="orange" style="border-radius: 6px; padding: 2px 12px">{{ formData.years_of_exp }} 年</a-tag>
            </div>
          </div>

          <div class="sidebar-card sidebar-cyan" style="margin-top: 20px">
            <div class="sidebar-card-header header-cyan">快速提示</div>
            <div style="padding: 16px 20px; font-size: 13px; color: #0e7490; line-height: 1.8">
              <p>· 基本信息从上传的简历中自动提取</p>
              <p>· 求职意向需要手动填写</p>
              <p>· 简历越完整，匹配越精准</p>
            </div>
          </div>
        </a-col>
      </a-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import {
  UserOutlined, SaveOutlined, PhoneOutlined, EnvironmentOutlined, ReadOutlined,
} from '@ant-design/icons-vue'
import { usersApi } from '@/api'
import type { PersonalProfile } from '@/types'

const loading = ref(true)
const saving = ref(false)
const profile = ref<PersonalProfile | null>(null)
const formData = reactive<Record<string, any>>({})

onMounted(() => {
  usersApi.getProfile()
    .then(r => {
      const data = r.data.data
      Object.assign(formData, data)
      profile.value = data as PersonalProfile
    })
    .catch(() => message.error('加载失败'))
    .finally(() => { loading.value = false })
})

const handleSave = async () => {
  try {
    saving.value = true
    await usersApi.updateProfile(formData)
    if (profile.value) {
      Object.assign(profile.value, formData)
    }
    message.success('保存成功')
  } catch (e: any) {
    message.error(e?.message || '保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.info-section {
  border-radius: 14px;
  overflow: hidden;
}
.info-section-blue {
  border: 1px solid #dbeafe;
  background: linear-gradient(135deg, #eff6ff 0%, #f0f4ff 100%);
}
.info-section-purple {
  border: 1px solid #e9d5ff;
  background: linear-gradient(135deg, #faf5ff 0%, #f5f3ff 100%);
  margin-top: 20px;
}
.info-section-green {
  border: 1px solid #bbf7d0;
  background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  margin-top: 20px;
}
.info-section-header {
  padding: 14px 24px;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid;
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-blue {
  background: rgba(37, 99, 235, 0.06);
  border-bottom-color: #dbeafe;
  color: #1e40af;
}
.header-purple {
  background: rgba(124, 58, 237, 0.06);
  border-bottom-color: #e9d5ff;
  color: #5b21b6;
}
.header-green {
  background: rgba(22, 163, 74, 0.06);
  border-bottom-color: #bbf7d0;
  color: #166534;
}
.header-bar {
  width: 4px;
  height: 16px;
  border-radius: 2px;
  display: inline-block;
}
.bar-blue {
  background: linear-gradient(180deg, #2563eb, #3b82f6);
}
.bar-purple {
  background: linear-gradient(180deg, #7c3aed, #8b5cf6);
}
.bar-green {
  background: linear-gradient(180deg, #16a34a, #22c55e);
}
.readonly-field {
  margin-bottom: 14px;
}
.readonly-label {
  font-size: 12px;
  color: #6b7fa3;
  margin-bottom: 6px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}
.readonly-value {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
}
.readonly-value.filled {
  color: #1e293b;
  background: #f0f4ff;
  border-color: #dbeafe;
}
.summary-content {
  font-size: 14px;
  color: #86efac;
  line-height: 1.8;
  background: transparent;
  border-radius: 10px;
  padding: 16px 20px;
  min-height: 56px;
}
.summary-content.filled {
  color: #166534;
  background: rgba(255, 255, 255, 0.7);
}
.sidebar-card {
  border-radius: 14px;
  overflow: hidden;
}
.sidebar-orange {
  border: 1px solid #fed7aa;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
}
.sidebar-cyan {
  border: 1px solid #a5f3fc;
  background: linear-gradient(135deg, #ecfeff 0%, #f0f9ff 100%);
}
.sidebar-card-header {
  padding: 14px 20px;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid;
}
.header-orange {
  background: rgba(217, 119, 6, 0.06);
  border-bottom-color: #fed7aa;
  color: #92400e;
}
.header-cyan {
  background: rgba(8, 145, 178, 0.06);
  border-bottom-color: #a5f3fc;
  color: #155e75;
}
</style>
