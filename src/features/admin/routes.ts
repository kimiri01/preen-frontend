import type { RouteObject } from 'react-router-dom'
import { RouteError } from '@/common/components/Screens'
import { RequireLogin } from '@/features/auth/public'
import { AdminPage } from '@/features/admin/pages/AdminPage'

/**
 * 관리자 화면. App.tsx에서 게스트 헤더·푸터(AppLayout) 밖에 /admin으로 연결한다.
 * 비로그인이면 로그인으로, ADMIN이 아니면 AdminPage가 권한 없음 화면을 보여 준다.
 */
export const adminRoute: RouteObject = {
  ErrorBoundary: RouteError,
  children: [
    {
      Component: RequireLogin,
      children: [{ index: true, Component: AdminPage }],
    },
  ],
}
