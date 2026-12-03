import type { RoomAvailability } from '@/features/accommodation/types'

/**
 * 추가 인원 요금 미리보기. (기준 인원 초과 인원 × 1인 요금 × 박수)
 * 확정 금액은 예약 생성 응답의 요금 항목(EXTRA_PERSON)이다.
 */
export function estimateExtraPersonFee(
  guestCount: number,
  room: Pick<RoomAvailability, 'capacity' | 'extraPersonFee'>,
  nights: number,
): number {
  return Math.max(0, guestCount - room.capacity) * room.extraPersonFee * nights
}
