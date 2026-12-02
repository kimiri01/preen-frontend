import { useMutation } from '@tanstack/react-query'
import { paymentApi } from '@/features/payment/api/paymentApi'
import { useInvalidateReservations } from '@/features/reservation/public'

export function useConfirmPayment() {
  const invalidateReservations = useInvalidateReservations()
  return useMutation({
    mutationFn: paymentApi.confirm,
    retry: false,
    onSuccess: () => invalidateReservations(),
  })
}
