<template>
  <div>
    <!-- Hero Section -->
    <div
      class="bg-gradient-hero"
      style="padding: 80px 24px 96px; text-align: center; position: relative; overflow: hidden"
    >
      <div style="position: absolute; width: 400px; height: 400px; border-radius: 50%; background: radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%); top: -100px; right: -100px; pointer-events: none" />
      <div style="position: absolute; width: 300px; height: 300px; border-radius: 50%; background: radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%); bottom: -50px; left: -50px; pointer-events: none" />

      <div style="max-width: 720px; margin: 0 auto; position: relative; z-index: 1">
        <div
          class="animate-fadeInUp"
          style="display: inline-block; padding: 6px 16px; border-radius: 20px; background: rgba(37,99,235,0.08); color: #2563EB; font-size: 13px; font-weight: 600; margin-bottom: 24px; letter-spacing: 0.5px"
        >
          AI 驱动的智能招聘平台
        </div>

        <a-typography-title
          :level="1"
          class="animate-fadeInUp"
          style="font-size: 44px; font-weight: 800; margin-bottom: 20px; line-height: 1.2; color: #0F172A; animation-delay: 100ms"
        >
          用 AI 重新定义
          <br />
          <span style="background: linear-gradient(135deg, #2563EB, #7C3AED); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text">
            招聘匹配
          </span>
        </a-typography-title>

        <a-typography-paragraph
          class="animate-fadeInUp"
          style="font-size: 17px; color: #64748B; max-width: 560px; margin: 0 auto 40px; line-height: 1.7; animation-delay: 200ms"
        >
          上传简历 / 职位，AI 智能解析，构建能力图谱，实现双向精准推荐
        </a-typography-paragraph>

        <a-space size="middle" class="animate-fadeInUp" style="animation-delay: 300ms">
          <a-button
            type="primary"
            size="large"
            @click="router.push('/register')"
            style="height: 48px; padding: 0 32px; font-size: 15px; font-weight: 600; border-radius: 10px; box-shadow: 0 4px 16px rgba(37,99,235,0.3)"
          >
            立即开始 <ArrowRightOutlined />
          </a-button>
          <a-button
            size="large"
            @click="router.push('/positions')"
            style="height: 48px; padding: 0 32px; font-size: 15px; font-weight: 500; border-radius: 10px; border-color: #CBD5E1; color: #475569"
          >
            浏览职位
          </a-button>
        </a-space>
      </div>
    </div>

    <!-- Stats Bar -->
    <div style="max-width: 800px; margin: -32px auto 0; position: relative; z-index: 2; padding: 0 24px">
      <a-card
        style="border-radius: 16px; box-shadow: 0 8px 30px rgba(0,0,0,0.08); border: 1px solid #E2E8F0"
        :body-style="{ padding: '24px 0' }"
      >
        <a-row :gutter="0">
          <a-col :span="8" v-for="(s, i) in stats" :key="i" style="text-align: center">
            <div v-if="i > 0" style="position: absolute; top: 20%; bottom: 20%; width: 1px; background: #E2E8F0" :style="{ left: `${i * 33.33}%` }" />
            <div style="font-size: 30px; font-weight: 800; background: linear-gradient(135deg, #2563EB, #7C3AED); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text">
              {{ s.value }}
            </div>
            <div style="color: #64748B; font-size: 13px; margin-top: 4px; font-weight: 500">{{ s.label }}</div>
          </a-col>
        </a-row>
      </a-card>
    </div>

    <!-- Features Section -->
    <div style="max-width: 1100px; margin: 0 auto; padding: 72px 24px">
      <div style="text-align: center; margin-bottom: 48px">
        <a-typography-title :level="2" style="font-weight: 700; margin-bottom: 12px; color: #0F172A">
          核心功能
        </a-typography-title>
        <a-typography-paragraph style="font-size: 15px; color: #64748B; max-width: 480px; margin: 0 auto">
          从简历解析到精准匹配，AI 赋能招聘全流程
        </a-typography-paragraph>
      </div>

      <a-row :gutter="[28, 28]">
        <a-col :xs="24" :md="8" v-for="(f, i) in features" :key="i">
          <div class="feature-card animate-fadeInUp">
            <div :class="['icon-wrapper', f.iconClass]" style="font-size: 26px">
              <component :is="f.icon" />
            </div>
            <a-typography-title :level="4" style="margin: 0 0 8px; font-weight: 600; color: #0F172A">
              {{ f.title }}
            </a-typography-title>
            <a-typography-paragraph style="color: #64748B; margin: 0; font-size: 14px; line-height: 1.7">
              {{ f.desc }}
            </a-typography-paragraph>
          </div>
        </a-col>
      </a-row>
    </div>

    <!-- How It Works -->
    <div style="background: #fff; border-top: 1px solid #E2E8F0; border-bottom: 1px solid #E2E8F0">
      <div style="max-width: 1100px; margin: 0 auto; padding: 72px 24px">
        <div style="text-align: center; margin-bottom: 48px">
          <a-typography-title :level="2" style="font-weight: 700; margin-bottom: 12px; color: #0F172A">
            三步完成匹配
          </a-typography-title>
          <a-typography-paragraph style="font-size: 15px; color: #64748B; max-width: 480px; margin: 0 auto">
            简单高效，让 AI 为你找到最佳匹配
          </a-typography-paragraph>
        </div>

        <a-row :gutter="[32, 32]" style="position: relative">
          <div style="position: absolute; top: 44px; left: 20%; right: 20%; height: 2px; background: linear-gradient(90deg, #2563EB, #7C3AED); opacity: 0.2; z-index: 0" />
          <a-col :xs="24" :md="8" v-for="(s, i) in steps" :key="i">
            <div class="step-card animate-fadeInUp" :style="{ animationDelay: `${i * 120}ms`, position: 'relative', zIndex: 1 }">
              <div class="step-number">{{ s.num }}</div>
              <a-typography-title :level="4" style="margin: 0 0 6px; font-weight: 600; color: #0F172A">
                {{ s.title }}
              </a-typography-title>
              <a-typography-paragraph style="color: #64748B; margin: 0; font-size: 14px">
                {{ s.desc }}
              </a-typography-paragraph>
            </div>
          </a-col>
        </a-row>
      </div>
    </div>

    <!-- CTA Section -->
    <div style="max-width: 1100px; margin: 0 auto; padding: 72px 24px; text-align: center">
      <a-card
        style="border-radius: 20px; background: linear-gradient(135deg, #DBEAFE 0%, #EDE9FE 100%); border: 1px solid #E8EDF5; box-shadow: 0 8px 32px rgba(0,0,0,0.04)"
        :body-style="{ padding: '56px 32px' }"
      >
        <a-typography-title :level="2" style="color: #0F172A; font-weight: 700; margin-bottom: 16px">
          准备好开始了吗？
        </a-typography-title>
        <a-typography-paragraph style="color: #64748B; font-size: 16px; max-width: 480px; margin: 0 auto 32px">
          立即注册，体验 AI 驱动的智能招聘匹配
        </a-typography-paragraph>
        <a-space size="middle">
          <a-button
            type="primary"
            size="large"
            @click="router.push('/register')"
            style="height: 48px; padding: 0 36px; font-size: 15px; font-weight: 600; border-radius: 10px"
          >
            免费注册
          </a-button>
          <a-button
            size="large"
            @click="router.push('/positions')"
            style="height: 48px; padding: 0 36px; font-size: 15px; font-weight: 500; border-radius: 24px; border-color: #3B82F6; color: #3B82F6; background: rgba(59,130,246,0.06); border-width: 1.5px"
          >
            浏览职位
          </a-button>
        </a-space>

        <a-row :gutter="0" style="margin-top: 40px; padding-top: 32px; border-top: 1px solid #F1F5F9">
          <a-col :span="8" v-for="(text, i) in ['AI 智能解析', '多维度匹配', '完全免费']" :key="i">
            <CheckCircleOutlined style="color: #2563EB; margin-right: 6px" />
            <span style="color: #475569; font-size: 14px; font-weight: 500">{{ text }}</span>
          </a-col>
        </a-row>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { useRouter } from 'vue-router'
