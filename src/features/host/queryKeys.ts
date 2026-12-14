import type { HostReservationFilter } from '@/features/host/types'

/**
 * 호스트 기능의 TanStack Query 키.
 * 모든 키가 'host'로 시작해서 hostKeys.all 하나로 호스트 캐시를 한 번에 무효화할 수 있다.
 */
export const hostKeys = {
  all: ['host'] as const,

  /** 내 사업자 신청 상태 (GET /api/host-businesses/me). 회원마다 달라서 userId를 키에 넣는다. */
  myBusiness: (userId: number) =>
    [...hostKeys.all, 'my-business', userId] as const,
  /** 내 숙소 목록 (사이드바 숙소 선택기와 목록 화면이 같이 쓴다) */
  stays: () => [...hostKeys.all, 'stays'] as const,
  /** 편의시설 목록 (숙소 등록·수정의 선택지) */
  amenities: () => [...hostKeys.all, 'amenities'] as const,
  /** 숙소 상세 (객실·환불정책 포함) */
  stay: (id: number) => [...hostKeys.all, 'stay', id] as const,

  /** 객실 하나의 기간별 재고 */
  inventories: (roomId: number, startDate: string, endDate: string) =>
    [...hostKeys.all, 'inventories', roomId, startDate, endDate] as const,
  /** 재고 전체 (재고 수정 후 무효화용) */
  allInventories: () => [...hostKeys.all, 'inventories'] as const,

  /** 예약 목록 (숙소·상태·기간·페이지) */
  reservations: (filter: HostReservationFilter) =>
    [...hostKeys.all, 'reservations', filter] as const,
  /** 예약 상세 */
  reservation: (reservationNo: string) =>
    [...hostKeys.all, 'reservation', reservationNo] as const,
}
