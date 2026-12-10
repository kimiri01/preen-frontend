import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchAccommodationStatusHistory,
  fetchAdminAccommodationDetail,
  fetchAdminAccommodations,
  fetchAdminBusinesses,
  updateBusinessReview,
  updateListingStatus,
  updateReviewHidden,
} from '@/features/admin/api/adminApi'
import { adminKeys } from '@/features/admin/queryKeys'
import type {
  BusinessApprovalStatus,
  BusinessReviewChange,
  ListingStatus,
  ListingStatusChange,
} from '@/features/admin/types'
import { reviewKeys } from '@/features/review/public'

export function useAdminAccommodations(
  status: ListingStatus,
  page: number,
  size: number,
) {
  return useQuery({
    queryKey: adminKeys.accommodations({ status, page, size }),
    queryFn: ({ signal }) =>
      fetchAdminAccommodations(status, page, size, signal),
  })
}

export function useAdminAccommodationDetail(id: number | null) {
  return useQuery({
    queryKey: adminKeys.accommodationDetail(id),
    queryFn: ({ signal }) => fetchAdminAccommodationDetail(id ?? 0, signal),
    enabled: id !== null,
  })
}

/** 숙소 상태 변경 이력. 상세 창에서 이력을 펼쳤을 때만 불러온다. */
export function useAccommodationStatusHistory(id: number) {
  return useQuery({
    queryKey: adminKeys.accommodationStatusHistory(id),
    queryFn: ({ signal }) => fetchAccommodationStatusHistory(id, signal),
  })
}

export function useUpdateListingStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (change: ListingStatusChange) => updateListingStatus(change),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  })
}

/** 리뷰 숨김. 성공하면 리뷰 캐시를 무효화해서 숙소 리뷰 목록에서 숨긴 리뷰가 바로 빠지게 한다. */
export function useHideReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reviewId: number) => updateReviewHidden(reviewId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: reviewKeys.all }),
  })
}

export function useAdminBusinesses(
  status: BusinessApprovalStatus,
  page: number,
  size: number,
) {
  return useQuery({
    queryKey: adminKeys.businesses({ status, page, size }),
    queryFn: ({ signal }) => fetchAdminBusinesses(status, page, size, signal),
  })
}

/** 사업자 승인·반려. 성공하면 상태별 목록이 모두 바뀌므로 관리자 캐시를 무효화한다. */
export function useUpdateBusinessReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (change: BusinessReviewChange) => updateBusinessReview(change),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  })
}
