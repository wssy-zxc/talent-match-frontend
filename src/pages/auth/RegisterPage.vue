<template>
  <div style="min-height: calc(100vh - 64px - 70px); display: flex; align-items: center; justify-content: center; background: #F8FAFC; position: relative; overflow: hidden">
    <div style="display: flex; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.08); background: #fff; width: 1000px; min-height: 740px">
      <!-- Left decorative panel -->
      <div style="flex: 0 0 44%; background: linear-gradient(135deg, #1e3a8a 0%, #2563EB 40%, #3B82F6 70%, #60A5FA 100%); display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px; position: relative; overflow: hidden">
        <div style="position: absolute; width: 200px; height: 200px; border-radius: 50%; border: 30px solid rgba(255,255,255,0.05); bottom: -60px; left: -60px" />
        <div style="position: absolute; width: 140px; height: 140px; border-radius: 50%; background: rgba(255,255,255,0.04); top: -40px; right: -40px" />

        <div style="position: relative; z-index: 1; text-align: center; color: #fff">
          <img src="/logo.png" alt="logo" style="width: 80px; height: 80px; margin: 0 auto 16px; display: block; border-radius: 18px" />
          <a-typography-title :level="2" style="color: #fff; font-weight: 800; margin-bottom: 6px; font-size: 24px">
            AI智聘
          </a-typography-title>
          <a-typography-text style="color: rgba(255,255,255,0.8); font-size: 15px; display: block; max-width: 260px; line-height: 1.5">
            创建账号，开启 AI 驱动的智能招聘之旅
          </a-typography-text>

          <div style="margin-top: 16px; display: flex; flex-direction: column; gap: 8px">
            <div v-for="s in registerSteps" :key="s.num" style="display: flex; align-items: center; gap: 10px; color: rgba(255,255,255,0.85); font-size: 14px">
              <div style="width: 22px; height: 22px; border-radius: 50%; background: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0">
                {{ s.num }}
              </div>
              <span>{{ s.text }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Form -->
      <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px">
        <div class="animate-fadeInUp" style="width: 360px">
          <div style="margin-bottom: 14px">
            <a-typography-title :level="3" style="margin: 0 0 2px; font-weight: 700; color: #0F172A; font-size: 26px">
              创建账号
            </a-typography-title>
            <a-typography-text style="color: #94A3B8; font-size: 14px">
              选择您的身份，开始使用
            </a-typography-text>
          </div>

          <a-form layout="vertical" :model="formState" @finish="onFinish" size="middle" :required-mark="false">
            <!-- Role Selector -->
            <div style="margin-bottom: 10px">
              <label style="font-weight: 600; font-size: 14px; color: #374151; display: block; margin-bottom: 6px">选择角色</label>
              <div style="display: flex; gap: 8px">
                <div
                  v-for="opt in roleOptions"
                  :key="opt.value"
                  @click="role = opt.value"
                  :style="{
                    flex: 1, padding: '10px', borderRadius: 10, cursor: 'pointer',
                    border: role === opt.value ? '2px solid #2563EB' : '2px solid #E2E8F0',
                    background: role === opt.value ? '#EFF6FF' : '#fff',
                    transition: 'all 0.2s', position: 'relative', textAlign: 'center',
                  }"
                >
                  <div v-if="role === opt.value" style="position: absolute; top: 6px; right: 6px; width: 18px; height: 18px; border-radius: 50%; background: #2563EB; display: flex; align-items: center; justify-content: center">
                    <CheckOutlined style="color: #fff; font-size: 9px" />
                  </div>
                  <div :style="{
                    width: 36, height: 36, borderRadius: '50%',
                    background: role === opt.value ? '#DBEAFE' : '#F1F5F9',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 6px', fontSize: 18,
                    color: role === opt.value ? '#2563EB' : '#94A3B8',
                  }">
                    <component :is="opt.icon" />
                  </div>
                  <div :style="{ fontWeight: 600, fontSize: 14, color: role === opt.value ? '#0F172A' : '#64748B' }">
                    {{ opt.label }}
                  </div>
                  <div style="font-size: 12px; color: #94A3B8; margin-top: 2px">{{ opt.desc }}</div>
                </div>
              </div>
            </div>

            <a-form-item
              name="email"
              :rules="[{ required: true, type: 'email', message: '请输入有效邮箱' }]"
              style="margin-bottom: 10px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">邮箱地址</span></template>
              <a-input v-model:value="formState.email" placeholder="请输入邮箱" style="height: 40px; border-radius: 10px; font-size: 14px">
                <template #prefix><MailOutlined style="color: #CBD5E1; font-size: 16px" /></template>
              </a-input>
            </a-form-item>

            <a-form-item
              name="password"
              :rules="[{ required: true, min: 8, message: '密码至少8位' }]"
              style="margin-bottom: 10px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">密码</span></template>
              <a-input-password v-model:value="formState.password" placeholder="请输入密码（至少8位）" style="height: 40px; border-radius: 10px; font-size: 14px">
                <template #prefix><LockOutlined style="color: #CBD5E1; font-size: 16px" /></template>
              </a-input-password>
            </a-form-item>

            <a-form-item
              name="confirm"
              :rules="confirmRules"
              style="margin-bottom: 10px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">确认密码</span></template>
              <a-input-password v-model:value="formState.confirm" placeholder="请再次输入密码" style="height: 40px; border-radius: 10px; font-size: 14px">
                <template #prefix><LockOutlined style="color: #CBD5E1; font-size: 16px" /></template>
              </a-input-password>
            </a-form-item>

            <a-form-item
              name="captcha"
              :rules="[{ required: true, message: '请输入验证码' }]"
              style="margin-bottom: 10px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">验证码</span></template>
              <div style="display: flex; gap: 10px">
                <a-input v-model:value="formState.captcha" placeholder="请输入验证码" :maxlength="4" style="height: 40px; border-radius: 10px; font-size: 14px; flex: 1">
                  <template #prefix><SafetyOutlined style="color: #CBD5E1; font-size: 16px" /></template>
                </a-input>
                <canvas
                  ref="canvasRef"
                  :width="120"
                  :height="40"
                  @click="refreshCaptcha"
                  style="cursor: pointer; border-radius: 10px; border: 1px solid #E2E8F0; flex-shrink: 0"
                  title="点击刷新验证码"
                />
              </div>
            </a-form-item>

            <a-form-item style="margin-top: 8px; margin-bottom: 8px">
              <a-button
                type="primary"
                html-type="submit"
                block
                style="height: 42px; font-size: 15px; font-weight: 600; border-radius: 10px; background: linear-gradient(135deg, #2563EB, #7C3AED); border: none; box-shadow: 0 4px 14px rgba(37,99,235,0.35)"
              >
                注册
              </a-button>
            </a-form-item>

            <div style="text-align: center; font-size: 12px; color: #94A3B8; line-height: 1.6; margin-bottom: 8px">
              注册即表示同意
              <a href="#" style="color: #2563EB">《用户协议》</a>
              和
              <a href="#" style="color: #2563EB">《隐私政策》</a>
            </div>

            <div style="text-align: center; padding: 10px 0; background: #F8FAFC; border-radius: 10px; border: 1px solid #E2E8F0">
              <a-typography-text style="color: #94A3B8; font-size: 14px">已有账号？</a-typography-text>
              <router-link to="/login" style="font-weight: 600; margin-left: 6px; font-size: 14px; color: #2563EB">立即登录</router-link>
            </div>
          </a-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { LockOutlined, MailOutlined, UserOutlined, ShopOutlined, CheckOutlined, SafetyOutlined } from '@ant-design/icons-vue'
