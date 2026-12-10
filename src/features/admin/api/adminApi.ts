import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  AccommodationStatusHistoryResponse,
  AdminAccommodationDetailResponse,
  AdminAccommodationSummaryResponse,
  AdminBusinessResponse,
  BusinessApprovalStatus,
  BusinessReviewChange,
  ListingStatus,
  ListingStatusChange,
  ListingStatusResponse,
  ReviewHideResponse,
} from '@/features/admin/types'

export function fetchAdminAccommodations(
  status: ListingStatus,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  return http.get<PageResponse<AdminAccommodationSummaryResponse>>(
    `/api/admin/accommodations?status=${status}&page=${page}&size=${size}`,
    { auth: true, signal },
  )
}

export function fetchAdminAccommodationDetail(
  id: number,
  signal?: AbortSignal,
) {
  return http.get<AdminAccommodationDetailResponse>(
    `/api/admin/accommodations/${id}`,
    { auth: true, signal },
  )
}

/** 숙소 판매 상태 변경 이력 (최근 것부터) */
export function fetchAccommodationStatusHistory(
  id: number,
  signal?: AbortSignal,
) {
  return http.get<AccommodationStatusHistoryResponse[]>(
    `/api/admin/accommodations/${id}/status-history`,
    { auth: true, signal },
  )
}

/** 승인·반려·정지·정지 해제. 반려·정지는 사유를 본문 { reason }으로 보낸다. */
export function updateListingStatus({
  id,
  action,
  reason,
}: ListingStatusChange) {
  return http.post<ListingStatusResponse>(
    `/api/admin/accommodations/${id}/${action}`,
    reason === undefined ? undefined : { reason },
    { auth: true },
  )
}

export function updateReviewHidden(reviewId: number) {
  return http.post<ReviewHideResponse>(
    `/api/admin/reviews/${reviewId}/hide`,
    undefined,
    { auth: true },
  )
}

/** 사업자 신청 목록 (상태별, 먼저 신청한 순서) */
export function fetchAdminBusinesses(
  status: BusinessApprovalStatus,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  return http.get<PageResponse<AdminBusinessResponse>>(
    `/api/admin/host-businesses?status=${status}&page=${page}&size=${size}`,
    { auth: true, signal },
  )
}

/** 사업자 승인·반려. 반려는 사유를 본문 { reason }으로 보낸다. 결과는 신청자에게 메일로 간다. */
export function updateBusinessReview({
  id,
  action,
  reason,
}: BusinessReviewChange) {
  return http.post<AdminBusinessResponse>(
    `/api/admin/host-businesses/${id}/${action}`,
    reason === undefined ? undefined : { reason },
    { auth: true },
  )
}
