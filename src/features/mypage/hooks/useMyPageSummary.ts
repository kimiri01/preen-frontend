import { useQuery } from '@tanstack/react-query'
import { useLoginSession } from '@/features/auth/public'
import { myPageApi } from '@/features/mypage/api/myPageApi'
import { myPageKeys } from '@/features/mypage/queryKeys'

/** 키 정의는 queryKeys.ts로 옮겼습니다. 예전 import 경로도 계속 쓸 수 있게 다시 내보냅니다. */
export { myPageKeys }

/** 마이페이지에 들어올 때마다 최신 예약 수를 보여 주도록 캐시를 오래 두지 않는다. */
export function useMyPageSummary() {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: myPageKeys.summary(userId ?? 0),
    queryFn: myPageApi.summary,
    enabled: userId !== null,
    staleTime: 0,
  })
}
