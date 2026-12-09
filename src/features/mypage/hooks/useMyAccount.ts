import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { clearLoginSession, useLoginSession } from '@/features/auth/public'
import { myPageApi } from '@/features/mypage/api/myPageApi'
import { myPageKeys } from '@/features/mypage/queryKeys'

export function useMyProfile() {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: myPageKeys.profile(userId ?? 0),
    queryFn: myPageApi.profile,
    enabled: userId !== null,
    staleTime: 0,
  })
}

/** 내 정보 저장. 성공하면 마이페이지 인사말(이름)도 새로 불러온다. */
export function useUpdateMyProfile() {
  const queryClient = useQueryClient()
  const { member } = useLoginSession()
  const userId = member?.userId ?? 0
  return useMutation({
    mutationFn: myPageApi.updateProfile,
    retry: false,
    onSuccess: (profile) => {
      queryClient.setQueryData(myPageKeys.profile(userId), profile)
      void queryClient.invalidateQueries({
        queryKey: myPageKeys.summary(userId),
      })
    },
  })
}

/**
 * 비밀번호 변경. 서버가 모든 로그인을 끊으므로 화면의 로그인 상태도 정리한다.
 * 그러면 RequireLogin이 로그인 화면으로 보내고, 다시 로그인하면 계정 관리로 돌아온다.
 */
export function useChangeMyPassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: myPageApi.changePassword,
    retry: false,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: myPageKeys.all })
      clearLoginSession(
        '비밀번호가 변경되었어요. 새 비밀번호로 다시 로그인해 주세요.',
      )
    },
  })
}
