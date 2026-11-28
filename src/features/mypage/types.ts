/** GET /api/me/summary 응답 (마이페이지 Must 17) */
export interface MyPageSummary {
  name: string
  email: string
  role: 'GUEST' | 'HOST' | 'ADMIN'
  /** 예약 확정 + 체크인이 오늘 이후인 예약 수 */
  upcomingReservationCount: number
  favoriteCount: number
  /** 가장 가까운 다가오는 예약 ID. 없으면 응답에서 빠진다. */
  nextReservationId?: number
}
