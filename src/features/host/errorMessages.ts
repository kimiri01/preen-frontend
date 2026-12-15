/** 호스트 API 에러 코드별 화면 문구. 코드는 백엔드 에러 enum 이름 */
export const hostErrorMessages: Record<string, string> = {
  // 사업자
  INVALID_REGISTRATION_NO: '사업자등록번호 형식이 올바르지 않습니다.',
  BUSINESS_ALREADY_REGISTERED:
    '이미 사업자 신청을 한 회원입니다. 화면을 새로고침해 심사 상태를 확인해 주세요.',
  DUPLICATE_REGISTRATION_NO: '이미 등록된 사업자등록번호입니다.',
  BUSINESS_NOT_FOUND:
    '등록된 사업자 정보가 없습니다. 사업자 등록 후 이용해 주세요.',

  // 숙소
  ACCOMMODATION_NOT_FOUND: '숙소를 찾을 수 없습니다.',
  NOT_OWNER: '본인 소유의 숙소가 아닙니다.',
  REGION_NOT_FOUND: '존재하지 않는 지역입니다.',
  CATEGORY_NOT_FOUND: '존재하지 않는 숙소 유형입니다.',
  AMENITY_NOT_FOUND: '존재하지 않는 편의시설이 포함되어 있습니다.',
  NOT_READY_TO_LIST:
    '판매 중인 객실과 환불 규정을 등록해야 공개(검수 요청)할 수 있습니다.',
  INVALID_LISTING_STATUS_TRANSITION:
    '지금 상태에서는 할 수 없는 작업입니다. 화면을 새로고침해 주세요.',
  DUPLICATE_REFUND_RULE: '같은 일수의 환불 규칙이 중복되었습니다.',
  INVALID_IMAGE: '사진은 업로드한 이미지만 등록할 수 있습니다.',

  // 객실
  ROOM_NOT_FOUND: '객실을 찾을 수 없습니다.',
  INVALID_CAPACITY: '최대 인원은 기준 인원 이상이어야 합니다.',
  LAST_ACTIVE_ROOM:
    '공개 중인 숙소의 마지막 판매 객실은 중지할 수 없습니다. 숙소를 먼저 숨겨 주세요.',

  // 재고
  NOTHING_TO_UPDATE: '수량·요금·판매 여부 중 하나 이상 입력해 주세요.',
  INVALID_DATE_RANGE:
    '기간을 확인해 주세요. 종료일은 시작일 이후, 수정은 오늘부터 가능합니다.',
  DATE_RANGE_TOO_LONG: '기간은 최대 366일까지 선택할 수 있습니다.',
  TOTAL_COUNT_TOO_SMALL:
    '이미 예약·결제 대기 중인 수량보다 적게 줄일 수 없습니다.',

  // 예약
  INVALID_SEARCH_RANGE: '조회 시작일이 종료일보다 늦습니다.',
  RESERVATION_NOT_FOUND: '예약을 찾을 수 없습니다.',
}
