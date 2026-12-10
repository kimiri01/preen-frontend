import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  InquiryCreateRequest,
  InquiryCreateResponse,
  InquirySummaryResponse,
} from '@/features/inquiry/types'

// 로그인한 회원의 문의 작성 요청을 서버에 전달합니다.
export function createInquiry(request: InquiryCreateRequest) {
  return http.post<InquiryCreateResponse>('/api/inquiries', request, {
    auth: true,
  })
}

// 로그인한 회원이 작성한 문의 목록을 조회합니다.
export function getMyInquiries(page = 0, size = 20) {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  })

  return http.get<PageResponse<InquirySummaryResponse>>(
    `/api/me/inquiries?${params.toString()}`,
    { auth: true },
  )
}
