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
  fetchMyBusiness,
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
import { useLoginSession } from '@/features/auth/public'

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

/**
 * 내 사업자 신청 상태 (심사 중·승인·반려). 아직 호스트가 아닌 회원의 사업자 등록 화면에서 쓴다.
 * 신청한 적이 없으면 BUSINESS_NOT_FOUND 오류라 다시 시도하지 않는다.
 */
export function useMyBusiness(enabled: boolean) {
  const { member } = useLoginSession()
  const userId = member?.userId ?? null
  return useQuery({
    queryKey: hostKeys.myBusiness(userId ?? 0),
    queryFn: ({ signal }) => fetchMyBusiness(signal),
    enabled: enabled && userId !== null,
    retry: false,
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

/**
 * 사업자 신청. 관리자 승인 전까지 역할이 바뀌지 않으므로 토큰은 바꾸지 않는다.
 * 응답을 내 신청 상태 캐시에 넣어 화면이 바로 '심사 중'으로 바뀌게 한다.
 */
export function useRegisterBusiness() {
  const queryClient = useQueryClient()
  const { member } = useLoginSession()
  const userId = member?.userId ?? 0
  return useMutation({
    mutationFn: (body: RegisterBusinessRequest) => createHostBusiness(body),
    onSuccess: (business) =>
      queryClient.setQueryData(hostKeys.myBusiness(userId), business),
  })
}

export function useUploadImage() {
  return useMutation({ mutationFn: (file: File) => uploadImage(file) })
}
