import type { RouteObject } from 'react-router-dom'
import { RequireLogin } from '@/features/auth/public'
import { PaymentFailPage } from '@/features/payment/pages/PaymentFailPage'
import { PaymentPage } from '@/features/payment/pages/PaymentPage'
import { PaymentSuccessPage } from '@/features/payment/pages/PaymentSuccessPage'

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
