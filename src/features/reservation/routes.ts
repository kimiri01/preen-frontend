import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
//import { RequireAuth, guarded } from '@/common/auth/guards'
import { RequireLogin } from '@/features/auth/public'

const ReservationNewPage = lazy(() =>
  import('@/features/reservation/pages/ReservationNewPage').then((module) => ({
    default: module.ReservationNewPage,
  })),
)

const ReservationSuccessPage = lazy(() =>
  import('@/features/reservation/pages/ReservationSuccessPage').then(
    (module) => ({
      default: module.ReservationSuccessPage,
    }),
  ),
)

export const reservationRoutes: RouteObject[] = [
  {
    // 예약 정책(방향 B): 로그인만 확인하고 호스트·게스트 모두 예약 화면에 들어갈 수 있다.
    // 호스트가 본인 숙소를 예약하는 것만 예약 생성 시점에 서버가 막는다(SELF_RESERVATION_NOT_ALLOWED).
    Component: RequireLogin,
    children: [
      {
        path: 'reservations/new',
        Component: ReservationNewPage,
      },
      {
        path: 'reservations/:id/success',
        Component: ReservationSuccessPage,
      },
      {
        path: 'reservations/:id/complete',
        Component: ReservationSuccessPage,
      },
      {
        path: 'me/reservations/:id/success',
        Component: ReservationSuccessPage,
      },
    ],
  },
]
