import { useQuery } from '@tanstack/react-query'
import { myPageApi } from '@/features/mypage/api/myPageApi'

export const myPageKeys = {
  summary: ['mypage', 'summary'] as const,
}

/** 마이페이지에 들어올 때마다 최신 예약 수를 보여 주도록 캐시를 오래 두지 않는다. */
export function useMyPageSummary() {
  return useQuery({
    queryKey: myPageKeys.summary,
    queryFn: myPageApi.summary,
    staleTime: 0,
  })
}
