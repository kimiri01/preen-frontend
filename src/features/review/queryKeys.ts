import type { AccommodationReviewFilter } from '@/features/review/types'

/**
 * 리뷰 기능의 TanStack Query 키.
 * - 모든 키는 'review'로 시작해서, reviewKeys.all 하나로 리뷰 캐시를 한 번에 새로고침할 수 있다.
 * - 응답을 바꾸는 조건(숙소 ID, 페이지, 검색어, 회원)은 모두 키에 넣는다.
 */
export const reviewKeys = {
  all: ['review'] as const,

  /** 한 숙소의 리뷰 목록 전체 (리뷰 작성 후 무효화용) */
  accommodationAll: (accommodationId: number) =>
    [...reviewKeys.all, 'accommodation', accommodationId] as const,
  /** 숙소 리뷰 목록 한 페이지 (GET /api/accommodations/{id}/reviews). 별점 필터·정렬도 응답을 바꾸므로 키에 넣는다. */
  accommodation: (
    accommodationId: number,
    { page, rating, sort }: AccommodationReviewFilter,
  ) =>
    [
      ...reviewKeys.accommodationAll(accommodationId),
      { page, rating, sort },
    ] as const,
  /** 내가 남긴 리뷰 전체 (리뷰 작성 후 무효화용) */
  mineAll: () => [...reviewKeys.all, 'mine'] as const,
  /** 내 예약에 남긴 리뷰 (GET /api/reservations/{reservationNo}/review). 회원이 바뀌면 다른 키가 된다. */
  mine: (reservationNo: string, userId: number | undefined) =>
    [...reviewKeys.mineAll(), reservationNo, userId ?? null] as const,
  /** 음악 검색 결과 (GET /api/music/search) */
  music: (query: string) => [...reviewKeys.all, 'music', query] as const,
  /**
   * 리뷰를 쓸 예약 (GET /api/reservations/{id}).
   * 예약 기능의 reservationKeys.detail과 API는 같지만 화면에 쓰는 데이터 모양이 달라서 'reservation'으로 나눈다.
   * 회원이 바뀌면 다른 키가 되도록 회원 번호를 넣는다.
   */
  reservation: (reservationId: number, userId: number | undefined) =>
    [...reviewKeys.all, 'reservation', reservationId, userId ?? null] as const,
}
