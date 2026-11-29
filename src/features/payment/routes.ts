import type { RouteObject } from 'react-router-dom'
import { PaymentPage } from '@/features/payment/pages/PaymentPage'
import { PaymentSuccessPage } from '@/features/payment/pages/PaymentSuccessPage'

export const paymentRoutes: RouteObject[] = [
  { path: 'reservations/:id/payment', Component: PaymentPage },
  { path: 'reservations/:id/payment/success', Component: PaymentSuccessPage },
]
