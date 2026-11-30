
import type { RouteObject } from 'react-router-dom'
import PaymentPreparePage from './PaymentPreparePage'

export const paymentRoutes: RouteObject[] = [
  {
    path: 'reservations/:id/payment',
    element: <PaymentPreparePage />,
  },
]
