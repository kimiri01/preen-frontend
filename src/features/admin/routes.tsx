import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { RouteError } from '@/common/components/Screens'
import { RequireLogin } from '@/features/auth/public'
import { AdminLayout } from '@/features/admin/components/AdminLayout'
import { AdminAccommodationsPage } from '@/features/admin/pages/AdminAccommodationsPage'
import { AdminHostBusinessesPage } from '@/features/admin/pages/AdminHostBusinessesPage'
import { AdminReviewsPage } from '@/features/admin/pages/AdminReviewsPage'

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
          // 화면 오류가 나도 사이드바는 남기고 본문만 RouteError로 바꾼다
          ErrorBoundary: RouteError,
          children: [
            { index: true, element: <Navigate to="accommodations" replace /> },
            { path: 'accommodations', Component: AdminAccommodationsPage },
            { path: 'host-businesses', Component: AdminHostBusinessesPage },
            { path: 'reviews', Component: AdminReviewsPage },
          ],
        },
      ],
    },
  ],
}
