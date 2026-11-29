import { http } from '@/common/http'
import type {
  MyPageSummary,
  MyProfile,
  MyProfileUpdateRequest,
  PasswordChangeRequest,
} from '@/features/mypage/types'

export const myPageApi = {
  /** 로그인 회원의 마이페이지 요약 */
  summary: () => http.get<MyPageSummary>('/api/me/summary', { auth: true }),

  /** 계정 관리 - 내 정보 */
  profile: () => http.get<MyProfile>('/api/me/profile', { auth: true }),
  updateProfile: (body: MyProfileUpdateRequest) =>
    http.patch<MyProfile>('/api/me/profile', body, { auth: true }),

  /** 계정 관리 - 비밀번호 변경. 성공하면 서버가 모든 기기의 로그인을 끊는다. */
  changePassword: (body: PasswordChangeRequest) =>
    http.patch<void>('/api/me/password', body, { auth: true }),
}
