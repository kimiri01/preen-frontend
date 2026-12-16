import { describe, expect, it } from 'vitest'
import { formatPrice } from '@/common/utils/format'

describe('formatPrice', () => {
  it('가격에 원화 기호와 천 단위 구분자를 표시한다', () => {
    expect(formatPrice(150000)).toBe('₩150,000')
  })

  it('0원을 올바르게 표시한다', () => {
    expect(formatPrice(0)).toBe('₩0')
  })

  it('천 단위 미만의 가격을 올바르게 표시한다', () => {
    expect(formatPrice(999)).toBe('₩999')
  })

  it('천 단위 경계값을 올바르게 표시한다', () => {
    expect(formatPrice(1000)).toBe('₩1,000')
  })

  it('백만 단위 가격을 올바르게 표시한다', () => {
    expect(formatPrice(1000000)).toBe('₩1,000,000')
  })

  it('소수점 첫째 자리가 5 이상이면 반올림한다', () => {
    expect(formatPrice(1234.5)).toBe('₩1,235')
  })

  it('소수점 첫째 자리가 5 미만이면 내림 결과를 표시한다', () => {
    expect(formatPrice(1234.4)).toBe('₩1,234')
  })
})
