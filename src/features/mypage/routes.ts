import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'
import { MyAccountPage } from '@/features/mypage/pages/MyAccountPage'
import { MyPage } from '@/features/mypage/pages/MyPage'

/** 마이페이지(Must 17)·계정 관리(Should 02). 비로그인이면 RequireLogin이 로그인 화면으로 보낸다. */
export const myPageRoutes: RouteObject[] = [
  {
    Component: RequireLogin,
    children: [
      { path: 'me', Component: MyPage },
      { path: 'me/account', Component: MyAccountPage },
    ],
  },
]
