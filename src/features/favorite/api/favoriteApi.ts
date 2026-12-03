import { http } from '@/common/http'
import {
  toAccommodation,
  type Accommodation,
  type AccommodationSummaryResponse,
} from '@/features/accommodation/public'

/** 내가 찜한 숙소 ID 목록 (최근에 찜한 순서) */
export function fetchMyFavoriteIds() {
  return http.get<number[]>('/api/me/favorites/ids', { auth: true })
}

/** 내가 찜한 숙소 카드 목록 (최근에 찜한 순서). 서버 응답을 숙소 카드용 타입으로 바꿉니다. */
export async function fetchMyFavorites(): Promise<Accommodation[]> {
  const items = await http.get<AccommodationSummaryResponse[]>(
    '/api/me/favorites',
    { auth: true },
  )
  return items.map(toAccommodation)
}

/** 찜하기. 이미 찜한 숙소여도 성공입니다. */
export function createFavorite(accommodationId: number) {
  return http.put<void>(`/api/me/favorites/${accommodationId}`, undefined, {
    auth: true,
  })
}

/** 찜 해제. 찜하지 않은 숙소여도 성공입니다. */
export function deleteFavorite(accommodationId: number) {
  return http.delete<void>(`/api/me/favorites/${accommodationId}`, {
    auth: true,
  })
}
