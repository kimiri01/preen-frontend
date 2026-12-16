import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'

const MyAccountPage = lazy(() =>
  import('@/features/mypage/pages/MyAccountPage').then((module) => ({
    default: module.MyAccountPage,
  })),
)

const MyFavoritesPage = lazy(() =>
  import('@/features/mypage/pages/MyFavoritesPage').then((module) => ({
    default: module.MyFavoritesPage,
  })),
)

const MyPage = lazy(() =>
  import('@/features/mypage/pages/MyPage').then((module) => ({
    default: module.MyPage,
  })),
)

const MyReservationDetailPage = lazy(() =>
  import('@/features/mypage/pages/MyReservationDetailPage').then((module) => ({
    default: module.MyReservationDetailPage,
  })),
)

const MyReservationsPage = lazy(() =>
  import('@/features/mypage/pages/MyReservationsPage').then((module) => ({
    default: module.MyReservationsPage,
  })),
)

/** 마이페이지(Must 17)·계정 관리(Should 02)·찜한 숙소. 비로그인이면 RequireLogin이 로그인 화면으로 보낸다. */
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
    ],
  },
]
