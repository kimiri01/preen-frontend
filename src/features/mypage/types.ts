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

/** GET·PATCH /api/me/profile 응답 (계정 관리 Should 02) */
export interface MyProfile {
  name: string
  email: string
  /** 저장된 휴대전화가 없으면 응답에서 빠진다. */
  phone?: string
}

export interface MyProfileUpdateRequest {
  name: string
  /** 빈 문자열이면 저장된 번호를 지운다 */
  phone: string
}

export interface PasswordChangeRequest {
  currentPassword: string
  newPassword: string
  newPasswordConfirm: string
}
