import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/common/http'
import { authErrorMessages } from '@/features/auth/errorMessages'
import { withdrawalApi } from '@/features/auth/api/withdrawal'
import {
  clearLoginSession,
  useLoginSession,
} from '@/features/auth/hooks/useLoginSession'

import '@/features/auth/withdrawal.css'

export function WithdrawalPage() {
  const { member, restoring } = useLoginSession()
  const navigate = useNavigate()

  const busy = useRef(false)
  const [agreed, setAgreed] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function confirmWithdrawal() {
    if (!member || !agreed || busy.current) return

    busy.current = true
    setPending(true)
    setError('')

    try {
      await withdrawalApi.withdraw()

      clearLoginSession('회원 탈퇴가 완료되었습니다.')

      navigate('/', { replace: true })
    } catch (cause) {
      setError(getErrorMessage(cause, authErrorMessages))
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  if (restoring) {
    return (
      <main className="withdrawal-page">
        <p role="status">로그인 상태 확인 중…</p>
      </main>
    )
  }

  if (!member) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="withdrawal-page">
      <section className="withdrawal-card">
        <h1>회원 탈퇴</h1>

        <p className="withdrawal-description">
          PREEN 회원 탈퇴를 진행하시겠어요?
        </p>

        <div className="withdrawal-notice">
          <h2>회원 탈퇴 전 확인해 주세요.</h2>

          <ul>
            <li>탈퇴 후에는 기존 계정으로 로그인할 수 없습니다.</li>
            <li>탈퇴가 완료되면 현재 로그인 세션이 종료됩니다.</li>
            <li>탈퇴 요청은 취소할 수 없습니다.</li>
          </ul>
        </div>

        <label className="withdrawal-agreement">
          <input
            type="checkbox"
            checked={agreed}
            disabled={pending}
            onChange={(event) =>
              setAgreed(event.target.checked)
            }
          />

          위 안내 사항을 확인했으며 회원 탈퇴에 동의합니다.
        </label>

        {error && (
          <p className="withdrawal-error" role="alert">
            {error}
          </p>
        )}

        <div className="withdrawal-actions">
          {!pending && (
            <Link
              to="/"
              className="withdrawal-cancel"
            >
              취소
            </Link>
          )}

          <button
            type="button"
            className="withdrawal-submit"
            disabled={!agreed || pending}
            onClick={() => void confirmWithdrawal()}
          >
            {pending ? '탈퇴 처리 중…' : '회원 탈퇴'}
          </button>
        </div>
      </section>
    </main>
  )
}
