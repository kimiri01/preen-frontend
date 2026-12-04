import { http } from '@/common/http'
import type {
  AccommodationReviewFilter,
  MusicTrackResponse,
  ReservationResponse,
  ReviewCreateRequest,
  ReviewListResponse,
  ReviewResponse,
} from '@/features/review/types'

export const REVIEW_PAGE_SIZE = 10
export const MUSIC_SEARCH_LIMIT = 10

/** 이용을 마친 내 예약에 음악 리뷰를 남긴다. 예약당 1개. */
export function createReview(reservationNo: string, body: ReviewCreateRequest) {
  return http.post<ReviewResponse>(
    `/api/reservations/${encodeURIComponent(reservationNo)}/review`,
    body,
    { auth: true },
  )
}

/** 내 예약에 남긴 리뷰. 아직 남기지 않았으면 null. */
export async function fetchMyReview(
  reservationNo: string,
  signal?: AbortSignal,
) {
  const review = await http.get<ReviewResponse | null>(
    `/api/reservations/${encodeURIComponent(reservationNo)}/review`,
    { auth: true, signal },
  )
  // TanStack Query는 undefined를 결과로 받지 않아서 null로 맞춘다
  return review ?? null
}

/**
 * 숙소의 평균 별점·리뷰 수·리뷰 한 페이지. 로그인 없이 볼 수 있다.
 * page는 1부터 받아 API의 0부터로 바꾸고, rating이 있으면 그 별점 리뷰만 받는다.
 */
export function fetchAccommodationReviews(
  accommodationId: number,
  { page, rating, sort }: AccommodationReviewFilter,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page - 1),
    size: String(REVIEW_PAGE_SIZE),
    sort,
  })
  if (rating !== null) params.set('rating', String(rating))
  return http.get<ReviewListResponse>(
    `/api/accommodations/${accommodationId}/reviews?${params}`,
    { signal },
  )
}

/** 곡·가수 이름으로 Spotify 곡을 검색한다. (Spotify 키는 서버에만 있어서 서버가 대신 호출) */
export function fetchMusicTracks(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({
    q: query,
    limit: String(MUSIC_SEARCH_LIMIT),
  })
  return http.get<MusicTrackResponse[]>(`/api/music/search?${params}`, {
    auth: true,
    signal,
  })
}

/** 리뷰를 쓸 예약을 주소의 예약 ID로 조회한다. (리뷰 API는 예약번호를 받는다) */
export function fetchReviewTargetReservation(
  reservationId: number,
  signal?: AbortSignal,
) {
  return http.get<ReservationResponse>(`/api/reservations/${reservationId}`, {
    auth: true,
    signal,
  })
}
