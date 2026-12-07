import { useMutation } from '@tanstack/react-query'
import { withdrawalApi } from '@/features/auth/api/withdrawal'

export function useWithdrawal() {
  return useMutation({
    mutationFn: (password: string) => withdrawalApi.withdraw(password),
    retry: false,
    gcTime: 0,
  })
}
