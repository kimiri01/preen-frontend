import { useMutation } from '@tanstack/react-query'
import { createInquiry } from '@/features/inquiry/api/inquiryApi'

// 문의 등록 실패 시 자동 재요청으로 인한 중복 등록을 방지합니다.
export function useCreateInquiry() {
  return useMutation({
    mutationFn: createInquiry,
    retry: false,
  })
}