import { authApi } from '@/api'

const router = useRouter()
const canvasRef = ref<HTMLCanvasElement>()
const captchaCode = ref('')
const role = ref<'personal' | 'enterprise'>('personal')

const formState = reactive({
  email: '',
  password: '',
  confirm: '',
  captcha: '',
})

const registerSteps = [
  { num: '1', text: '注册账号' },
  { num: '2', text: '上传简历/发布职位' },
  { num: '3', text: 'AI 智能匹配' },
]

const roleOptions = [
  { value: 'personal' as const, icon: h(UserOutlined), label: '我要求职', desc: '寻找理想工作' },
  { value: 'enterprise' as const, icon: h(ShopOutlined), label: '我要招人', desc: '寻找优秀人才' },
]

const confirmRules = [
  { required: true, message: '请确认密码' },
  { validator: (_rule: any, value: string) => {
    if (!value || formState.password === value) return Promise.resolve()
    return Promise.reject(new Error('两次密码不一致'))
  }},
]

function generateCaptcha(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  ctx.fillStyle = '#F1F5F9'
  ctx.fillRect(0, 0, 120, 40)
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(${Math.random()*200},${Math.random()*200},${Math.random()*200},0.4)`
    ctx.beginPath()
    ctx.arc(Math.random() * 120, Math.random() * 40, Math.random() * 2, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < 2; i++) {
    ctx.strokeStyle = `rgba(${Math.random()*200},${Math.random()*200},${Math.random()*200},0.3)`
    ctx.beginPath()
    ctx.moveTo(Math.random() * 120, Math.random() * 40)
    ctx.lineTo(Math.random() * 120, Math.random() * 40)
    ctx.stroke()
  }
  const colors = ['#1E40AF', '#7C3AED', '#0891B2', '#15803D']
  for (let i = 0; i < code.length; i++) {
    ctx.font = `${18 + Math.floor(Math.random() * 6)}px bold sans-serif`
    ctx.fillStyle = colors[i % colors.length]
    const x = 16 + i * 24
    const y = 26 + (Math.random() * 8 - 4)
    const angle = (Math.random() - 0.5) * 0.4
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.fillText(code[i], 0, 0)
    ctx.restore()
  }
  return code
}

function refreshCaptcha() {
  if (canvasRef.value) {
    captchaCode.value = generateCaptcha(canvasRef.value)
    formState.captcha = ''
  }
}

onMounted(() => { refreshCaptcha() })

const onFinish = async (values: { email: string; password: string; captcha: string }) => {
  if (values.captcha?.toUpperCase() !== captchaCode.value) {
    message.error('验证码错误')
    refreshCaptcha()
    return
  }
  try {
    await authApi.register({ email: values.email, password: values.password, role: role.value })
    message.success('注册成功，请登录')
    router.push('/login')
  } catch (e: any) {
    message.error(e?.message || '注册失败')
    refreshCaptcha()
  }
}
</script>
