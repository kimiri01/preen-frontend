/** 숫자만 남겨 123-45-67890 모양으로 하이픈을 붙인다 (최대 10자리) */
export function formatBusinessNo(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`
}

const WEIGHTS = [1, 3, 7, 1, 3, 7, 1, 3, 5]

/**
 * 사업자등록번호 검증 번호 확인. 백엔드 BusinessRegistrationNo와 같은 계산이다.
 * 국세청에 실제 등록된 번호인지는 확인하지 않는다.
 */
export function isValidBusinessNo(input: string) {
  const digits = input.replace(/-/g, '')
  if (!/^\d{10}$/.test(digits)) return false
  const nums = digits.split('').map(Number)
  let sum = WEIGHTS.reduce(
    (total, weight, index) => total + nums[index] * weight,
    0,
  )
  sum += Math.floor((nums[8] * 5) / 10)
  return (10 - (sum % 10)) % 10 === nums[9]
}
