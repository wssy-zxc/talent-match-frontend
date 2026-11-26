<template>
  <div style="min-height: calc(100vh - 64px - 70px); display: flex; align-items: center; justify-content: center; background: #F8FAFC; position: relative; overflow: hidden">
    <div style="display: flex; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.08); background: #fff; width: 1000px; height: 640px">
      <!-- Left decorative panel -->
      <div style="flex: 0 0 44%; background: linear-gradient(135deg, #1e3a8a 0%, #2563EB 40%, #3B82F6 70%, #60A5FA 100%); display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px; position: relative; overflow: hidden">
        <div style="position: absolute; width: 200px; height: 200px; border-radius: 50%; border: 30px solid rgba(255,255,255,0.05); top: -60px; right: -60px" />
        <div style="position: absolute; width: 160px; height: 160px; border-radius: 50%; background: rgba(255,255,255,0.04); bottom: -50px; left: -50px" />

        <div style="position: relative; z-index: 1; text-align: center; color: #fff">
          <img src="/logo.png" alt="logo" style="width: 80px; height: 80px; margin: 0 auto 16px; display: block; border-radius: 18px" />
          <a-typography-title :level="2" style="color: #fff; font-weight: 800; margin-bottom: 6px; font-size: 24px">
            AI智聘
          </a-typography-title>
          <a-typography-text style="color: rgba(255,255,255,0.8); font-size: 15px; display: block; max-width: 260px; line-height: 1.5">
            基于能力图谱的智能匹配，让每一次求职都精准高效
          </a-typography-text>

          <div style="display: flex; gap: 6px; justify-content: center; margin-top: 16px; flex-wrap: wrap">
            <span v-for="t in ['AI 智能解析', '能力图谱', '双向匹配']" :key="t" style="padding: 3px 12px; border-radius: 20px; background: rgba(255,255,255,0.12); backdrop-filter: blur(8px); color: #fff; font-size: 13px; font-weight: 500; border: 1px solid rgba(255,255,255,0.15)">
              {{ t }}
            </span>
          </div>
        </div>
      </div>

      <!-- Right: Form -->
      <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px">
        <div class="animate-fadeInUp" style="width: 340px">
          <div style="margin-bottom: 24px">
            <a-typography-title :level="3" style="margin: 0 0 4px; font-weight: 700; color: #0F172A; font-size: 26px">
              欢迎回来
            </a-typography-title>
            <a-typography-text style="color: #94A3B8; font-size: 14px">
              请登录您的账号继续使用
            </a-typography-text>
          </div>

          <a-form layout="vertical" :model="formState" @finish="onFinish" size="middle" :required-mark="false">
            <a-form-item
              name="email"
              :rules="[{ required: true, type: 'email', message: '请输入有效邮箱' }]"
              style="margin-bottom: 16px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">邮箱地址</span></template>
              <a-input
                v-model:value="formState.email"
                placeholder="请输入邮箱"
                style="height: 44px; border-radius: 10px; font-size: 14px"
              >
                <template #prefix><MailOutlined style="color: #CBD5E1; font-size: 16px" /></template>
              </a-input>
            </a-form-item>
            <a-form-item
              name="password"
              :rules="[{ required: true, message: '请输入密码' }]"
              style="margin-bottom: 8px"
            >
              <template #label><span style="font-weight: 600; font-size: 14px; color: #374151">密码</span></template>
              <a-input-password
                v-model:value="formState.password"
                placeholder="请输入密码"
                style="height: 44px; border-radius: 10px; font-size: 14px"
              >
                <template #prefix><LockOutlined style="color: #CBD5E1; font-size: 16px" /></template>
              </a-input-password>
            </a-form-item>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px">
              <a-checkbox v-model:checked="formState.remember" style="font-size: 13px; color: #64748B">记住我</a-checkbox>
              <a href="#" style="font-size: 13px; color: #2563EB; font-weight: 500">忘记密码？</a>
            </div>

            <a-form-item style="margin-top: 8px; margin-bottom: 12px">
              <a-button
                type="primary"
                html-type="submit"
                block
                style="height: 46px; font-size: 15px; font-weight: 600; border-radius: 10px; background: linear-gradient(135deg, #2563EB, #3B82F6); border: none; box-shadow: 0 4px 14px rgba(37,99,235,0.35)"
              >
                登录
              </a-button>
            </a-form-item>

            <div style="display: flex; align-items: center; gap: 12px; margin: 0 0 12px">
              <div style="flex: 1; height: 1px; background: #E2E8F0" />
              <a-typography-text style="color: #CBD5E1; font-size: 13px; white-space: nowrap">或</a-typography-text>
              <div style="flex: 1; height: 1px; background: #E2E8F0" />
            </div>

            <div style="text-align: center; padding: 12px 0; background: #F8FAFC; border-radius: 10px; border: 1px solid #E2E8F0">
              <a-typography-text style="color: #94A3B8; font-size: 14px">还没有账号？</a-typography-text>
              <router-link to="/register" style="font-weight: 600; margin-left: 6px; font-size: 14px; color: #2563EB">立即注册</router-link>
            </div>
          </a-form>

          <div style="margin-top: 12px; padding: 10px 14px; background: #FFFbeb; border-radius: 8px; border: 1px solid #FEF3C7; font-size: 12px; color: #92400E; line-height: 1.6">
            <div style="font-weight: 600; margin-bottom: 2px">测试账号</div>
            <div>个人：zhangsan@example.com | 企业：hr@example.com | 管理员：admin@example.com | 密码：12345678</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { LockOutlined, MailOutlined } from '@ant-design/icons-vue'
import { authApi } from '@/api'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const auth = useAuthStore()

const formState = reactive({
  email: '',
  password: '',
  remember: false,
})

const onFinish = async (values: { email: string; password: string }) => {
  try {
    const res = await authApi.login(values)
    const { access_token, refresh_token } = res.data.data
    auth.setTokens(access_token, refresh_token)
    const me = await authApi.me()
    auth.setUser(me.data.data)
    const role = me.data.data.role
    router.push(role === 'admin' ? '/admin' : role === 'enterprise' ? '/enterprise' : '/personal')
    message.success('登录成功')
  } catch (e: any) {
    message.error(e?.message || '邮箱或密码错误')
  }
}
</script>
