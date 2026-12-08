import type { PageResponse } from '@/common/types/api'

/** 음악 리뷰 작성 요청 (POST /api/reservations/{reservationNo}/review) */
export interface ReviewCreateRequest {
  /** 1~5 */
  rating: number
  spotifyTrackId: string
}

/** 작성한 리뷰 */
export interface ReviewResponse {
  id: number
  reservationNo: string
  accommodationId: number
  rating: number
  spotifyTrackId: string
  /** ISO 시각 (UTC) */
  createdAt: string
}

/** 숙소 리뷰 목록의 리뷰 1건. 작성자 이름은 서버가 일부를 가려서 준다 (홍*동) */
export interface ReviewItemResponse {
  id: number
  rating: number
  spotifyTrackId: string
  reviewerName: string
  /** 이용을 마친 날 (예약의 체크아웃 날짜, YYYY-MM-DD) */
  checkOut: string | null
  /** ISO 시각 (UTC) */
  createdAt: string
}

/** 숙소 리뷰 목록 정렬: 최신순, 별점 높은 순, 별점 낮은 순 (별점이 같으면 최신순) */
export type ReviewSort = 'LATEST' | 'RATING_DESC' | 'RATING_ASC'

/** 숙소 리뷰 목록 조회 조건. rating이 null이면 전체 별점 */
export interface AccommodationReviewFilter {
  page: number
  rating: number | null
  sort: ReviewSort
}

/** 숙소 리뷰 목록 (GET /api/accommodations/{id}/reviews) */
export interface ReviewListResponse {
  /** 소수 첫째 자리까지. 리뷰가 없으면 0 */
  averageRating: number
  reviewCount: number
  reviews: PageResponse<ReviewItemResponse>
}

/** 음악 검색 결과 곡 1개 (GET /api/music/search) */
export interface MusicTrackResponse {
  trackId: string
  title: string
  artist: string
  albumImageUrl: string | null
}

/**
 * 리뷰를 쓸 예약 (GET /api/reservations/{id}의 ReservationResponse 중 리뷰 화면에 쓰는 필드만).
 * 예약 기능을 import하면 숙소 → 리뷰 → 예약 → 숙소로 import가 돌아서, 필요한 필드만 따로 정의한다.
 */
export interface ReservationResponse {
  id: number
  reservationNo: string
  accommodationId: number
  accommodationName: string
  roomName: string
  checkIn: string
  checkOut: string
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
}
