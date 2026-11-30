
import { http } from '@/common/http/http'

export interface PaymentPrepareResponse {
  paymentId: number
  reservationId: number
  orderId: string
  amount: number
  status: 'READY' | 'PAID' | 'FAILED' | 'REFUNDED'
}

export async function preparePayment(
  reservationId: number,
): Promise<PaymentPrepareResponse> {
  return http.post<PaymentPrepareResponse>(
    `/api/reservations/${reservationId}/payments/prepare`,
    undefined,
    { auth: true },
  )
}