import { FileTextOutlined, NodeIndexOutlined, ThunderboltOutlined, ArrowRightOutlined, CheckCircleOutlined } from '@ant-design/icons-vue'

const router = useRouter()

const features = [
  {
    icon: h(FileTextOutlined),
    iconClass: 'icon-blue',
    title: '智能解析',
    desc: '上传简历/JD，AI 自动提取关键信息，构建结构化人才档案，告别手动填写',
  },
  {
    icon: h(NodeIndexOutlined),
    iconClass: 'icon-cyan',
    title: '能力图谱',
    desc: '可视化展示个人能力全景图与岗位需求雷达，技能匹配一目了然',
  },
  {
    icon: h(ThunderboltOutlined),
    iconClass: 'icon-green',
    title: '双向匹配',
    desc: '基于能力图谱的智能推荐算法，多维度评分，精准对接人才与职位',
  },
]

const steps = [
  { num: 1, title: '上传文档', desc: '上传简历或职位说明书，支持 PDF / DOC 格式' },
  { num: 2, title: 'AI 解析', desc: '智能提取结构化信息，自动生成能力图谱' },
  { num: 3, title: '精准匹配', desc: '双向智能推荐，多维度评分找到最佳匹配' },
]

const stats = [
  { value: '10K+', label: '注册用户' },
  { value: '5K+', label: '活跃职位' },
  { value: '95%', label: '匹配准确率' },
]
</script>
