import type { ReservationStatus } from '@/features/reservation/types'

/**
 * 예약 기능의 TanStack Query 키(이름표)를 한 곳에서 만듭니다.
 * - 모든 키는 'reservation'으로 시작해서, reservationKeys.all 하나로 예약 캐시를 한 번에 새로고침할 수 있습니다.
 *   (예: 예약 취소·결제 완료 후 queryClient.invalidateQueries({ queryKey: reservationKeys.all }))
 * - 같은 키에는 항상 같은 모양의 데이터만 저장합니다. 다른 API·다른 데이터면 두 번째 이름을 다르게 짓습니다.
 * - 응답을 바꾸는 조건(ID, 상태, 페이지)은 모두 키에 넣습니다.
 */
export const reservationKeys = {
  all: ['reservation'] as const,

  /** 내 예약 목록 (GET /api/reservations/me). status가 없으면 'ALL' */
  mine: (page: number, status?: ReservationStatus) =>
    [...reservationKeys.all, 'mine', status ?? 'ALL', page] as const,
  /** 호스트 본인 숙소의 예약 목록 (GET /api/host/reservations) */
  host: (page: number) => [...reservationKeys.all, 'host', page] as const,
  /** 예약 상세 (GET /api/reservations/{id}) */
  detail: (id: number, userId: number | undefined) =>
    [...reservationKeys.all, 'detail', id, userId ?? null] as const,
}
