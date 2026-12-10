// 백엔드 InquiryCreateRequest와 동일한 요청 구조입니다.
export interface InquiryCreateRequest {
  name: string
  email: string
  title: string
  content: string
}

// 백엔드 InquiryCreateResponse와 동일한 응답 구조입니다.
export interface InquiryCreateResponse {
  inquiryId: number
  status: 'PENDING' | 'ANSWERED'
  createdAt: string
}

// 백엔드 InquirySummaryResponse와 동일한 목록 응답 구조입니다.
export interface InquirySummaryResponse {
  inquiryId: number
  title: string
  status: 'PENDING' | 'ANSWERED'
  createdAt: string
}
