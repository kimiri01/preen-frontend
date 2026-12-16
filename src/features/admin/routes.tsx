import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Navigate, Outlet } from 'react-router-dom'
import { RouteError } from '@/common/components/Screens'
import { LoadingBlock } from '@/common/components/StatusViews'
import { RequireLogin } from '@/features/auth/public'

const AdminLayout = lazy(() =>
  import('@/features/admin/components/AdminLayout').then((module) => ({
    default: module.AdminLayout,
  })),
)

const AdminAccommodationsPage = lazy(() =>
  import('@/features/admin/pages/AdminAccommodationsPage').then((module) => ({
    default: module.AdminAccommodationsPage,
  })),
)

const AdminHostBusinessesPage = lazy(() =>
  import('@/features/admin/pages/AdminHostBusinessesPage').then((module) => ({
    default: module.AdminHostBusinessesPage,
  })),
)

const AdminReviewsPage = lazy(() =>
  import('@/features/admin/pages/AdminReviewsPage').then((module) => ({
    default: module.AdminReviewsPage,
  })),
)

/** 관리자 본문을 불러오는 동안 헤더와 사이드바를 유지한다. */
function AdminPageLoadingBoundary() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Outlet />
    </Suspense>
  )
}

/**
 * 관리자 화면. App.tsx에서 게스트 헤더·푸터(AppLayout) 밖에 /admin으로 연결한다.
 * 비로그인이면 로그인으로, ADMIN이 아니면 AdminLayout이 권한 없음 화면을 보여 준다.
 */
export const adminRoute: RouteObject = {
  ErrorBoundary: RouteError,
  children: [
    {
      Component: RequireLogin,
      children: [
        {
          Component: AdminLayout,
          ErrorBoundary: RouteError,
          children: [
            {
              Component: AdminPageLoadingBoundary,
              // 화면 오류가 나도 사이드바는 남기고 본문만 RouteError로 바꾼다
              ErrorBoundary: RouteError,
              children: [
                {
                  index: true,
                  element: <Navigate to="accommodations" replace />,
                },
                {
                  path: 'accommodations',
                  Component: AdminAccommodationsPage,
                },
                {
                  path: 'host-businesses',
                  Component: AdminHostBusinessesPage,
                },
                { path: 'reviews', Component: AdminReviewsPage },
              ],
            },
          ],
        },
      ],
    },
  ],
}
