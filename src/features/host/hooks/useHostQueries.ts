import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  createHostAccommodation,
  createHostBusiness,
  createRoom,
  fetchAmenities,
  fetchHostAccommodation,
  fetchHostAccommodations,
  fetchHostReservation,
  fetchHostReservations,
  fetchInventories,
  updateHostAccommodation,
  updateInventories,
  updateListingStatus,
  updateRefundPolicy,
  updateRoom,
  updateRoomStatus,
  uploadImage,
} from '@/features/host/api/hostApi'
import type { ListingAction } from '@/features/host/api/hostApi'
import { hostKeys } from '@/features/host/queryKeys'
import type {
  AccommodationCreateRequest,
  AccommodationUpdateRequest,
  HostReservationFilter,
  RefundPolicyRequest,
  RegisterBusinessRequest,
  RoomRequest,
  RoomStatus,
  SetInventoriesRequest,
} from '@/features/host/types'
import { applyNewToken } from '@/features/auth/public'

/* 조회 */

/** 편의시설 목록. 거의 바뀌지 않아 한 번 불러오면 다시 받지 않는다 */
export function useAmenities() {
  return useQuery({
    queryKey: hostKeys.amenities(),
    queryFn: fetchAmenities,
    staleTime: Infinity,
  })
}

export function useHostAccommodations() {
  return useQuery({
    queryKey: hostKeys.stays(),
    queryFn: fetchHostAccommodations,
  })
}

export function useHostAccommodation(id: number | null) {
  return useQuery({
    queryKey: hostKeys.stay(id ?? 0),
    queryFn: () => fetchHostAccommodation(id as number),
    enabled: id !== null,
  })
}

/** 객실마다 같은 기간의 재고를 따로 불러온다 (API가 객실 단위) */
export function useRoomInventories(
  roomIds: number[],
  startDate: string,
  endDate: string,
) {
  return useQueries({
    queries: roomIds.map((roomId) => ({
      queryKey: hostKeys.inventories(roomId, startDate, endDate),
      queryFn: () => fetchInventories(roomId, startDate, endDate),
      placeholderData: keepPreviousData,
    })),
  })
}

export function useHostReservations(filter: HostReservationFilter) {
  return useQuery({
    queryKey: hostKeys.reservations(filter),
    queryFn: () => fetchHostReservations(filter),
    placeholderData: keepPreviousData,
  })
}

export function useHostReservation(reservationNo: string | null) {
  return useQuery({
    queryKey: hostKeys.reservation(reservationNo ?? ''),
    queryFn: () => fetchHostReservation(reservationNo as string),
    enabled: reservationNo !== null,
  })
}

/* 변경: 숙소·객실·환불정책이 바뀌면 목록과 상세를 함께 무효화한다 */

function useInvalidateHost() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: hostKeys.all })
}

export function useCreateAccommodation() {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: (body: AccommodationCreateRequest) =>
      createHostAccommodation(body),
    onSuccess: invalidate,
  })
}

export function useUpdateAccommodation(id: number) {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: (body: AccommodationUpdateRequest) =>
      updateHostAccommodation(id, body),
    onSuccess: invalidate,
  })
}

export function useListingAction(id: number) {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: (action: ListingAction) => updateListingStatus(id, action),
    onSuccess: invalidate,
  })
}

export function useUpdateRefundPolicy(id: number) {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: (body: RefundPolicyRequest) => updateRefundPolicy(id, body),
    onSuccess: invalidate,
  })
}

export function useSaveRoom(accommodationId: number) {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: ({ roomId, body }: { roomId?: number; body: RoomRequest }) =>
      roomId === undefined
        ? createRoom(accommodationId, body)
        : updateRoom(accommodationId, roomId, body),
    onSuccess: invalidate,
  })
}

export function useUpdateRoomStatus(accommodationId: number) {
  const invalidate = useInvalidateHost()
  return useMutation({
    mutationFn: ({ roomId, status }: { roomId: number; status: RoomStatus }) =>
      updateRoomStatus(accommodationId, roomId, { status }),
    onSuccess: invalidate,
  })
}

export function useUpdateInventories() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      roomId,
      body,
    }: {
      roomId: number
      body: SetInventoriesRequest
    }) => updateInventories(roomId, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: hostKeys.allInventories() }),
  })
}

export function useRegisterBusiness() {
  return useMutation({
    mutationFn: async (body: RegisterBusinessRequest) => {
      const result = await createHostBusiness(body) //1. 사업자 등록
      await applyNewToken(result.accessToken) //2. 토큰 교체 + me()재조회
      return result
    },
  })
}

export function useUploadImage() {
  return useMutation({ mutationFn: (file: File) => uploadImage(file) })
}
