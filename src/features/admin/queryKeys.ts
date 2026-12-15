import type {
  BusinessApprovalStatus,
  ListingStatus,
} from '@/features/admin/types'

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
  /** 숙소 상태 변경 이력 (GET /api/admin/accommodations/{id}/status-history) */
  accommodationStatusHistory: (id: number) =>
    [...adminKeys.all, 'accommodation-status-history', id] as const,
  /** 사업자 신청 목록 (GET /api/admin/host-businesses) */
  businesses: (params: {
    status: BusinessApprovalStatus
    page: number
    size: number
  }) => [...adminKeys.all, 'businesses', params] as const,
}
