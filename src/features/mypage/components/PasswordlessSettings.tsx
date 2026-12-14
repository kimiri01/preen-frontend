import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import { getErrorMessage } from '@/common/http'
import {
  authErrorMessages,
  useCompletePasswordless,
  usePasswordlessStatus,
  usePasswordlessWithdrawal,
  useRegisterPasswordless,
  useRemainingSeconds,
} from '@/features/auth/public'

/** 인증 서버가 QR 유효 시간을 주지 않을 때 쓰는 값(초) */
const DEFAULT_QR_SECONDS = 180

/** 계정 관리 > 앱 승인 로그인: 등록 여부 확인, 등록(비밀번호 재확인 + QR), 해지(앱 승인 재확인 + 새 비밀번호) */
export function PasswordlessSettings() {
  const register = useRegisterPasswordless()
  const [qrExpiresAt, setQrExpiresAt] = useState<number | null>(null)
  const remainingSeconds = useRemainingSeconds(qrExpiresAt)
  const qrActive = register.data !== undefined && remainingSeconds > 0
  // QR을 보여 주는 동안 앱에서 등록을 마쳤는지 폴링으로 확인한다
  const status = usePasswordlessStatus(qrActive)
  const registered = status.data?.registered === true

  // QR 시간이 끝나 폴링이 멈춘 직후 한 번 더 확인한다 (마지막 몇 초에 스캔한 경우)
  const qrExpired =
    register.data !== undefined &&
    qrExpiresAt !== null &&
    remainingSeconds === 0
  const refetchStatus = status.refetch
  useEffect(() => {
    if (qrExpired) void refetchStatus()
  }, [qrExpired, refetchStatus])

  return (
    <AsyncView
      isPending={status.isPending}
      isError={status.isError}
      error={status.error}
      onRetry={() => void status.refetch()}
    >
      {status.data && (
        <div className="account-form account-password">
          <h3>Passwordless 로그인</h3>
          <p className="muted">
            비밀번호 대신 휴대폰 앱에서 승인해 로그인해요. 등록하면 비밀번호로는
            로그인할 수 없고, 해지할 때 새 비밀번호를 정해요.
          </p>

          {registered ? (
            status.data.needsCompletion ? (
              <CompleteRegistration />
            ) : (
              <Withdrawal />
            )
          ) : (
            <Registration
              register={register}
              qrActive={qrActive}
              remainingSeconds={remainingSeconds}
              onQrReceived={(terms) =>
                setQrExpiresAt(
                  Date.now() + (terms ?? DEFAULT_QR_SECONDS) * 1000,
                )
              }
              onStop={() => {
                register.reset()
                setQrExpiresAt(null)
              }}
            />
          )}
        </div>
      )}
    </AsyncView>
  )
}

/** 등록: 현재 비밀번호로 본인 확인 → QR 표시 */
function Registration({
  register,
  qrActive,
  remainingSeconds,
  onQrReceived,
  onStop,
}: {
  register: ReturnType<typeof useRegisterPasswordless>
  qrActive: boolean
  remainingSeconds: number
  onQrReceived: (terms: number | null) => void
  onStop: () => void
}) {
  const [askingPassword, setAskingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (register.isPending || !currentPassword) return
    register.mutate(currentPassword, {
      onSuccess: (data) => {
        setCurrentPassword('')
        setAskingPassword(false)
        onQrReceived(data.terms)
      },
    })
  }

  if (qrActive && register.data) {
    return (
      <div className="passwordless-qr">
        <img src={toImageSrc(register.data.qr)} alt="등록용 QR 코드" />
        <p>
          휴대폰 인증 앱으로 QR 코드를 스캔해 주세요.
          <br />
          등록이 확인되면 자동으로 로그아웃되고, Passwordless 로그인으로 다시
          로그인하게 돼요.
        </p>
        <p className="muted">남은 시간 {formatSeconds(remainingSeconds)}</p>
        <button type="button" className="btn btn-small" onClick={onStop}>
          등록 취소
        </button>
      </div>
    )
  }

  if (askingPassword) {
    return (
      <form className="account-form" onSubmit={submit} noValidate>
        <label>
          현재 비밀번호
          <input
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            maxLength={50}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
          <small>본인 확인을 위해 현재 비밀번호를 입력해 주세요.</small>
        </label>
        <div className="passwordless-actions">
          <button
            type="submit"
            className="btn btn-primary btn-small"
            disabled={register.isPending || !currentPassword}
          >
            {register.isPending ? 'QR 준비 중…' : '확인하고 QR 받기'}
          </button>
          <button
            type="button"
            className="btn btn-small"
            disabled={register.isPending}
            onClick={() => {
              setAskingPassword(false)
              register.reset()
            }}
          >
            취소
          </button>
        </div>
        {register.isError && <ErrorNotice error={register.error} />}
      </form>
    )
  }

  return (
    <div className="account-actions">
      {register.data && (
        <p className="muted">QR 유효 시간이 지났어요. 다시 받아 주세요.</p>
      )}
      <button
        type="button"
        className="btn btn-primary btn-small"
        onClick={() => {
          onStop()
          setAskingPassword(true)
        }}
      >
        {register.data ? 'QR 다시 받기' : '등록하기'}
      </button>
    </div>
  )
}

