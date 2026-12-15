/** 백엔드 Accommodation.ListingStatus */
export type ListingStatus =
  'DRAFT' | 'PENDING' | 'LISTED' | 'HIDDEN' | 'REJECTED' | 'SUSPENDED'

/** 검수 대기 숙소 목록 한 줄 (GET /api/admin/accommodations) */
export interface AdminAccommodationSummaryResponse {
  id: number
  name: string
  businessName: string
  regionName: string
  categoryName: string
  listingStatus: ListingStatus
  roomCount: number
  hasRefundPolicy: boolean
  createdAt: string
}

export interface AdminRoomResponse {
  id: number
  name: string
  capacity: number
  maxCapacity: number
  nightlyPrice: number
  status: string
  imageUrls: string[]
}

/** 검수용 숙소 상세 (GET /api/admin/accommodations/{id}) = HostAccommodationDetail + business */
export interface AdminAccommodationDetailResponse {
  id: number
  name: string
  description: string
  address: string
  regionName: string
  categoryName: string
  checkInTime: string
  checkOutTime: string
  listingStatus: ListingStatus
  /** 반려·정지 상태일 때 관리자가 남긴 가장 최근 사유. 그 밖의 상태면 null */
  statusReason: string | null
  imageUrls: string[]
  amenities: { id: number; name: string }[]
  rooms: AdminRoomResponse[]
  refundPolicy: unknown
  business: { businessName: string; businessRegistrationNo: string }
}

/** 승인·반려·정지·정지 해제 결과 */
export interface ListingStatusResponse {
  accommodationId: number
  listingStatus: ListingStatus
}

export type ListingStatusAction = 'approve' | 'reject' | 'suspend' | 'unsuspend'

/** 숙소 상태 변경 요청. reason은 반려·정지일 때만 보낸다. */
export interface ListingStatusChange {
  id: number
  action: ListingStatusAction
  reason?: string
}

/** 리뷰 숨김 결과 (POST /api/admin/reviews/{reviewId}/hide) */
export interface ReviewHideResponse {
  reviewId: number
  status: 'HIDDEN'
}

/** 상태를 바꾼 주체. 숙소 호스트면 HOST, 다른 회원(관리자)이면 ADMIN, 회원 없이 바뀌었으면 SYSTEM */
export type StatusChangedByType = 'HOST' | 'ADMIN' | 'SYSTEM'

/** 숙소 판매 상태 변경 이력 한 건 (GET /api/admin/accommodations/{id}/status-history) */
export interface AccommodationStatusHistoryResponse {
  id: number
  previousStatus: ListingStatus | null
  newStatus: ListingStatus
  reason: string | null
  changedByType: StatusChangedByType
  changedBy: number | null
  /** UTC 시각 (예: "2026-12-01T05:30:00Z") */
  createdAt: string
}

/** 백엔드 HostBusiness.ApprovalStatus */
export type BusinessApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

/** 사업자 신청 정보 (백엔드 HostDtos.BusinessResponse) */
export interface AdminBusinessInfo {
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

/** 사업자 심사 목록·상세 한 건 (GET /api/admin/host-businesses) */
export interface AdminBusinessResponse {
  /** 신청한 회원 ID */
  hostUserId: number
  business: AdminBusinessInfo
}

export type BusinessReviewAction = 'approve' | 'reject'

/** 사업자 승인·반려 요청. reason은 반려일 때만 보낸다. */
export interface BusinessReviewChange {
  id: number
  action: BusinessReviewAction
  reason?: string
}
