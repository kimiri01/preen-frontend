import { useQuery } from '@tanstack/react-query'
import { fetchRoomAvailability } from '@/features/accommodation/api/accommodationDetailApi'
import { accommodationKeys } from '@/features/accommodation/queryKeys'

/** 기간별 객실 예약 가능 여부·요금. 키는 accommodationKeys.availability (예약 후 availabilityOf로 무효화) */
export function useRoomAvailability(
  id: number | null,
  checkIn: string | undefined,
  checkOut: string | undefined,
) {
  return useQuery({
    queryKey: accommodationKeys.availability(
      id ?? 0,
      checkIn ?? '',
      checkOut ?? '',
    ),
    queryFn: ({ signal }) =>
      fetchRoomAvailability(
        id as number,
        checkIn as string,
        checkOut as string,
        signal,
      ),
    enabled: id !== null && !!checkIn && !!checkOut && checkOut > checkIn,
  })
}
