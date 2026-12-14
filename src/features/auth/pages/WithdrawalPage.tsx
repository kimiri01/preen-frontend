import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/common/http'
import { authErrorMessages } from '@/features/auth/errorMessages'
import { useWithdrawal } from '@/features/auth/hooks/useWithdrawal'
import { clearLoginSession } from '@/features/auth/hooks/useLoginSession'
import { PasswordlessInUseNotice } from '@/features/auth/components/PasswordlessInUseNotice'
import { MyPageLayout } from '@/features/mypage/public'

import '@/features/auth/withdrawal.css'

/** 회원 탈퇴. 마이페이지 메뉴 안에서 다른 계정 화면과 같은 모양으로 보여 준다. */
export function WithdrawalPage() {
  const navigate = useNavigate()
  const withdrawal = useWithdrawal()

  const busy = useRef(false)
  const [agreed, setAgreed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const pending = withdrawal.isPending

  async function confirmWithdrawal() {
    if (!agreed || !password.trim() || busy.current) {
      return
    }

    busy.current = true
    setError('')

    try {
      await withdrawal.mutateAsync(password)

      navigate('/', { replace: true })

      clearLoginSession('회원 탈퇴가 완료되었습니다.')
    } catch (cause) {
      setError(getErrorMessage(cause, authErrorMessages))
    } finally {
      setPassword('')
      withdrawal.reset()
      busy.current = false
    }
  }

  return (
    <MyPageLayout
      active="withdrawal"
      title="회원 탈퇴"
      description="PREEN 회원 탈퇴를 진행하시겠어요?"
    >
      <PasswordlessInUseNotice action="회원 탈퇴는 해지한 뒤에 할 수 있어요.">
        <div className="account-form account-password">
          <h3>회원 탈퇴 전 확인해 주세요</h3>
          <ul className="withdrawal-notice">
            <li>탈퇴 후에는 기존 계정으로 로그인할 수 없습니다.</li>
            <li>탈퇴가 완료되면 현재 로그인 세션이 종료됩니다.</li>
            <li>탈퇴 요청은 취소할 수 없습니다.</li>
            <li>
              같은 이메일로 다시 가입할 수 있지만, 이전 예약·찜 내역은 새
              계정으로 이어지지 않습니다.
            </li>
          </ul>

          <label>
            현재 비밀번호
            <input
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              placeholder="현재 비밀번호를 입력해 주세요."
              value={password}
              disabled={pending}
              required
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
            />
          </label>

          <label className="withdrawal-agreement">
            <input
              type="checkbox"
              checked={agreed}
              disabled={pending}
              onChange={(event) => setAgreed(event.target.checked)}
            />
            위 안내 사항을 확인했으며 회원 탈퇴에 동의합니다.
          </label>

          {error && (
            <div className="account-notice is-error" role="alert">
              <strong>탈퇴하지 못했어요</strong>
              <p>{error}</p>
            </div>
          )}

          <div className="withdrawal-actions">
            <button
              type="button"
              className="btn btn-small withdrawal-submit"
              disabled={!agreed || !password.trim() || pending}
              onClick={() => void confirmWithdrawal()}
            >
              {pending ? '탈퇴 처리 중…' : '회원 탈퇴'}
            </button>
            {!pending && (
              <Link to="/me" className="btn btn-small">
                취소
              </Link>
            )}
          </div>
        </div>
      </PasswordlessInUseNotice>
    </MyPageLayout>
  )
}
