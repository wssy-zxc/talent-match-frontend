<template>
  <a-spin v-if="loading" style="display: block; margin: 100px auto" />

  <div v-else class="animate-fadeIn">
    <div class="page-header" style="margin-bottom: 20px">
      <div class="page-header-left">
        <div class="page-header-icon blue"><FormOutlined /></div>
        <div class="page-header-text">
          <h3>{{ isEdit ? '编辑职位' : '发布职位' }}</h3>
          <div class="page-header-subtitle">{{ isEdit ? '修改职位信息' : '填写职位信息，发布招聘需求' }}</div>
        </div>
      </div>
    </div>

    <a-form :model="formModel" @finish="onFinish">
      <a-row :gutter="20">
        <!-- Left: Form Fields -->
        <a-col flex="auto">
          <!-- Blue: 基本信息 -->
          <div :style="sectionStyle('#2563EB', '#EFF6FF', '#BFDBFE')">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <div style="width: 4px; height: 20px; border-radius: 2px; background: #2563EB" />
              <span style="font-size: 16px; font-weight: 700; color: #1E40AF">基本信息</span>
            </div>
            <a-form-item name="title" :label="labelSpan('职位名称 *')" :rules="[{ required: true, message: '请输入职位名称' }]" style="margin-bottom: 14px">
              <a-input v-model:value="formModel.title" placeholder="如：高级后端工程师" style="border-radius: 8px; height: 40px" />
            </a-form-item>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item name="department" :label="labelSpan('部门')" style="margin-bottom: 0">
                  <a-input v-model:value="formModel.department" placeholder="如：技术部" style="border-radius: 8px; height: 40px" />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item name="city" :label="labelSpan('工作城市')" style="margin-bottom: 0">
                  <a-input v-model:value="formModel.city" placeholder="如：北京" style="border-radius: 8px; height: 40px" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- Purple: 薪资与要求 -->
          <div :style="sectionStyle('#7C3AED', '#F5F3FF', '#DDD6FE')">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <div style="width: 4px; height: 20px; border-radius: 2px; background: #7C3AED" />
              <span style="font-size: 16px; font-weight: 700; color: #6D28D9">薪资与要求</span>
            </div>
            <a-row :gutter="16" style="margin-bottom: 14px">
              <a-col :span="12">
                <a-form-item name="salary_min" :label="labelSpan('最低月薪 (元)')" style="margin-bottom: 0">
                  <a-input-number v-model:value="formModel.salary_min" :min="0" style="width: 100%; border-radius: 8px; height: 40px" placeholder="30000" />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item name="salary_max" :label="labelSpan('最高月薪 (元)')" style="margin-bottom: 0">
                  <a-input-number v-model:value="formModel.salary_max" :min="0" style="width: 100%; border-radius: 8px; height: 40px" placeholder="50000" />
                </a-form-item>
              </a-col>
            </a-row>
            <a-row :gutter="16">
              <a-col :span="12">
                <a-form-item name="experience_years" :label="labelSpan('经验要求')" style="margin-bottom: 0">
                  <a-input v-model:value="formModel.experience_years" placeholder="如：3-5年" style="border-radius: 8px; height: 40px" />
                </a-form-item>
              </a-col>
              <a-col :span="12">
                <a-form-item name="education_req" :label="labelSpan('学历要求')" style="margin-bottom: 0">
                  <a-select v-model:value="formModel.education_req" placeholder="请选择" :options="educationOptions" style="height: 40px" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>

          <!-- Green: 技能要求 -->
          <div :style="sectionStyle('#16A34A', '#F0FDF4', '#BBF7D0')">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <div style="width: 4px; height: 20px; border-radius: 2px; background: #16A34A" />
              <span style="font-size: 16px; font-weight: 700; color: #15803D">技能要求</span>
            </div>
            <div style="display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; min-height: 32px">
              <a-tag
                v-for="s in skills"
                :key="s"
                closable
                color="green"
                style="border-radius: 6px; padding: 3px 12px; font-size: 13px; font-weight: 500"
                @close="removeSkill(s)"
              >
                {{ s }}
              </a-tag>
              <span v-if="skills.length === 0" style="color: #86EFAC; font-size: 13px">请添加核心技能要求</span>
            </div>
            <a-input
              placeholder="输入技能后按回车添加"
              v-model:value="inputSkill"
              @press-enter="addSkill"
              @blur="addSkill"
              style="border-radius: 8px; height: 40px"
            >
              <template #prefix>
                <PlusOutlined style="color: #86EFAC" />
              </template>
            </a-input>
          </div>

          <!-- Orange: 岗位职责 -->
          <div :style="sectionStyle('#EA580C', '#FFF7ED', '#FED7AA')">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px">
              <div style="width: 4px; height: 20px; border-radius: 2px; background: #EA580C" />
              <span style="font-size: 16px; font-weight: 700; color: #C2410C">岗位职责</span>
            </div>
            <a-form-item name="responsibilities" style="margin-bottom: 0">
              <a-textarea v-model:value="formModel.responsibilities" :rows="5" placeholder="每行一条职责，如：&#10;负责核心系统架构设计&#10;指导团队技术方向&#10;参与代码评审" style="border-radius: 8px" />
            </a-form-item>
          </div>
        </a-col>

        <!-- Right: Sidebar -->
        <a-col flex="300px">
          <!-- File Upload -->
          <a-card style="border-radius: 14px; border: 1px solid #E2E8F0; margin-bottom: 16px" :body-style="{ padding: '20px' }">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px">
              <FileTextOutlined style="color: #2563EB; font-size: 16px" />
              <span style="font-size: 15px; font-weight: 700; color: #0F172A">职位附件</span>
            </div>
            <p style="font-size: 12px; color: #94A3B8; margin-bottom: 14px; line-height: 1.6">
              上传职位相关的附件，如JD文档、岗位说明等，支持 PDF、Word、图片格式
            </p>
            <a-upload
              v-model:file-list="fileList"
              :before-upload="() => false"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              multiple
              draggable
              style="border-radius: 10px; background: #FAFBFE; border-color: #E2E8F0"
            >
              <p class="ant-upload-drag-icon">
                <UploadOutlined style="color: #2563EB; font-size: 28px" />
              </p>
              <p style="font-size: 13px; color: #475569; font-weight: 500">
                点击或拖拽文件到此区域上传
              </p>
              <p style="font-size: 11px; color: #94A3B8">
                支持 PDF / Word / 图片
              </p>
            </a-upload>
            <div v-if="fileList.length > 0" style="margin-top: 12px">
              <div
                v-for="(f, i) in fileList"
                :key="i"
                style="display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 8px; background: #F8FAFC; margin-bottom: 6px"
              >
                <FileTextOutlined style="color: #2563EB; font-size: 14px" />
                <span style="flex: 1; font-size: 12px; color: #334155; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">
                  {{ f.name }}
                </span>
                <DeleteOutlined
                  style="color: #94A3B8; font-size: 12px; cursor: pointer"
                  @click="fileList.splice(i, 1)"
                />
              </div>
            </div>
          </a-card>

          <!-- Tips -->
          <a-card style="border-radius: 14px; border: 1px solid #E2E8F0; margin-bottom: 16px"
            :body-style="{ padding: '20px', background: 'linear-gradient(135deg, #F5F3FF, #EFF6FF)', borderRadius: 14 }">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px">
              <InfoCircleOutlined style="color: #7C3AED; font-size: 16px" />
              <span style="font-size: 15px; font-weight: 700; color: #0F172A">发布提示</span>
            </div>
            <div style="font-size: 12px; color: #64748B; line-height: 2">
              <div>职位名称和部门为必填项</div>
              <div>技能要求越精准，AI 匹配越高效</div>
              <div>岗位职责建议每行一条</div>
              <div>可上传 JD 文档补充职位描述</div>
            </div>
          </a-card>

          <!-- Actions -->
          <a-card style="border-radius: 14px; border: 1px solid #E2E8F0" :body-style="{ padding: '20px' }">
            <a-button
              type="primary"
              html-type="submit"
              :loading="saving"
              block
              style="height: 44px; font-weight: 600; border-radius: 10px; font-size: 15px; margin-bottom: 10px"
            >
              {{ isEdit ? '保存修改' : '发布职位' }}
            </a-button>
            <a-button
              block
              @click="router.back()"
              style="height: 44px; border-radius: 10px; font-weight: 500"
            >
              取消
            </a-button>
          </a-card>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined, FormOutlined, UploadOutlined, FileTextOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons-vue'
