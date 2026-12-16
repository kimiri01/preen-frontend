import { lazy, Suspense } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Navigate, Outlet } from 'react-router-dom'
import { RouteError } from '@/common/components/Screens'
import { LoadingBlock } from '@/common/components/StatusViews'
import { HostRoute } from '@/features/auth/public'

const HostLayout = lazy(() =>
  import('@/features/host/components/HostLayout').then((module) => ({
    default: module.HostLayout,
  })),
)

const HostAccommodationsPage = lazy(() =>
  import('@/features/host/pages/HostAccommodationsPage').then((module) => ({
    default: module.HostAccommodationsPage,
  })),
)

const HostCouponsPage = lazy(() =>
  import('@/features/host/pages/HostCouponsPage').then((module) => ({
    default: module.HostCouponsPage,
  })),
)

const HostDashboardPage = lazy(() =>
  import('@/features/host/pages/HostDashBoardPage').then((module) => ({
    default: module.HostDashboardPage,
  })),
)

const HostInquiriesPage = lazy(() =>
  import('@/features/host/pages/HostInquiriesPage').then((module) => ({
    default: module.HostInquiriesPage,
  })),
)

const HostOnboardingPage = lazy(() =>
  import('@/features/host/pages/HostOnboardingPage').then((module) => ({
    default: module.HostOnboardingPage,
  })),
)

const HostRatesInventoryPage = lazy(() =>
  import('@/features/host/pages/HostRatesInventoryPage').then((module) => ({
    default: module.HostRatesInventoryPage,
  })),
)

const HostReservationsPage = lazy(() =>
  import('@/features/host/pages/HostReservationsPage').then((module) => ({
    default: module.HostReservationsPage,
  })),
)

const HostRoomsPage = lazy(() =>
  import('@/features/host/pages/HostRoomsPage').then((module) => ({
    default: module.HostRoomsPage,
  })),
)

const HostSettlementPage = lazy(() =>
  import('@/features/host/pages/HostSettlementPage').then((module) => ({
    default: module.HostSettlementPage,
  })),
)

const HostStayEditPage = lazy(() =>
  import('@/features/host/pages/HostStayEditPage').then((module) => ({
    default: module.HostStayEditPage,
  })),
)

const HostStayNewPage = lazy(() =>
  import('@/features/host/pages/HostStayNewPage').then((module) => ({
    default: module.HostStayNewPage,
  })),
)

/** 호스트 본문을 불러오는 동안 헤더와 사이드바를 유지한다. */
function HostPageLoadingBoundary() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <Outlet />
    </Suspense>
  )
}

// 주소 구조는 pen.dev Host V2 시안을 따른다.
// 계정 단위 메뉴는 /host/<메뉴>, 숙소 단위 메뉴는 /host/stays/:stayId/<메뉴>
export const hostRoute: RouteObject = {
  ErrorBoundary: RouteError,
  children: [
    // 사업자 등록: 아직 호스트가 아닌 회원이 들어오므로 호스트 권한 검사 밖에 둔다
    { path: 'onboarding', Component: HostOnboardingPage },
    {
      // 호스트 권한 검사: 개발 중에는 꺼 두고, 배포 전에 import와 함께 다시 켠다
      Component: HostRoute,
      children: [
        {
          Component: HostLayout,
          ErrorBoundary: RouteError,
          children: [
            {
              Component: HostPageLoadingBoundary,
              // 화면 오류가 나도 사이드바는 남기고 본문만 RouteError로 바꾼다
              ErrorBoundary: RouteError,
              children: [
                {
                  index: true,
                  element: <Navigate to="dashboard" replace />,
                },
                { path: 'dashboard', Component: HostDashboardPage },
                { path: 'stays', Component: HostAccommodationsPage },
                // 고정 경로 stays/new가 stays/:stayId보다 먼저 매칭된다
                { path: 'stays/new', Component: HostStayNewPage },
                {
                  path: 'stays/:stayId',
                  children: [
                    {
                      index: true,
                      element: <Navigate to="rooms" replace />,
                    },
                    { path: 'edit', Component: HostStayEditPage },
                    { path: 'rooms', Component: HostRoomsPage },
                    { path: 'rates', Component: HostRatesInventoryPage },
                    {
                      path: 'reservations',
                      Component: HostReservationsPage,
                    },
                  ],
                },
                { path: 'settlement', Component: HostSettlementPage },
                { path: 'inquiries', Component: HostInquiriesPage },
                { path: 'coupons', Component: HostCouponsPage },
              ],
            },
          ],
        },
      ],
    },
  ],
}
