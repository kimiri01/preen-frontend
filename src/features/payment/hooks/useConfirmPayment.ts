import { useMutation } from '@tanstack/react-query'
import { paymentApi } from '@/features/payment/api/paymentApi'

export function useConfirmPayment() {
  return useMutation({ mutationFn: paymentApi.confirm, retry: false })
}
