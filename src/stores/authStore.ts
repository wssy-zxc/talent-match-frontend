import { defineStore } from 'pinia'
import type { UserInfo, UserRole } from '@/types'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: null as string | null,
    refreshToken: null as string | null,
    user: null as UserInfo | null,
  }),
  actions: {
    setTokens(access: string, refresh: string) {
      this.accessToken = access
      this.refreshToken = refresh
    },
    setUser(user: UserInfo) {
      this.user = user
    },
    logout() {
      this.accessToken = null
      this.refreshToken = null
      this.user = null
    },
    isLoggedIn(): boolean {
      return !!this.accessToken
    },
    hasRole(role: UserRole): boolean {
      return this.user?.role === role
    },
  },
  persist: {
    key: 'auth-storage',
  },
})
