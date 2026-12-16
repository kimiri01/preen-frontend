import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'

const PaymentFailPage = lazy(() =>
  import('@/features/payment/pages/PaymentFailPage').then((module) => ({
    default: module.PaymentFailPage,
  })),
)

const PaymentPage = lazy(() =>
  import('@/features/payment/pages/PaymentPage').then((module) => ({
    default: module.PaymentPage,
  })),
)

const PaymentSuccessPage = lazy(() =>
  import('@/features/payment/pages/PaymentSuccessPage').then((module) => ({
    default: module.PaymentSuccessPage,
  })),
)

export const paymentRoutes: RouteObject[] = [
  {
    Component: RequireLogin,
    children: [
      { path: 'reservations/:id/payment', Component: PaymentPage },
      {
        path: 'reservations/:id/payment/success',
        Component: PaymentSuccessPage,
      },
      { path: 'reservations/:id/payment/fail', Component: PaymentFailPage },
    ],
  },
]
