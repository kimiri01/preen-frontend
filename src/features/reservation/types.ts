import type { RefundRule } from '@/features/accommodation/public'

export type ReservationStatus =
  'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'

export interface PriceItem {
  /** ROOM, EXTRA_PERSON */
  itemType: string
  name: string
  amount: number
}

/** 예약 시점의 환불정책 스냅샷 */
export interface RefundPolicySnapshot {
  policyText?: string
  rules?: RefundRule[]
}

/** 내 예약 목록 한 줄 (GET /api/reservations/me). 상세(Reservation)보다 필드가 적다 */
export interface ReservationSummaryResponse {
  id: number
  reservationNo: string
  accommodationId: number
  accommodationName: string
  /** 숙소 대표 사진. 없으면 null */
  accommodationImageUrl: string | null
  roomId: number
  roomName: string
  checkIn: string
  checkOut: string
  guestCount: number
  guestName: string
  totalPrice: number
  status: ReservationStatus
  holdExpiresAt?: string
}

/** 환불 진행 상태. FAILED는 수동 처리 대상 */
export type RefundStatus = 'REQUESTED' | 'COMPLETED' | 'FAILED'

/** 환불 내역 (백엔드 ReservationDtos.RefundInfo) */
export interface RefundInfo {
  refundAmount: number
  /** 위약금 = 결제 금액 - 환불액 */
  penaltyAmount: number
  status: RefundStatus
  /** 환불 완료 시각(+09:00). 완료 전이면 없다 */
  refundedAt?: string | null
}

/** 서버는 값이 없는 필드도 null로 보낸다. */
export interface Reservation {
  id: number
  reservationNo: string
  accommodationId: number
  accommodationName: string
  roomId: number
  roomName: string
  checkIn: string
  checkOut: string
  guestCount: number
  guestName: string
  guestPhone?: string
  totalPrice: number
  status: ReservationStatus
  /** PENDING 상태에서 결제를 마쳐야 하는 시각 (Asia/Seoul) */
  holdExpiresAt?: string
  cancelledAt?: string
  createdAt: string
  approvedAt?: string | null
  priceItems: PriceItem[]
  refundPolicy?: RefundPolicySnapshot
  /** 환불 내역. 결제 전 취소처럼 환불 기록이 없으면 null */
  refund?: RefundInfo | null
}

export interface CreateReservationRequest {
  roomId: number
  checkIn: string
  checkOut: string
  guestCount: number
  /** 비우면 회원 정보를 쓴다 */
  guestName?: string
  guestPhone?: string
}
