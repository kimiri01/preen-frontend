import { http } from '@/common/api/http'
import type { ApiResponse } from '@/common/types/api'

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

interface PaymentReservationSummary {
  accommodationName: string
  roomName: string
  checkIn: string
  checkOut: string
  guestCount: number
  totalPrice: number
  status: string
  holdExpiresAt?: string
}

export const paymentApi = {
  async getReservation(
    reservationId: number,
  ): Promise<PaymentReservationSummary> {
    const response = await http.get<ApiResponse<PaymentReservationSummary>>(
      `/api/reservations/${reservationId}`,
      { auth: true },
    )

    return response.data
  },

  async prepare(reservationId: number): Promise<PreparePaymentResponse> {
    const response = await http.post<ApiResponse<PreparePaymentResponse>>(
      '/api/payments/prepare',
      { reservationId },
      { auth: true },
    )

    return response.data
  },

  async confirm(request: ConfirmPaymentRequest): Promise<PaymentResult> {
    const response = await http.post<ApiResponse<PaymentResult>>(
      '/api/payments/confirm',
      request,
      { auth: true },
    )

    return response.data
  },
}
