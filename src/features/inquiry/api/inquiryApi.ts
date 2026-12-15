import { http } from '@/common/http'
import type {
  InquiryCreateRequest,
  InquiryCreateResponse,
} from '@/features/inquiry/types'

// 로그인한 회원의 문의 작성 요청을 서버에 전달합니다.
export function createInquiry(request: InquiryCreateRequest) {
  return http.post<InquiryCreateResponse>('/api/inquiries', request, {
    auth: true,
  })
}
