import { useEffect } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from '@/common/components/Layout'
import { NotFoundView, RouteError } from '@/common/components/Screens'
import { inquiryRoutes } from '@/features/inquiry/public'
import {
  CategoryMenuPanel,
  RecentlyViewedPanel,
} from '@/features/accommodation/public'
import { accommodationRoutes } from '@/features/accommodation/public'
import { mainRoutes } from '@/features/mainPage/public'
import { FavoriteBindingProvider } from '@/features/favorite/public'
import { paymentRoutes } from '@/features/payment/public'
import { adminRoute } from '@/features/admin/public'
import { reviewRoutes } from '@/features/review/public'
import { hostRoute } from '@/features/host/public'

import {
  authRoutes,
  restoreLogin,
  useLoginSession,
} from '@/features/auth/public'

function AppLayout() {
  const { member, restoring, notice } = useLoginSession()

  // [kny] 메인·검색 목록·찜한 숙소의 하트가 서버 찜(로그인 회원별)과 연결되도록 전체를 감싼다
  return (
    <FavoriteBindingProvider>
      <Layout
        headerMenuPanels={{
          category: <CategoryMenuPanel />,
          recent: <RecentlyViewedPanel />,
        }}
        memberName={member?.name ?? null}
        isHost={member?.role === 'HOST'}
        restoring={restoring}
        notice={notice}
      />
    </FavoriteBindingProvider>
  )
}

import { reservationRoutes } from './features/reservation/routes'
import { myPageRoutes } from '@/features/mypage/public'

const router = createBrowserRouter([
  {
    path: '/',

    Component: AppLayout,
    // 헤더(Layout) 자체에서 난 에러, 아래 묶음에서 못 잡은 에러
    ErrorBoundary: RouteError,
    children: [
      {
        // 페이지 렌더링 에러: 헤더는 남기고 본문만 RouteError로 바꾼다
        ErrorBoundary: RouteError,
        children: [
          ...mainRoutes,
          ...accommodationRoutes,
          ...authRoutes,
          ...reservationRoutes,
          ...myPageRoutes,
          ...paymentRoutes,
          ...inquiryRoutes,
          ...reviewRoutes,
          // 없는 주소: 헤더를 남긴 채 404 화면 (없으면 최상위 RouteError가 받아 헤더가 사라짐)
          { path: '*', Component: NotFoundView },
        ],
      },
    ],
  },
  // 관리자 화면은 게스트 헤더·푸터(AppLayout) 밖에 둔다
  { ...adminRoute, path: '/admin' },
  // 호스트 화면은 게스트 헤더(AppLayout) 밖에 둔다
  { ...hostRoute, path: '/host' },
])

export function App() {
  useEffect(() => {
    void restoreLogin()
  }, [])

  return <RouterProvider router={router} />
}
