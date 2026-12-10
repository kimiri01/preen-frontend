import { useState } from 'react'
import { AsyncView } from '@/common/components/StatusViews'
import { getErrorMessage } from '@/common/http'
import {
  authErrorMessages,
  usePasswordlessStatus,
  useRegisterPasswordless,
  useRemainingSeconds,
  useUnregisterPasswordless,
} from '@/features/auth/public'

/** 인증 서버가 QR 유효 시간을 주지 않을 때 쓰는 값(초) */
const DEFAULT_QR_SECONDS = 180

/** 계정 관리 > 앱 승인 로그인: 등록 여부 확인, QR 등록, 해지 */
export function PasswordlessSettings() {
  const register = useRegisterPasswordless()
  const unregister = useUnregisterPasswordless()
  const [qrExpiresAt, setQrExpiresAt] = useState<number | null>(null)
  const [confirmingRemoval, setConfirmingRemoval] = useState(false)
  const remainingSeconds = useRemainingSeconds(qrExpiresAt)
  const qrActive = register.data !== undefined && remainingSeconds > 0
  // QR을 보여 주는 동안 앱에서 등록을 마쳤는지 폴링으로 확인한다
  const status = usePasswordlessStatus(qrActive)

  function startRegistration() {
    unregister.reset()
    register.mutate(undefined, {
      onSuccess: (data) =>
        setQrExpiresAt(Date.now() + (data.terms ?? DEFAULT_QR_SECONDS) * 1000),
    })
  }

  function stopRegistration() {
    register.reset()
    setQrExpiresAt(null)
  }

  function removeRegistration() {
    unregister.mutate(undefined, {
      onSuccess: () => {
        setConfirmingRemoval(false)
        stopRegistration()
      },
    })
  }

  const registered = status.data?.registered === true

  return (
    <AsyncView
      isPending={status.isPending}
      isError={status.isError}
      error={status.error}
      onRetry={() => void status.refetch()}
    >
      {status.data && (
        <div className="account-form account-password">
          <h3>앱 승인 로그인</h3>
          <p className="muted">
            비밀번호 대신 휴대폰 앱에서 승인해 로그인해요. 등록한 뒤에도
            비밀번호 로그인은 그대로 쓸 수 있어요.
          </p>

          {registered ? (
            <>
              <p>
                <strong>사용 중</strong>
              </p>
              {register.isSuccess && (
                <div className="account-notice is-success" role="status">
                  <strong>등록이 완료되었어요</strong>
                  <p>로그인 화면의 ‘앱 승인 로그인’ 탭에서 사용할 수 있어요.</p>
                </div>
              )}

              {confirmingRemoval ? (
                <div className="account-notice is-error" role="alert">
                  <strong>앱 승인 로그인을 해지할까요?</strong>
                  <p>해지한 뒤에는 비밀번호로 로그인해 주세요.</p>
                  <div className="passwordless-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-small"
                      disabled={unregister.isPending}
                      onClick={removeRegistration}
                    >
                      {unregister.isPending ? '해지 중…' : '해지'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-small"
                      disabled={unregister.isPending}
                      onClick={() => setConfirmingRemoval(false)}
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <div className="account-actions">
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => setConfirmingRemoval(true)}
                  >
                    해지하기
                  </button>
                </div>
              )}
              <small className="muted">
                휴대폰을 바꿨다면 해지한 뒤 새 휴대폰으로 다시 등록해 주세요.
              </small>
            </>
          ) : (
            <>
              {unregister.isSuccess && (
                <div className="account-notice is-success" role="status">
                  <strong>앱 승인 로그인을 해지했어요</strong>
                </div>
              )}

              {qrActive && register.data ? (
                <div className="passwordless-qr">
                  <img
                    src={toImageSrc(register.data.qr)}
                    alt="등록용 QR 코드"
                  />
                  <p>
                    휴대폰 인증 앱으로 QR 코드를 스캔해 주세요.
                    <br />
                    등록이 끝나면 이 화면이 자동으로 바뀌어요.
                  </p>
                  <p className="muted">
                    남은 시간 {formatSeconds(remainingSeconds)}
                  </p>
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={stopRegistration}
                  >
                    등록 취소
                  </button>
                </div>
              ) : (
                <div className="account-actions">
                  {register.data && (
                    <p className="muted">
                      QR 유효 시간이 지났어요. 다시 받아 주세요.
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-small"
                    disabled={register.isPending}
                    onClick={startRegistration}
                  >
                    {register.isPending
                      ? 'QR 준비 중…'
                      : register.data
                        ? 'QR 다시 받기'
                        : '등록하기'}
                  </button>
                </div>
              )}
            </>
          )}

          {(register.isError || unregister.isError) && (
            <div className="account-notice is-error" role="alert">
              <strong>처리하지 못했어요</strong>
              <p>
                {getErrorMessage(
                  register.error ?? unregister.error,
                  authErrorMessages,
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </AsyncView>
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
