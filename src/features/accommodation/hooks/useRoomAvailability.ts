import { useQuery } from '@tanstack/react-query'
import { fetchRoomAvailability } from '@/features/accommodation/api/accommodationDetailApi'
import { inventoryKeys } from '@/features/reservation/tempUtils'


export function useRoomAvailability(
    id: number | null,
    checkIn:string | undefined,
    checkOut: string | undefined,
){
    return useQuery({
        queryKey: inventoryKeys.availability(id?? 0, checkIn ?? '', checkOut ??''),
        queryFn:({signal})=>
            fetchRoomAvailability(id as number, checkIn as string, checkOut as string, signal),
            enabled: id!==null && !!checkIn && !!checkOut && checkOut> checkIn,})

}


