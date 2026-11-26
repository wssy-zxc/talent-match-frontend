<template>
  <a-spin v-if="loading" style="display: block; margin: 100px auto" />

  <div v-else class="animate-fadeIn">
    <div class="page-header">
      <div class="page-header-left">
        <div class="page-header-icon purple"><ShopOutlined /></div>
        <div class="page-header-text">
          <h3>企业档案</h3>
          <div class="page-header-subtitle">完善企业信息，让候选人更了解您的公司</div>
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

    <a-row :gutter="24">
      <a-col flex="1" style="min-width: 0">
        <a-form :model="formModel" layout="vertical" size="middle">
          <!-- Company Info -->
          <div class="form-section section-purple">
            <div class="section-header header-purple">
              <span class="section-bar bar-purple" />
              <span>公司信息</span>
              <a-tag color="purple" style="border-radius: 6px; margin-left: 4px; font-size: 11px">基本信息</a-tag>
            </div>
            <div class="section-body">
              <a-row :gutter="16">
                <a-col :span="12">
                  <a-form-item name="company_name" label="公司名称" :rules="[{ required: true, message: '请输入公司名称' }]" style="margin-bottom: 14px">
                    <a-input v-model:value="formModel.company_name" placeholder="请输入公司名称" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item name="industry" label="所属行业" style="margin-bottom: 14px">
                    <a-select v-model:value="formModel.industry" placeholder="请选择" :options="industryOptions" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item name="scale" label="公司规模" style="margin-bottom: 14px">
                    <a-select v-model:value="formModel.scale" placeholder="请选择" :options="scaleOptions" />
                  </a-form-item>
                </a-col>
                <a-col :span="12">
                  <a-form-item name="city" label="公司所在城市" style="margin-bottom: 0">
                    <a-input v-model:value="formModel.city" placeholder="如：北京" />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
          </div>

          <!-- Contact -->
          <div class="form-section section-blue" style="margin-top: 20px">
            <div class="section-header header-blue">
              <span class="section-bar bar-blue" />
              <span>联系方式</span>
              <a-tag color="blue" style="border-radius: 6px; margin-left: 4px; font-size: 11px">对已投递可见</a-tag>
            </div>
            <div class="section-body">
              <a-row :gutter="16">
                <a-col :span="8">
                  <a-form-item name="contact_name" label="联系人" :rules="[{ required: true, message: '请输入联系人' }]" style="margin-bottom: 14px">
                    <a-input v-model:value="formModel.contact_name" placeholder="联系人姓名" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item name="contact_phone" label="联系电话" style="margin-bottom: 14px">
                    <a-input v-model:value="formModel.contact_phone" placeholder="手机号" />
                  </a-form-item>
                </a-col>
                <a-col :span="8">
                  <a-form-item name="website" label="公司官网" style="margin-bottom: 0">
                    <a-input v-model:value="formModel.website" placeholder="https://" />
                  </a-form-item>
                </a-col>
              </a-row>
            </div>
          </div>

          <!-- Description -->
          <div class="form-section section-green" style="margin-top: 20px">
            <div class="section-header header-green">
              <span class="section-bar bar-green" />
              <span>公司简介</span>
              <a-tag color="green" style="border-radius: 6px; margin-left: 4px; font-size: 11px">展示在职位详情</a-tag>
            </div>
            <div class="section-body">
              <a-form-item name="description" label="介绍公司业务和文化" style="margin-bottom: 0">
                <a-textarea v-model:value="formModel.description" :rows="4" placeholder="例如：全球领先的互联网科技公司，致力于用技术推动信息普惠……" show-count :maxlength="500" />
              </a-form-item>
            </div>
          </div>
        </a-form>
      </a-col>

      <!-- Right sidebar -->
      <a-col flex="280px" style="min-width: 0">
        <!-- Company Logo Preview -->
        <div class="sidebar-card logo-card">
          <div class="logo-preview">
            <div class="logo-circle">
              {{ (formModel.company_name || '企').charAt(0) }}
            </div>
            <div class="logo-name">{{ formModel.company_name || '未填写公司名称' }}</div>
            <div class="logo-industry" v-if="formModel.industry">
              <TagOutlined /> {{ formModel.industry }}
            </div>
          </div>
        </div>

        <div class="sidebar-card amber" style="margin-top: 16px">
          <div class="sidebar-title">
            <SafetyCertificateOutlined />
            档案状态
          </div>
          <div class="sidebar-body">
            <div class="status-row">
              <span class="status-label"><ShopOutlined /> 公司名称</span>
              <span class="status-value" :class="{ filled: formModel.company_name }">{{ formModel.company_name || '未填写' }}</span>
            </div>
            <div class="status-row">
              <span class="status-label"><TagOutlined /> 所属行业</span>
              <span class="status-value" :class="{ filled: formModel.industry }">{{ formModel.industry || '未填写' }}</span>
            </div>
            <div class="status-row">
              <span class="status-label"><TeamOutlined /> 公司规模</span>
              <span class="status-value" :class="{ filled: formModel.scale }">{{ formModel.scale || '未填写' }}</span>
            </div>
            <div class="status-row">
              <span class="status-label"><EnvironmentOutlined /> 所在城市</span>
              <span class="status-value" :class="{ filled: formModel.city }">{{ formModel.city || '未填写' }}</span>
            </div>
          </div>
        </div>

        <div class="sidebar-card cyan" style="margin-top: 16px">
          <div class="sidebar-title">
            <InfoCircleOutlined />
            快速提示
          </div>
          <div class="sidebar-body tips">
            <p>完善企业信息可提升候选人信任度</p>
            <p>公司简介会展示在职位详情页</p>
            <p>联系方式仅对已投递候选人可见</p>
          </div>
        </div>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Form, message } from 'ant-design-vue'
