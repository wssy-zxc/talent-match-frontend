<template>
  <a-config-provider :locale="zhCN" :theme="theme">
    <a-app>
      <router-view />
    </a-app>
  </a-config-provider>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import type { ThemeConfig } from 'ant-design-vue'

const theme: ThemeConfig = {
  token: {
    colorPrimary: '#2563EB',
    borderRadius: 10,
    fontSize: 14,
    fontFamily: "'Inter', 'Noto Sans SC', 'PingFang SC', system-ui, sans-serif",
    colorLink: '#2563EB',
    colorLinkHover: '#3B82F6',
    colorLinkActive: '#1D4ED8',
    wireframe: false,
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorBgLayout: '#F5F7FA',
    controlHeight: 40,
    controlHeightLG: 46,
    lineHeight: 1.6,
  },
  components: {
    Card: {
      boxShadowTertiary: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
      paddingLG: 24,
    },
    Button: {
      fontWeight: 500,
      primaryShadow: '0 2px 8px rgba(37,99,235,0.25)',
    },
    Input: {
      activeShadow: '0 0 0 3px rgba(37,99,235,0.08)',
    },
    Table: {
      headerBg: '#F8FAFC',
      headerSortActiveBg: '#F1F5F9',
      rowHoverBg: '#F8FAFC',
    },
    Menu: {
      itemSelectedBg: '#EFF6FF',
      itemSelectedColor: '#2563EB',
      itemHoverBg: '#F1F5F9',
      itemActiveBg: '#DBEAFE',
      subMenuItemSelectedColor: '#2563EB',
      iconSize: 16,
      collapsedIconSize: 16,
    },
    Tag: {
      defaultBg: '#F1F5F9',
      defaultColor: '#475569',
    },
    Message: {
      contentBg: '#ffffff',
    },
    Notification: {
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    },
    Drawer: {
      colorBgMask: 'rgba(15,23,42,0.45)',
    },
    Modal: {
      contentBg: '#FAFBFE',
    },
  },
}
</script>
