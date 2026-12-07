import { useMutation, useQueryClient } from '@tanstack/react-query'
import { withdrawalApi } from '@/features/auth/api/withdrawal'

export function useWithdrawal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (password: string) => withdrawalApi.withdraw(password),
    retry: false,
    gcTime: 0,
    onSuccess: () => {
      queryClient.clear()
    },
  })
}