/** QR 스캔이 확인된 순간 한 번 완료 처리를 요청한다 (서버가 비밀번호를 랜덤값으로 바꾸고 세션을 끊음) */
function CompleteRegistration() {
  const complete = useCompletePasswordless()
  const completeRegistration = complete.mutate
  const needsCompletion = complete.isIdle

  useEffect(() => {
    if (needsCompletion) completeRegistration()
  }, [needsCompletion, completeRegistration])

  if (complete.isError) {
    return (
      <>
        <ErrorNotice error={complete.error} />
        <div className="account-actions">
          <button
            type="button"
            className="btn btn-small"
            onClick={() => completeRegistration()}
          >
            다시 시도
          </button>
        </div>
      </>
    )
  }
  return (
    <div className="account-notice is-success" role="status">
      <strong>등록을 마무리하고 있어요…</strong>
    </div>
  )
}

/** 해지: 앱 승인으로 본인 재확인 → 새 비밀번호 저장과 함께 해지 */
function Withdrawal() {
  const { flow, start, reset, confirm } = usePasswordlessWithdrawal()
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('')
  const remainingSeconds = useRemainingSeconds(
    flow.step === 'waiting' ? flow.expiresAt : null,
  )

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (flow.step !== 'approved' || confirm.isPending) return
    confirm.mutate({
      withdrawalToken: flow.withdrawalToken,
      newPassword,
      newPasswordConfirm,
    })
  }

  if (flow.step === 'waiting') {
    return (
      <div className="account-notice" role="status" aria-live="polite">
        <strong>휴대폰 앱에서 승인해 주세요</strong>
        <p className="passwordless-code">{flow.servicePassword}</p>
        <p>
          앱에 표시된 번호가 위 번호와 같은지 확인한 뒤 승인하면 해지를 계속할
          수 있어요.
        </p>
        <p className="muted">남은 시간 {formatSeconds(remainingSeconds)}</p>
        <div className="passwordless-actions">
          <button type="button" className="btn btn-small" onClick={reset}>
            취소
          </button>
        </div>
      </div>
    )
  }

  if (flow.step === 'approved') {
    return (
      <form className="account-form" onSubmit={submit} noValidate>
        <p>본인 확인이 끝났어요. 해지한 뒤 쓸 새 비밀번호를 정해 주세요.</p>
        <label>
          새 비밀번호
          <input
            type="password"
            name="newPassword"
            autoComplete="new-password"
            maxLength={50}
            placeholder="영문·숫자·특수문자 8자 이상"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>
        <label>
          새 비밀번호 확인
          <input
            type="password"
            name="newPasswordConfirm"
            autoComplete="new-password"
            maxLength={50}
            placeholder="새 비밀번호 다시 입력"
            value={newPasswordConfirm}
            onChange={(event) => setNewPasswordConfirm(event.target.value)}
          />
        </label>
        <div className="passwordless-actions">
          <button
            type="submit"
            className="btn btn-primary btn-small"
            disabled={confirm.isPending || !newPassword || !newPasswordConfirm}
          >
            {confirm.isPending ? '해지 중…' : '새 비밀번호 저장하고 해지'}
          </button>
          <button
            type="button"
            className="btn btn-small"
            disabled={confirm.isPending}
            onClick={reset}
          >
            취소
          </button>
        </div>
        <small>
          승인 후 5분 안에 저장해 주세요. 저장하면 다시 로그인해야 해요.
        </small>
        {confirm.isError && <ErrorNotice error={confirm.error} />}
      </form>
    )
  }

  return (
    <>
      <p>
        <strong>사용 중</strong>
      </p>
      {flow.step === 'ended' && (
        <div className="account-notice is-error" role="alert">
          <strong>
            {flow.reason === 'CANCELLED'
              ? '앱에서 거절해 해지하지 않았어요'
              : '승인 시간이 지났어요'}
          </strong>
        </div>
      )}
      {flow.step === 'failed' && <ErrorNotice error={flow.error} />}
      <div className="account-actions">
        <button
          type="button"
          className="btn btn-small"
          disabled={flow.step === 'requesting'}
          onClick={() => void start()}
        >
          {flow.step === 'requesting'
            ? '요청 중…'
            : '해지하기 (휴대폰 앱 승인 필요)'}
        </button>
      </div>
      <small className="muted">
        휴대폰이 없나요?{' '}
        <Link to="/password-reset/request">비밀번호 재설정</Link>에서 이메일
        인증으로 새 비밀번호를 정하면 해지돼요.
        <br />
        사용 중에는 비밀번호 변경·회원 탈퇴를 할 수 없어요. 먼저 해지해 주세요.
      </small>
    </>
  )
}

function ErrorNotice({ error }: { error: unknown }) {
  return (
    <div className="account-notice is-error" role="alert">
      <strong>처리하지 못했어요</strong>
      <p>{getErrorMessage(error, authErrorMessages)}</p>
    </div>
  )
}

// 인증 서버는 "data:image/png;base64,..." 형식으로 주지만, 앞부분이 빠져 와도 보이게 한다
function toImageSrc(qr: string) {
  return qr.startsWith('data:') ? qr : `data:image/png;base64,${qr}`
}

function formatSeconds(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
