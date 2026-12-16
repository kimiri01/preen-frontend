import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'

const ReviewWritePage = lazy(() =>
  import('@/features/review/pages/ReviewWritePage').then((module) => ({
    default: module.ReviewWritePage,
  })),
)

export const reviewRoutes: RouteObject[] = [
  {
    Component: RequireLogin,
    children: [
      {
        // 내 예약 목록·예약 상세의 "리뷰 남기기"가 예약 ID로 들어온다
        path: 'reservations/:id/review',
        Component: ReviewWritePage,
      },
    ],
  },
]