import { ShopOutlined, SaveOutlined, SafetyCertificateOutlined, InfoCircleOutlined, TagOutlined, TeamOutlined, EnvironmentOutlined } from '@ant-design/icons-vue'
import { usersApi } from '@/api'

const formModel = reactive<Record<string, any>>({
  company_name: '',
  industry: '',
  scale: '',
  city: '',
  contact_name: '',
  contact_phone: '',
  website: '',
  description: '',
})

const { validate } = Form.useForm(formModel)
const loading = ref(true)
const saving = ref(false)

const industryOptions = ['互联网', '金融', '教育', '医疗', '制造'].map(v => ({ label: v, value: v }))
const scaleOptions = ['0-50人', '50-200人', '200-1000人', '1000-10000人', '10000人以上'].map(v => ({ label: v, value: v }))

onMounted(() => {
  usersApi.getProfile()
    .then(r => {
      Object.assign(formModel, r.data.data)
    })
    .catch(() => message.error('加载失败'))
    .finally(() => { loading.value = false })
})

const handleSave = async () => {
  try {
    await validate()
    saving.value = true
    await usersApi.updateProfile(formModel)
    message.success('保存成功')
  } catch (e: any) {
    if (e?.errorFields) return
    message.error(e?.message || '保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* ==================== Form Sections ==================== */
.form-section {
  border-radius: 14px;
  overflow: hidden;
}

.section-purple {
  border: 1px solid #E9D5FF;
  background: linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%);
}

.section-blue {
  border: 1px solid #DBEAFE;
  background: linear-gradient(135deg, #EFF6FF 0%, #F0F4FF 100%);
}

.section-green {
  border: 1px solid #BBF7D0;
  background: linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 24px;
  font-weight: 600;
  font-size: 15px;
  border-bottom: 1px solid;
}

.header-purple { color: #5B21B6; background: rgba(124, 58, 237, 0.06); border-bottom-color: #E9D5FF; }
.header-blue { color: #1E40AF; background: rgba(37, 99, 235, 0.06); border-bottom-color: #DBEAFE; }
.header-green { color: #166534; background: rgba(22, 163, 74, 0.06); border-bottom-color: #BBF7D0; }

.section-bar {
  width: 4px;
  height: 16px;
  border-radius: 2px;
  display: inline-block;
}

.bar-purple { background: linear-gradient(180deg, #7C3AED, #8B5CF6); }
.bar-blue { background: linear-gradient(180deg, #2563EB, #3B82F6); }
.bar-green { background: linear-gradient(180deg, #16A34A, #22C55E); }

.section-body {
  padding: 20px 24px;
}

/* ==================== Sidebar Cards ==================== */
.sidebar-card {
  border-radius: 14px;
  border: 1px solid;
  overflow: hidden;
}

/* Logo Card */
.logo-card {
  border-color: #DDD6FE;
  background: linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%);
}

.logo-preview {
  padding: 28px 20px;
  text-align: center;
}

.logo-circle {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: linear-gradient(135deg, #7C3AED, #2563EB);
  color: #fff;
  font-size: 28px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
  box-shadow: 0 8px 24px rgba(124, 58, 237, 0.25);
}

.logo-name {
  font-size: 15px;
  font-weight: 700;
  color: #1E293B;
  margin-bottom: 6px;
}

.logo-industry {
  font-size: 12px;
  color: #7C3AED;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

/* Amber Card */
.sidebar-card.amber {
  border-color: #FDE68A;
  background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  font-weight: 700;
  font-size: 14px;
  border-bottom: 1px solid;
}

.sidebar-card.amber .sidebar-title {
  color: #92400E;
  background: rgba(217, 119, 6, 0.06);
  border-bottom-color: #FDE68A;
}

.sidebar-body {
  padding: 16px 20px;
}

.status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(253, 230, 138, 0.6);
}

.status-row:last-child {
  border-bottom: none;
}

.status-label {
  font-size: 13px;
  color: #92400E;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-value {
  font-size: 13px;
  font-weight: 500;
  color: #D4D4D8;
}

.status-value.filled {
  font-weight: 700;
  color: #78350F;
}

/* Cyan Card */
.sidebar-card.cyan {
  border-color: #A5F3FC;
  background: linear-gradient(135deg, #ECFEFF 0%, #F0F9FF 100%);
}

.sidebar-card.cyan .sidebar-title {
  color: #155E75;
  background: rgba(8, 145, 178, 0.06);
  border-bottom-color: #A5F3FC;
}

.tips p {
  font-size: 13px;
  color: #0E7490;
  line-height: 2;
  margin: 0;
  padding-left: 14px;
  position: relative;
}

.tips p::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: linear-gradient(135deg, #06B6D4, #22D3EE);
  transform: translateY(-50%);
}
</style>