import { positionsApi } from '@/api'

const route = useRoute()
const router = useRouter()

const formModel = reactive<Record<string, any>>({
  title: '',
  department: '',
  city: '',
  salary_min: undefined,
  salary_max: undefined,
  experience_years: '',
  education_req: undefined,
  responsibilities: '',
})

const loading = ref(!!route.params.id)
const saving = ref(false)
const skills = ref<string[]>([])
const inputSkill = ref('')
const fileList = ref<any[]>([])

const isEdit = !!route.params.id

const educationOptions = ['大专及以上', '本科及以上', '硕士及以上', '不限'].map(v => ({ label: v, value: v }))

const labelSpan = (text: string) => h('span', { style: 'font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 8px; display: block' }, text)

const sectionStyle = (color: string, bg: string, border: string) => ({
  background: bg,
  border: `1px solid ${border}`,
  borderRadius: '14px',
  padding: '20px 24px',
  marginBottom: '16px',
})

const defaultForm = {
  title: '', department: '', city: '',
  salary_min: undefined, salary_max: undefined,
  experience_years: '', education_req: undefined,
  responsibilities: '',
}

const resetForm = () => {
  Object.assign(formModel, defaultForm)
}

watch(
  () => route.params.id,
  (id) => {
    if (!id) {
      resetForm()
      skills.value = []
      fileList.value = []
      loading.value = false
      return
    }
    positionsApi.list({ page: 1, page_size: 100 })
      .then(r => {
        const p = r.data.data.items.find((item: any) => item.id === Number(id))
        if (p) {
          Object.assign(formModel, {
            ...p,
            responsibilities: Array.isArray(p.responsibilities)
              ? p.responsibilities.join('\n')
              : p.responsibilities || '',
          })
          skills.value = p.requirements?.skills || []
        } else {
          message.error('职位不存在')
        }
      })
      .catch(() => message.error('加载失败'))
      .finally(() => { loading.value = false })
  },
  { immediate: true }
)

const addSkill = () => {
  const s = inputSkill.value.trim()
  if (s && !skills.value.includes(s)) {
    skills.value.push(s)
    inputSkill.value = ''
  }
}

const removeSkill = (s: string) => {
  skills.value = skills.value.filter(sk => sk !== s)
}

const onFinish = async (values: Record<string, unknown>) => {
  saving.value = true
  try {
    const rawResp = values.responsibilities
    const resp = Array.isArray(rawResp) ? rawResp
      : typeof rawResp === 'string' ? rawResp.split('\n').filter(Boolean)
      : []
    const data = {
      ...values,
      responsibilities: resp,
      requirements: { ...((values.requirements as object) || {}), skills: skills.value },
      attachments: fileList.value.map((f: any) => ({ name: f.name, size: f.size, type: f.type })),
    }
    const id = route.params.id
    if (isEdit) {
      await positionsApi.update(Number(id), data)
      message.success('更新成功')
    } else {
      await positionsApi.create(data)
      message.success('发布成功')
    }
    router.push('/enterprise/positions')
  } catch (e: any) { message.error(e?.message || '保存失败') }
  finally { saving.value = false }
}
</script>
