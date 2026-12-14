import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { getErrorMessage, isErrorCode } from '@/common/http'
import {
  PASSWORDLESS_SETUP_PATH,
  PasswordlessLoginForm,
} from '@/features/auth/components/PasswordlessLoginForm'
import { AUTH_ERROR, authErrorMessages } from '@/features/auth/errorMessages'
import { signIn, useLoginSession } from '@/features/auth/hooks/useLoginSession'
import '@/features/auth/login.css'

type LoginMethod = 'password' | 'app'

export function LoginPage() {
  const { member, restoring } = useLoginSession()
  const navigate = useNavigate()

  //로그인 페이지로 튕긴 사용자를 다시 원래 페이지로 이동시킵니다.
  const location = useLocation()
  const from = (
    location.state as { from?: { pathname: string; search: string } } | null
  )?.from
  const redirectTo = from ? from.pathname + from.search : '/'

  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  // 비밀번호가 틀렸을 때만 Passwordless 탭을 안내한다 (계정별로 다르게 보이지 않게 모든 실패에 같은 안내)
  const [credentialsFailed, setCredentialsFailed] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [method, setMethod] = useState<LoginMethod>('password')
  // 앱 승인 로그인 "등록하기"로 왔으면 비밀번호 로그인 후 등록 화면으로 간다
  const goingToSetup = redirectTo === PASSWORDLESS_SETUP_PATH

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current || restoring) return
    busy.current = true
    setPending(true)
    setError('')
    setCredentialsFailed(false)
    try {
      await signIn({ email: email.trim(), password, rememberMe })
      navigate(redirectTo, { replace: true })
    } catch (cause) {
      setError(getErrorMessage(cause, authErrorMessages))
      setCredentialsFailed(isErrorCode(cause, AUTH_ERROR.INVALID_CREDENTIALS))
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  if (member) return <Navigate to={redirectTo} replace />

  return (
    <main className="login-page">
      <h2>로그인</h2>
      <p className="login-description">
        로그인하면 예약·찜·내 정보를 한곳에서 관리할 수 있어요.
      </p>
      <div className="login-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={method === 'password'}
          onClick={() => setMethod('password')}
        >
          비밀번호 로그인
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === 'app'}
          onClick={() => setMethod('app')}
        >
          Passwordless 로그인
        </button>
      </div>
      {goingToSetup && method === 'password' && (
        <p className="login-notice" role="status">
          비밀번호로 로그인하면 Passwordless 로그인 등록 화면으로 이동해요.
        </p>
      )}
      {method === 'app' ? (
        <PasswordlessLoginForm />
      ) : (
        <form className="login-form" onSubmit={submit} aria-busy={pending}>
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
          <label>
            비밀번호
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              maxLength={50}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          {credentialsFailed && (
            <p className="login-description">
              Passwordless 로그인을 사용 중이라면 비밀번호로 로그인할 수 없어요.{' '}
              <button
                type="button"
                className="login-link-button"
                onClick={() => setMethod('app')}
              >
                Passwordless 로그인으로 전환
              </button>
            </p>
          )}
          <button
            className="login-primary"
            type="submit"
            disabled={pending || restoring || !email.trim() || !password}
          >
            {pending ? '로그인 중…' : '로그인'}
          </button>
          <p className="login-description">
            비밀번호를 잊으셨나요?{' '}
            <Link to="/password-reset/request">비밀번호 재설정</Link>
          </p>
          <p className="login-description">
            아직 회원이 아니신가요? <Link to="/signup">회원가입</Link>
          </p>
        </form>
      )}
    </main>
  )
}
