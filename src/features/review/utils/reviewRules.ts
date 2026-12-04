import { todayKst } from '@/common/utils/date'

/**
 * 리뷰를 남길 수 있는 예약인지. 서버(ReviewReservationRepository.isStayCompleted)와 같은 규칙이다.
 * 아직 예약을 COMPLETED로 바꾸는 서버 작업이 없어서, 결제 완료(CONFIRMED)이고
 * 체크아웃 날짜(한국 시간)가 된 예약도 이용을 마친 것으로 본다.
 */
export function isReviewableReservation(
  reservation: { status: string; checkOut: string },
  today: string = todayKst(),
): boolean {
  const isCompleted = reservation.status === 'COMPLETED'
  const isCheckedOut =
    reservation.status === 'CONFIRMED' && reservation.checkOut <= today
  return isCompleted || isCheckedOut
}

/** 서버의 UTC 시각(createdAt)을 한국 날짜 `2026.12.03`으로 보여 준다. */
export function formatReviewDate(createdAt: string): string {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return ''
  return todayKst(date).replaceAll('-', '.')
}

/** Spotify 곡 재생 카드(iframe) 주소. 키 없이 트랙 ID만으로 쓸 수 있다. */
export function spotifyEmbedUrl(trackId: string): string {
  return `https://open.spotify.com/embed/track/${encodeURIComponent(trackId)}`
}
