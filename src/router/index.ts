import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import type { UserRole } from '@/types'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/PublicLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('@/pages/home/HomePage.vue') },
        { path: 'login', name: 'login', component: () => import('@/pages/auth/LoginPage.vue') },
        { path: 'register', name: 'register', component: () => import('@/pages/auth/RegisterPage.vue') },
        { path: 'positions', name: 'positions', component: () => import('@/pages/positions/PositionListPage.vue') },
        { path: 'positions/:id', name: 'position-detail', component: () => import('@/pages/positions/PositionDetailPage.vue') },
      ],
    },
    {
      path: '/personal',
      component: () => import('@/layouts/SideBarLayout.vue'),
      meta: { requiresAuth: true, role: 'personal' },
      children: [
        { path: '', name: 'personal-dashboard', component: () => import('@/pages/personal/PersonalDashboard.vue') },
        { path: 'profile', name: 'personal-profile', component: () => import('@/pages/personal/PersonalProfilePage.vue') },
        { path: 'documents', name: 'personal-documents', component: () => import('@/pages/personal/DocumentsPage.vue') },
        { path: 'graph', name: 'personal-graph', component: () => import('@/pages/personal/TalentGraphPage.vue') },
        { path: 'recommendations', name: 'personal-recommendations', component: () => import('@/pages/personal/RecommendJobsPage.vue') },
        { path: 'matches/:id', name: 'personal-match-detail', component: () => import('@/pages/personal/MatchDetailPage.vue') },
        { path: 'applications', name: 'personal-applications', component: () => import('@/pages/personal/MyApplicationsPage.vue') },
        { path: 'messages', name: 'personal-messages', component: () => import('@/pages/personal/MessagesPage.vue') },
        { path: 'favorites', name: 'personal-favorites', component: () => import('@/pages/personal/FavoritePositionsPage.vue') },
        { path: 'center', name: 'personal-center', component: () => import('@/pages/personal/PersonalCenterPage.vue') },
      ],
    },
    {
      path: '/enterprise',
      component: () => import('@/layouts/SideBarLayout.vue'),
      meta: { requiresAuth: true, role: 'enterprise' },
      children: [
        { path: '', name: 'enterprise-dashboard', component: () => import('@/pages/enterprise/EnterpriseDashboard.vue') },
        { path: 'profile', name: 'enterprise-profile', component: () => import('@/pages/enterprise/EnterpriseProfilePage.vue') },
        { path: 'positions', name: 'enterprise-positions', component: () => import('@/pages/enterprise/PositionsManagePage.vue') },
        { path: 'positions/new', name: 'enterprise-position-new', component: () => import('@/pages/enterprise/PositionFormPage.vue') },
        { path: 'positions/:id/edit', name: 'enterprise-position-edit', component: () => import('@/pages/enterprise/PositionFormPage.vue') },
        { path: 'recommendations/:positionId', name: 'enterprise-recommendations', component: () => import('@/pages/enterprise/RecommendCandidatesPage.vue') },
        { path: 'matches/:id', name: 'enterprise-match-detail', component: () => import('@/pages/enterprise/MatchDetailPage.vue') },
        { path: 'resumes', name: 'enterprise-resumes', component: () => import('@/pages/enterprise/ReceivedResumesPage.vue') },
        { path: 'messages', name: 'enterprise-messages', component: () => import('@/pages/enterprise/MessagesPage.vue') },
        { path: 'competency-map', name: 'enterprise-competency-map', component: () => import('@/pages/enterprise/CompetencyMapPage.vue') },
        { path: 'compare/:positionId/:candidateId', name: 'enterprise-compare', component: () => import('@/pages/enterprise/CandidateComparePage.vue') },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/SideBarLayout.vue'),
      meta: { requiresAuth: true, role: 'admin' },
      children: [
        { path: '', name: 'admin-dashboard', component: () => import('@/pages/admin/AdminDashboardPage.vue') },
        { path: 'users', name: 'admin-users', component: () => import('@/pages/admin/UserManagePage.vue') },
        { path: 'positions', name: 'admin-positions', component: () => import('@/pages/admin/PositionManagePage.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Navigation guard (replaces RequireAuth component)
router.beforeEach((to) => {
  const auth = useAuthStore()

  // Check if route requires auth
  const requiresAuth = to.matched.some(r => r.meta.requiresAuth)
  if (!requiresAuth) return true

  // Must be logged in
  if (!auth.accessToken) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // Check role
  const requiredRole = to.meta.role as UserRole | undefined
  if (requiredRole && auth.user?.role !== requiredRole) {
    const redirectMap: Record<UserRole, string> = {
      personal: '/personal',
      enterprise: '/enterprise',
      admin: '/admin',
    }
    return redirectMap[auth.user?.role || 'personal']
  }

  return true
})

export default router
