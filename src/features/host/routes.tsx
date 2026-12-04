import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { RouteError } from '@/common/components/Screens'
import { HostRoute } from '@/features/auth/public'
import { HostLayout } from '@/features/host/components/HostLayout'
import { HostAccommodationsPage } from '@/features/host/pages/HostAccommodationsPage'
import { HostCouponsPage } from '@/features/host/pages/HostCouponsPage'
import { HostDashboardPage } from '@/features/host/pages/HostDashBoardPage'
import { HostInquiriesPage } from '@/features/host/pages/HostInquiriesPage'
import { HostOnboardingPage } from '@/features/host/pages/HostOnboardingPage'
import { HostRatesInventoryPage } from '@/features/host/pages/HostRatesInventoryPage'
import { HostReservationsPage } from '@/features/host/pages/HostReservationsPage'
import { HostRoomsPage } from '@/features/host/pages/HostRoomsPage'
import { HostSettlementPage } from '@/features/host/pages/HostSettlementPage'
import { HostStayEditPage } from '@/features/host/pages/HostStayEditPage'
import { HostStayNewPage } from '@/features/host/pages/HostStayNewPage'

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
          // 화면 오류가 나도 사이드바는 남기고 본문만 RouteError로 바꾼다
          ErrorBoundary: RouteError,
          children: [
            { index: true, element: <Navigate to="dashboard" replace /> },
            { path: 'dashboard', Component: HostDashboardPage },
            { path: 'stays', Component: HostAccommodationsPage },
            // 고정 경로 stays/new가 stays/:stayId보다 먼저 매칭된다
            { path: 'stays/new', Component: HostStayNewPage },
            {
              path: 'stays/:stayId',
              children: [
                { index: true, element: <Navigate to="rooms" replace /> },
                { path: 'edit', Component: HostStayEditPage },
                { path: 'rooms', Component: HostRoomsPage },
                { path: 'rates', Component: HostRatesInventoryPage },
                { path: 'reservations', Component: HostReservationsPage },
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
}
