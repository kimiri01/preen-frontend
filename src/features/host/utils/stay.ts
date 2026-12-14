import type {
  HostRefundStatus,
  HostReservationStatus,
  ListingStatus,
  RoomStatus,
} from '@/features/host/types'

/** 숙소 이미지가 없을 때 쓰는 기본 이미지 (public/images) */
export const HOST_PLACEHOLDER_IMAGE = '/images/image-upload-placeholder.png'

/** 마지막으로 고른 숙소 ID. 계정 메뉴에서 숙소별 메뉴로 돌아갈 때 쓴다 (토큰 아님) */
export const LAST_STAY_STORAGE_KEY = 'host:lastStayId'

/** 화면에 보여 줄 숙소 번호. 예: 42 → ST-0042 */
export function formatStayCode(id: number) {
  return `ST-${String(id).padStart(4, '0')}`
}

type TagColor = 'success' | 'warning' | 'error' | 'default' | 'processing'

/** 공개 상태별 antd Tag 색·문구와 목록에 보여 줄 한 줄 설명 */
export const LISTING_TAG: Record<
  ListingStatus,
  { color: TagColor; label: string; summary: string }
> = {
  DRAFT: {
    color: 'default',
    label: '작성 중',
    summary: '환불 규정·판매 객실을 준비한 뒤 심사를 요청하세요',
  },
  PENDING: {
    color: 'warning',
    label: '심사 중',
    summary: '심사 결과를 기다리는 중 · 검색 비노출',
  },
  LISTED: {
    color: 'success',
    label: '공개 중',
    summary: '게스트 검색 노출 중',
  },
  HIDDEN: { color: 'default', label: '숨김', summary: '숨김 · 검색 비노출' },
  REJECTED: {
    color: 'error',
    label: '반려',
    summary: '숙소 정보 수정 후 재심사 요청 필요',
  },
  SUSPENDED: {
    color: 'error',
    label: '판매 정지',
    summary: '관리자가 판매를 정지했어요 · 검색 비노출',
  },
}

export const ROOM_STATUS_TAG: Record<
  RoomStatus,
  { color: TagColor; label: string }
> = {
  ACTIVE: { color: 'success', label: '판매 중' },
  INACTIVE: { color: 'default', label: '판매 중지' },
}

export const RESERVATION_STATUS_TAG: Record<
  HostReservationStatus,
  { color: TagColor; label: string }
> = {
  PENDING: { color: 'processing', label: '결제 대기' },
  CONFIRMED: { color: 'success', label: '확정' },
  CANCELLED: { color: 'error', label: '취소' },
  COMPLETED: { color: 'default', label: '이용 완료' },
}

export const REFUND_STATUS_TAG: Record<
  HostRefundStatus,
  { color: TagColor; label: string }
> = {
  REQUESTED: { color: 'processing', label: '처리 중' },
  COMPLETED: { color: 'success', label: '환불 완료' },
  FAILED: { color: 'error', label: '환불 실패' },
}

/** 서버 시각 "15:00:00" ↔ 입력창 "15:00" */
export function toTimeInput(value: string | null | undefined) {
  return value ? value.slice(0, 5) : ''
}

export function toServerTime(value: string) {
  return value.length === 5 ? `${value}:00` : value
}

/** InputNumber 금액 표시: 280000 ↔ "280,000" */
export const wonFormatter = (value: number | string | undefined) =>
  value === undefined || value === ''
    ? ''
    : Number(value).toLocaleString('ko-KR')

export const wonParser = (value: string | undefined) =>
  Number((value ?? '').replace(/[^\d]/g, ''))
