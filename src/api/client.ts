import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { mockApi } from './mock'

// ==================== Mock 模式开关 ====================
// 设为 false 即切换回真实后端
const USE_MOCK = true

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
})

// ==================== Mock 拦截 ====================
if (USE_MOCK) {
  // 用 request 拦截器直接拦截，不发出真实请求
  client.interceptors.request.use(
    async (config) => {
      const method = (config.method || 'GET').toUpperCase()
      // 去掉 baseURL 前缀和开头的 /
      let path = (config.url || '').replace(/^\/api\/v1/, '').replace(/^\//, '')

      // 构建匹配 key: "METHOD /path"
      const key = `${method} /${path}`

      // 精确匹配
      if (mockApi[key]) {
        const data = await mockApi[key](config)
        // 返回一个已解析的响应，避免发出真实请求
        return {
          ...config,
          adapter: async () => ({ data: { data }, status: 200, statusText: 'OK', headers: {}, config }),
        } as any
      }

      // 模糊匹配: 带 :id 的路由
      for (const route of Object.keys(mockApi)) {
        const [routeMethod, routePath] = route.split(' ', 2)
        if (routeMethod !== method) continue
        const routeParts = routePath.split('/').filter(Boolean)
        const urlParts = path.split('/').filter(Boolean)
        if (routeParts.length !== urlParts.length) continue
        let match = true
        for (let i = 0; i < routeParts.length; i++) {
          if (routeParts[i].startsWith(':')) continue
          if (routeParts[i] !== urlParts[i]) { match = false; break }
        }
        if (match) {
          const data = await mockApi[route](config)
          return {
            ...config,
            adapter: async () => ({ data: { data }, status: 200, statusText: 'OK', headers: {}, config }),
          } as any
        }
      }

      // 未匹配的路由
      console.warn(`[Mock] 未匹配的请求: ${key}`)
      return Promise.reject({ code: 404, message: `Mock 未实现: ${key}` })
    }
  )

  // response 拦截器: 直接返回 data
  client.interceptors.response.use((res) => res.data)
} else {
  // ==================== 真实后端模式 ====================
  client.interceptors.request.use((config) => {
    const auth = useAuthStore()
    if (auth.accessToken) {
      config.headers.Authorization = `Bearer ${auth.accessToken}`
    }
    return config
  })

  client.interceptors.response.use(
    (res) => res.data,
    async (error) => {
      const original = error.config
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true
        try {
          const auth = useAuthStore()
          const res = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/auth/refresh`,
            { refresh_token: auth.refreshToken }
          )
          const { access_token } = res.data.data
          auth.setTokens(access_token, auth.refreshToken)
          original.headers.Authorization = `Bearer ${access_token}`
          return client(original)
        } catch {
          useAuthStore().logout()
          window.location.href = '/login'
        }
      }
      return Promise.reject(error.response?.data || error)
    }
  )
}

export default client
