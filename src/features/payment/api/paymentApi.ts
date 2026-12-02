import { http } from '@/common/http'

export interface ConfirmPaymentRequest {
  orderId: string
  paymentKey: string
  amount: number
}

export interface PaymentResult {
  reservationId: number
  orderId: string
  amount: number
  reservationStatus: string
  approvedAt: string
}

interface PreparePaymentResponse {
  orderId: string
  amount: number
  orderName: string
}

export const paymentApi = {
  prepare(reservationId: number) {
    return http.post<PreparePaymentResponse>(
      '/api/payments/prepare',
      { reservationId },
      { auth: true },
    )
  },

  confirm(request: ConfirmPaymentRequest) {
    return http.post<PaymentResult>(
      '/api/payments/confirm',
      request,
      { auth: true },
    )
  },
}
