import { http } from '@/common/http'
import type { MyPageSummary } from '@/features/mypage/types'

export const myPageApi = {
  /** 로그인 회원의 마이페이지 요약 */
  summary: () => http.get<MyPageSummary>('/api/me/summary', { auth: true }),
}
