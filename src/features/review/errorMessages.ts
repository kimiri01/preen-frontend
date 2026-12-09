/** 백엔드 ReviewErrorCode 이름. 화면에서 특정 코드로 분기할 때만 쓴다. */
export const REVIEW_ERROR = {
  RESERVATION_NOT_FOUND: 'RESERVATION_NOT_FOUND',
  ACCOMMODATION_NOT_FOUND: 'ACCOMMODATION_NOT_FOUND',
  REVIEW_NOT_ALLOWED: 'REVIEW_NOT_ALLOWED',
  REVIEW_ALREADY_EXISTS: 'REVIEW_ALREADY_EXISTS',
  MUSIC_SEARCH_UNAVAILABLE: 'MUSIC_SEARCH_UNAVAILABLE',
} as const

/** 리뷰 작성·목록·음악 검색 오류 문구 (getErrorMessage에 넘긴다) */
export const reviewErrorMessages: Record<string, string> = {
  [REVIEW_ERROR.RESERVATION_NOT_FOUND]: '예약을 찾을 수 없습니다.',
  [REVIEW_ERROR.ACCOMMODATION_NOT_FOUND]: '숙소를 찾을 수 없습니다.',
  [REVIEW_ERROR.REVIEW_NOT_ALLOWED]:
    '숙소 이용을 마친 예약에만 리뷰를 남길 수 있어요.',
  [REVIEW_ERROR.REVIEW_ALREADY_EXISTS]:
    '이미 리뷰를 남긴 예약이에요. 예약 1건당 한 곡만 남길 수 있어요.',
  // 502라서 표에 있어야 이 문구가 보인다
  [REVIEW_ERROR.MUSIC_SEARCH_UNAVAILABLE]:
    '지금은 음악을 검색할 수 없어요. 잠시 후 다시 시도해 주세요.',
}
