import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage, isErrorCode } from '@/common/http'
import { AUTH_ERROR, authErrorMessages } from '@/features/auth/errorMessages'
import { useLoginSession } from '@/features/auth/hooks/useLoginSession'
import {
  usePasswordlessLogin,
  useRemainingSeconds,
} from '@/features/auth/hooks/usePasswordless'

/** 로그인 후 등록 화면으로 보내는 주소. 비로그인이면 RequireLogin이 로그인 화면을 거쳐 다시 이리로 보낸다 */
export const PASSWORDLESS_SETUP_PATH = '/me/account?tab=passwordless'

/** 앱 승인 로그인: 이메일 입력 → 휴대폰 앱에서 승인 → 로그인 */
export function PasswordlessLoginForm() {
  const { restoring } = useLoginSession()
  const { flow, start, reset } = usePasswordlessLogin()
  const [email, setEmail] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const remainingSeconds = useRemainingSeconds(
    flow.step === 'waiting' ? flow.expiresAt : null,
  )

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (restoring) return
    void start({ email: email.trim(), rememberMe })
  }

  if (flow.step === 'waiting') {
    return (
      <div className="login-form">
        <div className="pwless-card" role="status" aria-live="polite">
          <p className="pwless-card-title">휴대폰 앱에서 승인해 주세요</p>
          <p className="pwless-code" aria-label="확인 번호">
            {flow.servicePassword}
          </p>
          <p className="login-description">
            앱에 표시된 번호가 위 번호와 같은지 확인한 뒤 승인해 주세요.
            <br />
            번호가 다르면 승인하지 마세요.
          </p>
          <p className="pwless-timer">
            남은 시간 {formatSeconds(remainingSeconds)}
          </p>
        </div>
        <button type="button" className="pwless-secondary" onClick={reset}>
          취소
        </button>
      </div>
    )
  }

  if (flow.step === 'ended') {
    return (
      <div className="login-form">
        <div className="pwless-card" role="alert">
          <p className="pwless-card-title">
            {flow.reason === 'CANCELLED'
              ? '앱에서 로그인을 거절했어요'
              : '승인 시간이 지났어요'}
          </p>
          <p className="login-description">다시 요청해 주세요.</p>
        </div>
        <button type="button" className="login-primary" onClick={reset}>
          다시 요청하기
        </button>
      </div>
    )
  }

  const requesting = flow.step === 'requesting'
  const error = flow.step === 'failed' ? flow.error : null
  const notRegistered = isErrorCode(
    error,
    AUTH_ERROR.PASSWORDLESS_LOGIN_UNAVAILABLE,
  )

  return (
    <form className="login-form" onSubmit={submit} aria-busy={requesting}>
      <label>
        이메일
        <input
          type="email"
          name="email"
          autoComplete="username"
          maxLength={254}
          required
          placeholder="preen@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="login-remember">
        <input
          type="checkbox"
          name="rememberMe"
          checked={rememberMe}
          onChange={(event) => setRememberMe(event.target.checked)}
        />
        로그인 상태 유지
      </label>
      {error !== null && (
        <p className="login-error" role="alert">
          {getErrorMessage(error, authErrorMessages)}
          {notRegistered && (
            <>
              {' '}
              <Link to={PASSWORDLESS_SETUP_PATH}>등록하러 가기</Link>
            </>
          )}
        </p>
      )}
      <button
        className="login-primary"
        type="submit"
        disabled={requesting || restoring || !email.trim()}
      >
        {requesting ? '요청 중…' : '앱으로 승인 요청'}
      </button>
      <p className="login-description">
        Passwordless 로그인을 처음 쓰시나요?{' '}
        <Link to={PASSWORDLESS_SETUP_PATH}>등록하기</Link>
        <br />
        비밀번호로 로그인한 뒤 등록 화면으로 이동해요.
      </p>
      <p className="login-description">
        휴대폰을 잃어버렸나요?{' '}
        <Link to="/password-reset/request">비밀번호 재설정</Link>
        <br />
        이메일 인증으로 새 비밀번호를 정하면 Passwordless 로그인이 해지돼요.
      </p>
    </form>
  )
}

function formatSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
