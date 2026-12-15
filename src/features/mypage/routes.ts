import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'
import { MyAccountPage } from '@/features/mypage/pages/MyAccountPage'
import { MyFavoritesPage } from '@/features/mypage/pages/MyFavoritesPage'
import { MyPage } from '@/features/mypage/pages/MyPage'
import { MyReservationDetailPage } from '@/features/mypage/pages/MyReservationDetailPage'
import { MyReservationsPage } from '@/features/mypage/pages/MyReservationsPage'
import { MyInquiriesPage } from '@/features/mypage/pages/MyInquiriesPage'

/** 마이페이지·계정 관리·찜한 숙소·내 문의 목록. 비로그인이면 RequireLogin이 로그인 화면으로 보낸다. */
export const myPageRoutes: RouteObject[] = [
  {
    Component: RequireLogin,
    children: [
      { path: 'me', Component: MyPage },
      { path: 'me/account', Component: MyAccountPage },
      { path: 'me/reservations', Component: MyReservationsPage },
      { path: 'me/reservations/:id', Component: MyReservationDetailPage },
      // 헤더 "찜"과 마이페이지 메뉴 "찜한 숙소"가 같은 화면으로 온다
      { path: 'me/favorites', Component: MyFavoritesPage },
      { path: 'me/inquiries', Component: MyInquiriesPage },
    ],
  },
]
