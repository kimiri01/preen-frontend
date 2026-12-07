import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  AccommodationStatusHistoryResponse,
  AdminAccommodationDetailResponse,
  AdminAccommodationSummaryResponse,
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
