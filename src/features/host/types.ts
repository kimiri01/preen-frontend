/* 호스트 API 요청·응답 타입 (호스트 API 명세표 기준) */

/** 숙소 공개 상태. 공개 목록·상세에는 LISTED만 나온다 */
export type ListingStatus =
  'DRAFT' | 'PENDING' | 'LISTED' | 'HIDDEN' | 'REJECTED' | 'SUSPENDED'

export type RoomStatus = 'ACTIVE' | 'INACTIVE'

export type HostReservationStatus =
  'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'

/** 내 숙소 목록의 한 줄 (GET /api/host/accommodations). 공개 상태와 관계없이 모두 나온다 */
export interface HostAccommodationSummary {
  id: number
  name: string
  address: string
  regionId: number
  regionName: string
  categoryId: number
  categoryName: string
  thumbnailUrl: string | null
  listingStatus: ListingStatus
  roomCount: number
  /** 판매 중(ACTIVE) 객실 수 */
  activeRoomCount: number
  hasRefundPolicy: boolean
  /** 판매 중 객실 1개 이상 + 환불정책 있음 */
  readyToList: boolean
}

export interface RoomResponse {
  id: number
  name: string
  /** 기준 인원 */
  capacity: number
  /** 최대 인원 */
  maxCapacity: number
  /** 1인 1박 추가 요금 */
  extraPersonFee: number
  /** 1박 기본가 */
  nightlyPrice: number
  status: RoomStatus
  imageUrls: string[]
}

export interface RefundRule {
  /** 체크인 N일 전까지 */
  daysBefore: number
  /** 환불 비율 0~1 (소수 둘째 자리) */
  refundRate: number
}

export interface RefundPolicyResponse {
  id: number
  /** "v1", "v2" … */
  version: string
  policyText: string | null
  /** daysBefore 큰 순 */
  rules: RefundRule[]
}

export interface Amenity {
  id: number
  name: string
}

/** 숙소 상세 (GET /api/host/accommodations/{id}) */
export interface HostAccommodationDetail {
  id: number
  name: string
  description: string | null
  address: string
  regionId: number
  regionName: string | null
  categoryId: number
  categoryName: string | null
  latitude: number | null
  longitude: number | null
  /** "15:00:00" */
  checkInTime: string
  checkOutTime: string
  listingStatus: ListingStatus
  /** 반려·정지 상태일 때 관리자가 남긴 가장 최근 사유. 그 밖의 상태면 null */
  statusReason: string | null
  imageUrls: string[]
  amenities: Amenity[]
  /** 판매 중지(INACTIVE) 객실도 포함 */
  rooms: RoomResponse[]
  refundPolicy: RefundPolicyResponse | null
}

export interface RoomRequest {
  name: string
  capacity: number
  maxCapacity: number
  extraPersonFee: number
  nightlyPrice: number
  imageUrls: string[]
}

/** 객실 판매 상태 변경 요청 (PATCH .../rooms/{roomId}/status) */
export interface RoomStatusUpdateRequest {
  status: RoomStatus
}

/** 숙소 수정 요청. null·생략 항목은 그대로, imageUrls·amenityIds는 보내면 통째로 교체 */
export interface AccommodationUpdateRequest {
  regionId?: number
  categoryId?: number
  name?: string
  description?: string
  address?: string
  latitude?: number
  longitude?: number
  /** "15:00:00" */
  checkInTime?: string
  checkOutTime?: string
  imageUrls?: string[]
  amenityIds?: number[]
}

/** 숙소 등록 요청. 객실을 1개 이상 함께 보낸다 */
export interface AccommodationCreateRequest extends AccommodationUpdateRequest {
  regionId: number
  categoryId: number
  name: string
  address: string
  checkInTime: string
  checkOutTime: string
  rooms: RoomRequest[]
}

export interface ListingStatusResponse {
  accommodationId: number
  listingStatus: ListingStatus
}

export interface RefundPolicyRequest {
  policyText?: string
  rules: RefundRule[]
}

/** 날짜별 재고 (GET /api/host/rooms/{roomId}/inventories) */
export interface InventoryResponse {
  /** yyyy-MM-dd */
  stayDate: string
  /** 판매 수량 */
  totalCount: number
  /** 확정 예약 수 */
  bookedCount: number
  /** 결제 대기 선점 수 */
  heldCount: number
  remaining: number
  price: number
  /** 판매 마감 */
  closed: boolean
}

/** 기간 전체에 같은 값을 넣는다. totalCount·price·closed 중 하나 이상 */
export interface SetInventoriesRequest {
  startDate: string
  endDate: string
  totalCount?: number
  price?: number
  closed?: boolean
}

export interface HostReservationFilter {
  accommodationId?: number
  status?: HostReservationStatus
  /** 체크인 기준, 양 끝 포함 (yyyy-MM-dd) */
  from?: string
  to?: string
  /** 0부터 */
  page: number
  size: number
}

export interface HostReservationSummary {
  id: number
  reservationNo: string
  accommodationId: number
  accommodationName: string
  roomId: number
  roomName: string
  checkIn: string
  checkOut: string
  guestCount: number
  guestName: string
  totalPrice: number
  status: HostReservationStatus
  createdAt: string
}

export type HostRefundStatus = 'REQUESTED' | 'COMPLETED' | 'FAILED'

export interface HostReservationDetail extends HostReservationSummary {
  guestPhone: string
  cancelledAt: string | null
  priceItems: {
    itemType: 'ROOM' | 'EXTRA_PERSON'
    name: string
    amount: number
  }[]
  /** 결제된 예약을 게스트가 취소했을 때의 환불 내역. 환불 기록이 없으면 null */
  refund: {
    refundAmount: number
    penaltyAmount: number
    /** FAILED는 수동 처리 대상 */
    status: HostRefundStatus
    /** 환불 완료 시각(+09:00) */
    refundedAt: string | null
  } | null
}

export interface RegisterBusinessRequest {
  businessName: string
  businessRegistrationNo: string
}

/** 백엔드 HostBusiness.ApprovalStatus. 관리자가 승인해야 APPROVED가 된다 */
export type BusinessApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

/**
 * 사업자 신청 정보 (POST /api/host-businesses, GET /api/host-businesses/me).
 * 신청해도 역할은 그대로다. 승인되면 메일 안내에 따라 다시 로그인해야 HOST 토큰을 받는다.
 */
export interface BusinessResponse {
  id: number
  businessName: string
  businessRegistrationNo: string
  approvalStatus: BusinessApprovalStatus
  /** 반려 사유. REJECTED일 때만 있다 */
  rejectReason: string | null
  createdAt: string
  /** 관리자가 승인·반려한 시각. 심사 전이면 null */
  reviewedAt: string | null
}

export interface ImageUploadResponse {
  url: string
}
