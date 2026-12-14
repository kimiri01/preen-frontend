import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { PASSWORDLESS_SETUP_PATH } from '@/features/auth/components/PasswordlessLoginForm'
import { usePasswordlessStatus } from '@/features/auth/hooks/usePasswordless'

/**
 * 현재 비밀번호를 묻는 화면(비밀번호 변경·회원 탈퇴)을 감싼다.
 * Passwordless 로그인을 쓰는 회원은 비밀번호가 랜덤값이라 입력할 수 없으므로,
 * 입력 화면 대신 먼저 해지하라는 안내를 보여 준다. 확인 중이거나 확인에 실패하면 원래 화면을 보여 준다.
 */
export function PasswordlessInUseNotice({
  action,
  children,
}: {
  /** 막힌 작업 안내. 예: '비밀번호 변경은 해지한 뒤에 할 수 있어요.' */
  action: string
  children: ReactNode
}) {
  const navigate = useNavigate()
  const status = usePasswordlessStatus()
  if (status.data?.registered !== true) return children

  return (
    <div className="account-notice" role="status">
      <strong>Passwordless 로그인을 사용 중이에요</strong>
      <p>
        사용하는 동안에는 비밀번호로 본인 확인을 할 수 없어요. {action}
        해지할 때 새 비밀번호를 정하게 돼요.
      </p>
      <div className="passwordless-actions">
        <button
          type="button"
          className="btn btn-primary btn-small"
          onClick={() => navigate(PASSWORDLESS_SETUP_PATH)}
        >
          Passwordless 로그인 해지하러 가기
        </button>
      </div>
    </div>
  )
}
