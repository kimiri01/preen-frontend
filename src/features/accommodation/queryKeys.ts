import type { SearchRequest } from '@/features/accommodation/types'

/**
 * 숙소 기능의 TanStack Query 키(이름표)를 한 곳에서 만듭니다.
 * - 모든 키는 'accommodation'으로 시작해서, accommodationKeys.all 하나로 숙소 캐시를 한 번에 새로고침할 수 있습니다.
 * - 같은 키에는 항상 같은 모양의 데이터만 저장합니다. 다른 API·다른 데이터면 두 번째 이름을 다르게 짓습니다.
 * - 응답을 바꾸는 조건(ID, 필터, 페이지, 개수)은 모두 키에 넣습니다.
 */
export const accommodationKeys = {
  all: ['accommodation'] as const,

  /** 카테고리 목록 (GET /api/categories) */
  categories: () => [...accommodationKeys.all, 'categories'] as const,
  /** 지역 목록 (GET /api/regions) */
  regions: () => [...accommodationKeys.all, 'regions'] as const,
  amenities: () => [...accommodationKeys.all, 'amenities'] as const,

  /** 숙소 검색 목록 (검색 페이지, GET /api/accommodations?keyword=…) */
  list: (request: SearchRequest) =>
    [...accommodationKeys.all, 'list', request] as const,
  /**
   * 카테고리 바·지역 필터로 고른 숙소 목록 (GET /api/accommodations?categoryId=…)
   * 검색 목록(list)과 API는 같지만 화면용으로 바꾼 데이터 모양이 달라서 이름을 'filter'로 나눕니다.
   */
  filtered: (params: {
    categoryId: number | null
    regionId: number | null
    size: number
  }) => [...accommodationKeys.all, 'filter', params] as const,
  /** "전체 숙소" 카테고리별 묶음 (GET /api/accommodations/by-category) */
  byCategory: (size: number) =>
    [...accommodationKeys.all, 'by-category', { size }] as const,
  /** 최근 본 숙소 (GET /api/accommodations/recent) */
  recent: (ids: number[]) => [...accommodationKeys.all, 'recent', ids] as const,
  /** 로그인 회원들의 최근 본 숙소 전체. 기록 후 무효화용 */
  myRecentAll: () => [...accommodationKeys.all, 'my-recent'] as const,
  /** 로그인 회원별 최근 본 숙소 (GET /api/me/recently-viewed). 회원이 바뀌면 다른 키가 되도록 회원 번호를 넣습니다. */
  myRecent: (userId: number) =>
    [...accommodationKeys.myRecentAll(), userId] as const,

  /** 숙소 상세 (GET /api/accommodations/{id}) */
  detail: (id: number | null) =>
    [...accommodationKeys.all, 'detail', id] as const,

  /** 이 숙소의 모든 기간 객실 재고. 예약 생성·취소 후 무효화용 */
  availabilityOf: (id: number) =>
    [...accommodationKeys.all, 'availability', id] as const,
  /** 기간별 객실 재고 (GET /api/accommodations/{id}/availability) */
  availability: (id: number | null, checkIn: string, checkOut: string) =>
    [...accommodationKeys.availabilityOf(id ?? 0), checkIn, checkOut] as const,
}
