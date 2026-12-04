import type { ListingStatus } from '@/features/admin/types'

/** 관리자 기능의 TanStack Query 키 */
export const adminKeys = {
  all: ['admin'] as const,

  /** 숙소 목록 (GET /api/admin/accommodations) */
  accommodations: (params: {
    status: ListingStatus
    page: number
    size: number
  }) => [...adminKeys.all, 'accommodations', params] as const,
  /** 검수용 숙소 상세 (GET /api/admin/accommodations/{id}) */
  accommodationDetail: (id: number | null) =>
    [...adminKeys.all, 'accommodation-detail', id] as const,
}
