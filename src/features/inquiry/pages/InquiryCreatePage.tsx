import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useLoginSession } from '@/features/auth/public'
import { fieldErrorsOf, getErrorMessage } from '@/common/http'
import { useCreateInquiry } from '@/features/inquiry/hooks/useCreateInquiry'
import type { InquiryCreateRequest } from '@/features/inquiry/types'
import './inquiry-create-page.css'

const inquiryErrorMessages = {
  INQUIRY_ACCESS_DENIED: '문의 작성 권한이 없습니다.',
}

export function InquiryCreatePage() {
  const { member } = useLoginSession()
  const createInquiry = useCreateInquiry()

  const [form, setForm] = useState<InquiryCreateRequest>({
    name: member?.name ?? '',
    email: '',
    title: '',
    content: '',
  })

  const [validationError, setValidationError] = useState('')

  const fieldErrors = fieldErrorsOf(createInquiry.error)

  // 입력값이 변경되면 이전 요청의 오류를 초기화합니다.
  function updateField(field: keyof InquiryCreateRequest, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))

    setValidationError('')
    if (createInquiry.isError) createInquiry.reset()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (createInquiry.isPending || createInquiry.isSuccess) return

    const request: InquiryCreateRequest = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      title: form.title.trim(),
      content: form.content.trim(),
    }

    if (!request.name || !request.email || !request.title || !request.content) {
      setValidationError('모든 필수 항목을 입력해 주세요.')
      return
    }

    // 암호화된 이메일이 DB 컬럼 길이를 초과하지 않도록 검사합니다.
    if (new TextEncoder().encode(request.email).length > 353) {
      setValidationError('이메일의 데이터 길이가 너무 깁니다.')
      return
    }

    setValidationError('')
    createInquiry.mutate(request)
  }

  if (member?.role !== 'GUEST') {
    return (
      <section className="inquiry-create-page">
        <h1>고객센터 문의</h1>
        <p role="alert">문의 작성 권한이 없습니다.</p>
        <Link to="/">메인으로 돌아가기</Link>
      </section>
    )
  }

  if (createInquiry.isSuccess) {
    return (
      <section className="inquiry-create-page">
        <div className="inquiry-success" role="status">
          <h1>문의 등록 완료</h1>
          <p>문의가 정상적으로 등록되었습니다.</p>
          <p>문의 번호: {createInquiry.data.inquiryId}</p>
          <Link to="/">메인으로 돌아가기</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="inquiry-create-page">
      <header className="inquiry-heading">
        <h1>고객센터 문의</h1>
        <p>예약, 결제, 숙소 이용에 관한 문의를 남겨주세요.</p>
      </header>

      <form className="inquiry-form" onSubmit={handleSubmit}>
        <fieldset disabled={createInquiry.isPending}>
          <div className="inquiry-field">
            <label htmlFor="inquiry-name">이름 *</label>
            <input
              id="inquiry-name"
              type="text"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="이름을 입력해 주세요."
              maxLength={100}
              required
            />
            {fieldErrors.name && <small role="alert">{fieldErrors.name}</small>}
          </div>

          <div className="inquiry-field">
            <label htmlFor="inquiry-email">이메일 *</label>
            <input
              id="inquiry-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="이메일을 입력해 주세요."
              maxLength={254}
              required
            />
            {(fieldErrors.email || fieldErrors.emailStorageLengthValid) && (
              <small role="alert">
                {fieldErrors.email || fieldErrors.emailStorageLengthValid}
              </small>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor="inquiry-title">문의 제목 *</label>
            <input
              id="inquiry-title"
              type="text"
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="제목을 입력해 주세요."
              maxLength={200}
              required
            />
            <span className="inquiry-count">{form.title.length} / 200</span>
            {fieldErrors.title && (
              <small role="alert">{fieldErrors.title}</small>
            )}
          </div>

          <div className="inquiry-field">
            <label htmlFor="inquiry-content">문의 내용 *</label>
            <textarea
              id="inquiry-content"
              value={form.content}
              onChange={(event) => updateField('content', event.target.value)}
              placeholder="문의하실 내용을 입력해 주세요."
              maxLength={5000}
              rows={8}
              required
            />
            <span className="inquiry-count">{form.content.length} / 5000</span>
            {fieldErrors.content && (
              <small role="alert">{fieldErrors.content}</small>
            )}
          </div>

          {validationError && (
            <p className="inquiry-error" role="alert">
              {validationError}
            </p>
          )}

          {createInquiry.isError && (
            <p className="inquiry-error" role="alert">
              {getErrorMessage(createInquiry.error, inquiryErrorMessages)}
            </p>
          )}

          <div className="inquiry-actions">
            <Link to="/">취소</Link>
            <button type="submit" disabled={createInquiry.isPending}>
              {createInquiry.isPending ? '등록 중...' : '문의 등록'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
