import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLoginSession } from '@/features/auth/public'
import { createInquiry } from '@/features/inquiry/api/inquiryApi'
import { inquiryKeys } from '@/features/inquiry/queryKeys'

export function useCreateInquiry() {
  const queryClient = useQueryClient()
  const { member } = useLoginSession()
  const userId = member?.userId

  return useMutation({
    mutationFn: createInquiry,

    // 자동 재요청으로 인한 중복 등록을 방지합니다.
    retry: false,

    // 문의 등록 성공 후 해당 회원의 목록 캐시를 갱신합니다.
    onSuccess: () => {
      if (userId !== undefined && userId !== null) {
        void queryClient.invalidateQueries({
          queryKey: inquiryKeys.lists(userId),
        })
      }
    },
  })
}
