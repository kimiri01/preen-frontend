import type { RouteObject } from 'react-router-dom'
import { PaymentPage } from '@/features/payment/pages/PaymentPage'

export const paymentRoutes: RouteObject[] = [
  { path: 'reservations/:id/payment', Component: PaymentPage },
]
