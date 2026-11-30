import { useQuery } from '@tanstack/react-query'
import { fetchRoomAvailability } from '@/features/accommodation/api/accommodationDetailApi'

/** 객실 재고 조회 쿼리 키. 예약 생성·취소 후 무효화할 때 reservation에서도 쓴다. */
export const roomAvailabilityKeys = {
  all: ['room-availability'] as const,
  /** 이 숙소의 모든 기간 */
  byAccommodation: (accommodationId: number) =>
    [...roomAvailabilityKeys.all, accommodationId] as const,
  /** 이 숙소의 특정 기간 */
  detail: (accommodationId: number, checkIn: string, checkOut: string) =>
    [...roomAvailabilityKeys.byAccommodation(accommodationId), checkIn, checkOut] as const,
}


export function useRoomAvailability(
    id: number | null,
    checkIn:string | undefined,
    checkOut: string | undefined,
){
    return useQuery({
        queryKey: roomAvailabilityKeys.detail(id?? 0, checkIn ?? '', checkOut ??''),
        queryFn:({signal})=>
            fetchRoomAvailability(id as number, checkIn as string, checkOut as string, signal),
            enabled: id!==null && !!checkIn && !!checkOut && checkOut> checkIn,})

}


