import { http } from '@/common/http'
import type { PageResponse } from '@/common/types/api'
import type {
  AccommodationCreateRequest,
  AccommodationUpdateRequest,
  Amenity,
  BusinessResponse,
  HostAccommodationDetail,
  HostAccommodationSummary,
  HostReservationDetail,
  HostReservationFilter,
  HostReservationSummary,
  ImageUploadResponse,
  InventoryResponse,
  ListingStatusResponse,
  RefundPolicyRequest,
  RefundPolicyResponse,
  RegisterBusinessRequest,
  RoomRequest,
  RoomResponse,
  RoomStatusUpdateRequest,
  SetInventoriesRequest,
} from '@/features/host/types'

// http가 ApiResponse의 data만 꺼내 주므로 결과를 그대로 반환한다.
// 호스트 API는 모두 로그인(HOST 역할)이 필요하다.
const AUTH = { auth: true } as const
const STAYS = '/api/host/accommodations'

/* 숙소 */

/** 편의시설 목록 (로그인 없이 조회하는 공개 API) */
export function fetchAmenities() {
  return http.get<Amenity[]>('/api/amenities')
}

export function fetchHostAccommodations() {
  return http.get<HostAccommodationSummary[]>(STAYS, AUTH)
}

export function fetchHostAccommodation(id: number) {
  return http.get<HostAccommodationDetail>(`${STAYS}/${id}`, AUTH)
}

export function createHostAccommodation(body: AccommodationCreateRequest) {
  return http.post<HostAccommodationDetail>(STAYS, body, AUTH)
}

export function updateHostAccommodation(
  id: number,
  body: AccommodationUpdateRequest,
) {
  return http.patch<HostAccommodationDetail>(`${STAYS}/${id}`, body, AUTH)
}

/** 공개 상태 전환. review-request(DRAFT·REJECTED→PENDING), hide(LISTED→HIDDEN), show(HIDDEN→LISTED) */
export type ListingAction = 'review-request' | 'hide' | 'show'

export function updateListingStatus(id: number, action: ListingAction) {
  return http.post<ListingStatusResponse>(
    `${STAYS}/${id}/${action}`,
    undefined,
    AUTH,
  )
}

export function updateRefundPolicy(id: number, body: RefundPolicyRequest) {
  return http.put<RefundPolicyResponse>(
    `${STAYS}/${id}/refund-policy`,
    body,
    AUTH,
  )
}

/* 객실 */

export function createRoom(accommodationId: number, body: RoomRequest) {
  return http.post<RoomResponse>(
    `${STAYS}/${accommodationId}/rooms`,
    body,
    AUTH,
  )
}

export function updateRoom(
  accommodationId: number,
  roomId: number,
  body: Partial<RoomRequest>,
) {
  return http.patch<RoomResponse>(
    `${STAYS}/${accommodationId}/rooms/${roomId}`,
    body,
    AUTH,
  )
}

/** 판매 켜기·끄기. 같은 상태로 보내도 오류 없이 그대로 응답한다 */
export function updateRoomStatus(
  accommodationId: number,
  roomId: number,
  body: RoomStatusUpdateRequest,
) {
  return http.patch<RoomResponse>(
    `${STAYS}/${accommodationId}/rooms/${roomId}/status`,
    body,
    AUTH,
  )
}

/* 재고 */

export function fetchInventories(
  roomId: number,
  startDate: string,
  endDate: string,
) {
  const query = new URLSearchParams({ startDate, endDate })
  return http.get<InventoryResponse[]>(
    `/api/host/rooms/${roomId}/inventories?${query}`,
    AUTH,
  )
}

export function updateInventories(roomId: number, body: SetInventoriesRequest) {
  return http.put<InventoryResponse[]>(
    `/api/host/rooms/${roomId}/inventories`,
    body,
    AUTH,
  )
}

/* 예약 */

export function fetchHostReservations(filter: HostReservationFilter) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  return http.get<PageResponse<HostReservationSummary>>(
    `/api/host/reservations?${query}`,
    AUTH,
  )
}

export function fetchHostReservation(reservationNo: string) {
  return http.get<HostReservationDetail>(
    `/api/host/reservations/${encodeURIComponent(reservationNo)}`,
    AUTH,
  )
}

/* 사업자 등록 (로그인 회원이면 누구나) */

export function createHostBusiness(body: RegisterBusinessRequest) {
  return http.post<BusinessResponse>('/api/host-businesses', body, AUTH)
}

/** 내 사업자 신청 상태. 신청한 적이 없으면 BUSINESS_NOT_FOUND 오류 */
export function fetchMyBusiness(signal?: AbortSignal) {
  return http.get<BusinessResponse>('/api/host-businesses/me', {
    ...AUTH,
    signal,
  })
}

/* 이미지 업로드 (숙소·객실 사진) */

export function uploadImage(file: File) {
  const body = new FormData()
  body.append('file', file)
  return http.post<ImageUploadResponse>('/api/images', body, AUTH)
}
