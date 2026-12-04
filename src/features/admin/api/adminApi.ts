import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  AdminAccommodationDetailResponse,
  AdminAccommodationSummaryResponse,
  ListingStatus,
  ListingStatusAction,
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

export function updateListingStatus(id: number, action: ListingStatusAction) {
  return http.post<ListingStatusResponse>(
    `/api/admin/accommodations/${id}/${action}`,
    undefined,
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
