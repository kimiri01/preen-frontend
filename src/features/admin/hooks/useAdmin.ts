import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchAdminAccommodationDetail,
  fetchAdminAccommodations,
  updateListingStatus,
  updateReviewHidden,
} from '@/features/admin/api/adminApi'
import { adminKeys } from '@/features/admin/queryKeys'
import type { ListingStatus, ListingStatusAction } from '@/features/admin/types'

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

export function useUpdateListingStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: { id: number; action: ListingStatusAction }) =>
      updateListingStatus(id, action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  })
}

export function useHideReview() {
  return useMutation({
    mutationFn: (reviewId: number) => updateReviewHidden(reviewId),
  })
}
