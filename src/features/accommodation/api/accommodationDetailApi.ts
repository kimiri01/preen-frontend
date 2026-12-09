import { http } from '@/common/http'
import type {
  AccommodationDetailResponse,
  RoomAvailabilityResponse,
} from '@/features/accommodation/types'

/** [kny] 숙소 상세 기본 정보 조회 */
export function fetchAccommodationDetail(
  id: number,
  signal?: AbortSignal,
): Promise<AccommodationDetailResponse> {
  return http.get<AccommodationDetailResponse>(`/api/accommodations/${id}`, {
    signal,
  })
}

export function fetchRoomAvailability(
  id: number,
  checkIn: string,
  checkOut: string,
  signal?: AbortSignal,
): Promise<RoomAvailabilityResponse> {
  return http.get<RoomAvailabilityResponse>(
    `/api/accommodations/${id}/availability?checkIn=${checkIn}&checkOut=${checkOut}`,
    { signal },
  )
}
