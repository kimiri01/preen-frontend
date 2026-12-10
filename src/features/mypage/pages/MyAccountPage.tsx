import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import { fieldErrorsOf, getErrorMessage } from '@/common/http'
import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import { PasswordlessSettings } from '@/features/mypage/components/PasswordlessSettings'
import { PasswordlessInUseNotice } from '@/features/auth/public'
import {
  useChangeMyPassword,
  useMyProfile,
  useUpdateMyProfile,
} from '@/features/mypage/hooks/useMyAccount'
import type { MyProfile } from '@/features/mypage/types'
import '@/features/mypage/mypage.css'

type AccountTab = 'profile' | 'password' | 'passwordless'

function toAccountTab(value: string | null): AccountTab {
  return value === 'password' || value === 'passwordless' ? value : 'profile'
}

/** 계정 관리 (Should 02). 탭은 주소(?tab=password)로 기억해서 새로고침해도 유지된다. */
export function MyAccountPage() {
  const [params, setParams] = useSearchParams()
  const tab = toAccountTab(params.get('tab'))
  const changeTab = (next: AccountTab) =>
    setParams(next === 'profile' ? {} : { tab: next })

  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>계정 관리</h2>
        <p className="muted">내 정보를 확인하고 안전하게 변경하세요.</p>
      </div>

      <div className="mypage-layout">
        <MyPageMenu active="account" />

        <section className="mypage-content">
          <div className="account-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'profile'}
              onClick={() => changeTab('profile')}
            >
              내 정보
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'password'}
              onClick={() => changeTab('password')}
            >
              비밀번호 변경
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'passwordless'}
              onClick={() => changeTab('passwordless')}
            >
              Passwordless 로그인
            </button>
          </div>

          {tab === 'profile' && (
            <ProfileTab onPasswordClick={() => changeTab('password')} />
          )}
          {tab === 'password' && (
            <PasswordlessInUseNotice action="비밀번호 변경은 해지한 뒤에 할 수 있어요.">
              <PasswordTab />
            </PasswordlessInUseNotice>
          )}
          {tab === 'passwordless' && <PasswordlessSettings />}
        </section>
      </div>
    </main>
  )
}

function ProfileTab({ onPasswordClick }: { onPasswordClick: () => void }) {
  const query = useMyProfile()
  return (
    <AsyncView
      isPending={query.isPending}
      isError={query.isError}
      error={query.error}
      onRetry={() => void query.refetch()}
    >
      {query.data && (
        <ProfileForm
          // 저장 후 서버 값이 바뀌면 입력칸도 그 값으로 다시 채운다
          key={`${query.data.name}|${query.data.phone ?? ''}`}
          profile={query.data}
          onPasswordClick={onPasswordClick}
        />
      )}
    </AsyncView>
  )
}

function ProfileForm({
  profile,
  onPasswordClick,
}: {
  profile: MyProfile
  onPasswordClick: () => void
}) {
  const [name, setName] = useState(profile.name)
  const [phone, setPhone] = useState(profile.phone ?? '')
  const update = useUpdateMyProfile()
  const fieldErrors = fieldErrorsOf(update.error)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (update.isPending) return
    update.mutate({ name: name.trim(), phone: phone.trim() })
  }

  return (
    <form className="account-form" onSubmit={submit} noValidate>
      <label>
        이름
        <input
          name="name"
          value={name}
          maxLength={50}
          autoComplete="name"
          onChange={(event) => setName(event.target.value)}
          aria-invalid={fieldErrors.name ? true : undefined}
        />
        {fieldErrors.name && (
          <small className="field-error">{fieldErrors.name}</small>
        )}
      </label>

      <label>
        이메일
        {/* 이메일은 로그인 아이디라서 여기서 바꾸지 않는다 */}
        <input name="email" value={profile.email} readOnly disabled />
        <small>이메일은 로그인 아이디라 변경할 수 없어요.</small>
      </label>

      <label>
        휴대전화
        <input
          name="phone"
          type="tel"
          value={phone}
          placeholder="010-1234-5678"
          autoComplete="tel"
          onChange={(event) => setPhone(event.target.value)}
          aria-invalid={fieldErrors.phone ? true : undefined}
        />
        {fieldErrors.phone && (
          <small className="field-error">{fieldErrors.phone}</small>
        )}
      </label>

      <div className="account-actions">
        <button
          type="submit"
          className="btn btn-primary btn-small"
          disabled={update.isPending}
        >
          {update.isPending ? '저장 중…' : '내 정보 저장'}
        </button>
        <button
          type="button"
          className="btn btn-small"
          onClick={onPasswordClick}
        >
          비밀번호 변경
        </button>
      </div>

      {update.isSuccess && (
        <div className="account-notice is-success" role="status">
          <strong>수정이 완료되었습니다</strong>
          <p>
            변경한 정보는 이후 예약에 적용됩니다. 이미 확정된 예약자 정보는 자동
            변경되지 않아요.
          </p>
        </div>
      )}
      {update.isError && Object.keys(fieldErrors).length === 0 && (
        <div className="account-notice is-error" role="alert">
          <strong>저장하지 못했어요</strong>
          <p>{getErrorMessage(update.error)}</p>
        </div>
      )}
    </form>
  )
}

function PasswordTab() {
  const change = useChangeMyPassword()
  const [mismatch, setMismatch] = useState(false)
  const fieldErrors = fieldErrorsOf(change.error)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (change.isPending) return
    const fields = new FormData(event.currentTarget)
    const currentPassword = String(fields.get('currentPassword') ?? '')
    const newPassword = String(fields.get('newPassword') ?? '')
    const newPasswordConfirm = String(fields.get('newPasswordConfirm') ?? '')

    // 확인 칸이 다르면 서버에 보내기 전에 바로 알려 준다 (서버도 한 번 더 검사함)
    if (newPassword !== newPasswordConfirm) {
      change.reset()
      setMismatch(true)
      return
    }
    setMismatch(false)
    change.mutate({ currentPassword, newPassword, newPasswordConfirm })
  }

  const errorMessage = mismatch
    ? '새 비밀번호와 비밀번호 확인이 일치하지 않습니다.'
    : change.isError
      ? getErrorMessage(change.error)
      : null

  return (
    <form
      className="account-form account-password"
      onSubmit={submit}
      noValidate
    >
      <h3>비밀번호 변경</h3>
      <label>
        현재 비밀번호
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
        {fieldErrors.currentPassword && (
          <small className="field-error">{fieldErrors.currentPassword}</small>
        )}
      </label>
      <label>
        새 비밀번호
        <input
          type="password"
          name="newPassword"
          placeholder="영문·숫자·특수문자 8자 이상"
          autoComplete="new-password"
          required
        />
      </label>
      <label>
        새 비밀번호 확인
        <input
          type="password"
          name="newPasswordConfirm"
          placeholder="새 비밀번호 다시 입력"
          autoComplete="new-password"
          required
        />
      </label>

      <div className="account-actions">
        <button
          type="submit"
          className="btn btn-primary btn-small"
          disabled={change.isPending}
        >
          {change.isPending ? '변경 중…' : '비밀번호 변경'}
        </button>
      </div>
      <small>
        비밀번호를 바꾸면 모든 기기에서 로그아웃되고, 새 비밀번호로 다시
        로그인해야 해요.
      </small>

      {errorMessage && (
        <div className="account-notice is-error" role="alert">
          <strong>비밀번호를 확인해주세요</strong>
          <p>{errorMessage}</p>
        </div>
      )}
    </form>
  )
}
