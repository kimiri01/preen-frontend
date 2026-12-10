import { todayKst } from '@/common/utils/date'

/**
 * 리뷰를 남길 수 있는 예약인지. 서버(ReviewReservationRepository.isStayCompleted)와 같은 규칙이다.
 * 체크아웃 시각이 지나면 서버 스케줄러가 예약을 이용 완료(COMPLETED)로 바꾸므로, COMPLETED만 허용한다.
 * (이미 리뷰를 남겼는지는 따로 확인한다)
 */
export function isReviewableReservation(reservation: {
  status: string
}): boolean {
  return reservation.status === 'COMPLETED'
}

/** 서버의 UTC 시각(createdAt)을 한국 날짜 `2026.12.03`으로 보여 준다. */
export function formatReviewDate(createdAt: string): string {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return ''
  return todayKst(date).replaceAll('-', '.')
}

/** 이용을 마친 날(YYYY-MM-DD)을 `2026.10.18`로 보여 준다. */
export function formatStayDate(checkOut: string): string {
  return checkOut.replaceAll('-', '.')
}

/** Spotify 곡 재생 카드(iframe) 주소. 키 없이 트랙 ID만으로 쓸 수 있다. */
export function spotifyEmbedUrl(trackId: string): string {
  return `https://open.spotify.com/embed/track/${encodeURIComponent(trackId)}`
}
