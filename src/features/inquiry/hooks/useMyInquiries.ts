import { useQuery } from '@tanstack/react-query'
import { useLoginSession } from '@/features/auth/public'
import { getMyInquiries } from '@/features/inquiry/api/inquiryApi'
import { inquiryKeys } from '@/features/inquiry/queryKeys'

export function useMyInquiries(page = 0, size = 20) {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null

  return useQuery({
    queryKey: inquiryKeys.list(userId ?? 0, page, size),
    queryFn: () => getMyInquiries(page, size),
    enabled: userId !== null && member?.role === 'GUEST',
    staleTime: 0,
  })
}
