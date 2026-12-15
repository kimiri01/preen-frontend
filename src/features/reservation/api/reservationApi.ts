import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  CreateReservationRequest,
  Reservation,
  ReservationStatus,
  ReservationSummaryResponse,
} from '@/features/reservation/types'

export const RESERVATION_PAGE_SIZE = 10

/** common/http의 http는 ApiResponse에서 data만 꺼내 돌려준다. 실패는 ApiError로 던진다. */
export const reservationApi = {
  create: (body: CreateReservationRequest) =>
    http.post<Reservation>('/api/reservations', body, { auth: true }),

  /**
   * 최신순. page는 1부터 받아 API의 0부터로 바꾼다.
   * status를 넘기면 서버가 그 상태만 골라 페이지를 나눈다. (없으면 전체)
   */
  mine: (page: number, status?: ReservationStatus) => {
    const params = new URLSearchParams({
      page: String(page - 1),
      size: String(RESERVATION_PAGE_SIZE),
    })
    if (status) params.set('status', status)
    return http.get<PageResponse<ReservationSummaryResponse>>(
      `/api/reservations/me?${params}`,
      { auth: true },
    )
  },

  detail: (id: number) =>
    http.get<Reservation>(`/api/reservations/${id}`, { auth: true }),

  /**
   * 취소된 예약을 돌려준다. 결제된 예약이었으면 refund에 환불 내역이 들어 있다.
   * 사유를 비우면 본문 없이 보내고, 서버가 "사용자 취소"로 기록한다.
   */
  cancel: (id: number, reason?: string) => {
    const trimmed = reason?.trim()
    return http.post<Reservation>(
      `/api/reservations/${id}/cancel`,
      trimmed ? { reason: trimmed } : undefined,
      { auth: true },
    )
  },
}
