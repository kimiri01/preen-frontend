import { useMutation } from '@tanstack/react-query'
import { paymentApi } from '@/features/payment/api/paymentApi'

export function usePreparePayment() {
  return useMutation({ mutationFn: paymentApi.prepare, retry: false })
}
